import { Customer, Sale, Payment, Product, Variant, InventoryMovement, MessageDraft, AppLanguage } from '../../types';

/**
 * Calculates total sale value: (sum of items) - discount + deliveryFee
 */
export function calculateSaleTotal(
  items: Array<{ quantity: number; unitPrice: number }>,
  discount = 0,
  deliveryFee = 0
): number {
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const total = Math.max(0, subtotal - discount + deliveryFee);
  return total;
}

/**
 * Calculates remaining balance due: total - amountReceived
 */
export function calculateBalanceDue(total: number, amountReceived: number): number {
  return Math.max(0, total - Math.max(0, amountReceived));
}

/**
 * Strictly derives a customer's totalPurchased, totalPaid, and outstanding balance from ledger
 */
export function calculateCustomerBalance(
  customerId: string,
  sales: Sale[],
  payments: Payment[]
): { totalPurchased: number; totalPaid: number; balance: number } {
  const customerSales = sales.filter(s => s.customerId === customerId && s.orderStatus !== 'cancelled');
  const totalPurchased = customerSales.reduce((sum, s) => sum + s.total, 0);

  // Payments can come from upfront sale receipts or separate payment transactions
  const directPayments = payments
    .filter(p => p.customerId === customerId)
    .reduce((sum, p) => sum + p.amount, 0);
    
  // Upfront cash received recorded in sales that weren't counted as separate payments
  const upfrontSaleReceipts = customerSales
    .filter(s => !payments.some(p => p.saleId === s.id))
    .reduce((sum, s) => sum + (s.amountReceived || 0), 0);

  const totalPaid = directPayments + upfrontSaleReceipts;
  const balance = Math.max(0, totalPurchased - totalPaid);

  return { totalPurchased, totalPaid, balance };
}

/**
 * Calculates estimated gross profit: Total sales revenue - Total Cost of Goods Sold (COGS)
 */
export function calculateEstimatedProfit(sales: Sale[]): {
  totalRevenue: number;
  totalCost: number;
  grossProfit: number;
  hasMissingCosts: boolean;
} {
  let totalRevenue = 0;
  let totalCost = 0;
  let hasMissingCosts = false;

  for (const sale of sales) {
    if (sale.orderStatus === 'cancelled') continue;
    totalRevenue += sale.total;
    for (const item of sale.items) {
      if (item.costPriceSnapshot === undefined || item.costPriceSnapshot === null || item.costPriceSnapshot <= 0) {
        hasMissingCosts = true;
      } else {
        totalCost += (item.costPriceSnapshot * item.quantity);
      }
    }
  }

  return {
    totalRevenue,
    totalCost,
    grossProfit: Math.max(0, totalRevenue - totalCost),
    hasMissingCosts,
  };
}

/**
 * Validates a proposed sale against business rules
 */
export function validateSale(
  sale: {
    items: Array<{ productId: string; variantId?: string; quantity: number; unitPrice?: number | null }>;
    amountReceived?: number | null;
    total?: number | null;
  },
  products: Product[],
  allowNegativeStock = false
): { isValid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!sale.items || sale.items.length === 0) {
    errors.push('Kam az kam ek product item shamil karein.');
    return { isValid: false, errors, warnings };
  }

  for (const item of sale.items) {
    if (!item.productId) {
      errors.push('Product select karna zaroori hai.');
    }
    if (!item.quantity || item.quantity <= 0) {
      errors.push('Quantity 1 ya us se zyada honi chahiye.');
    }
    if (item.unitPrice === null || item.unitPrice === undefined || item.unitPrice < 0) {
      errors.push('Product ki sale price darj karein.');
    }

    // Check inventory
    const product = products.find(p => p.id === item.productId);
    if (product) {
      const variant = item.variantId
        ? product.variants.find(v => v.id === item.variantId)
        : product.variants[0];

      if (variant) {
        if (!allowNegativeStock && variant.quantity < item.quantity) {
          errors.push(
            `Stock ghair-kafi hai: '${product.name}' ke sirf ${variant.quantity} available hain jabke demand ${item.quantity} ki hai.`
          );
        } else if (variant.quantity - item.quantity <= variant.reorderLevel) {
          warnings.push(
            `Is sale ke baad '${product.name}' ka stock reorder level (${variant.reorderLevel}) par ya neeche aa jayega.`
          );
        }
      }
    }
  }

  if (sale.amountReceived !== null && sale.amountReceived !== undefined) {
    if (sale.amountReceived < 0) {
      errors.push('Received amount negative nahi ho sakti.');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Resolves customer match with fuzzy/ambiguity detection
 */
export function resolveCustomerMatch(
  query: string,
  customers: Customer[]
): { matches: Customer[]; isExact: boolean; isAmbiguous: boolean } {
  if (!query || !query.trim()) return { matches: [], isExact: false, isAmbiguous: false };
  const clean = query.trim().toLowerCase();

  // 1. Exact phone match
  const phoneMatch = customers.filter(c => c.phone && c.phone.replace(/\D/g, '').includes(clean.replace(/\D/g, '')));
  if (phoneMatch.length === 1) {
    return { matches: phoneMatch, isExact: true, isAmbiguous: false };
  }

  // 2. Exact name match
  const exactNames = customers.filter(c => c.name.toLowerCase() === clean);
  if (exactNames.length === 1) {
    return { matches: exactNames, isExact: true, isAmbiguous: false };
  }
  if (exactNames.length > 1) {
    return { matches: exactNames, isExact: false, isAmbiguous: true };
  }

  // 3. Substring match
  const partials = customers.filter(c => c.name.toLowerCase().includes(clean) || clean.includes(c.name.toLowerCase()));
  return {
    matches: partials,
    isExact: partials.length === 1,
    isAmbiguous: partials.length > 1,
  };
}

/**
 * Resolves product matching
 */
export function resolveProductMatch(
  query: string,
  products: Product[]
): { matches: Product[]; isExact: boolean; isAmbiguous: boolean } {
  if (!query || !query.trim()) return { matches: [], isExact: false, isAmbiguous: false };
  const clean = query.trim().toLowerCase();

  const exact = products.filter(p => p.name.toLowerCase() === clean || p.sku.toLowerCase() === clean);
  if (exact.length === 1) return { matches: exact, isExact: true, isAmbiguous: false };
  if (exact.length > 1) return { matches: exact, isExact: false, isAmbiguous: true };

  const partials = products.filter(
    p => p.name.toLowerCase().includes(clean) || clean.includes(p.name.toLowerCase()) || p.category.toLowerCase().includes(clean)
  );

  return {
    matches: partials,
    isExact: partials.length === 1,
    isAmbiguous: partials.length > 1,
  };
}

/**
 * Constructs an immutable inventory movement record
 */
export function createInventoryMovement(params: {
  storeId: string;
  productId: string;
  variantId: string;
  type: 'sale' | 'purchase' | 'adjustment' | 'return' | 'damage' | 'correction';
  quantityChange: number;
  previousQuantity: number;
  referenceId?: string;
  reason: string;
  createdBy: string;
}): InventoryMovement {
  return {
    id: 'mov_' + Math.random().toString(36).substring(2, 9),
    storeId: params.storeId,
    productId: params.productId,
    variantId: params.variantId,
    type: params.type,
    quantityChange: params.quantityChange,
    previousQuantity: params.previousQuantity,
    newQuantity: params.previousQuantity + params.quantityChange,
    referenceId: params.referenceId,
    reason: params.reason,
    createdBy: params.createdBy,
    createdAt: new Date().toISOString(),
  };
}
