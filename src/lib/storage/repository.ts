import {
  Store,
  User,
  Product,
  Customer,
  Sale,
  Payment,
  Expense,
  InventoryMovement,
  Task,
  MessageDraft,
  DocumentRecord,
  AuditEvent,
  AnalyticsEvent,
  SaleItem,
  AppLanguage,
} from '../../types';
import {
  initialStore,
  initialUser,
  initialProducts,
  initialCustomers,
  initialSales,
  initialPayments,
  initialExpenses,
  initialInventoryMovements,
  initialTasks,
  initialMessageDrafts,
  initialDocuments,
  initialAuditEvents,
  DEMO_STORE_ID,
  DEMO_USER_ID,
} from './demo-data';
import { calculateCustomerBalance, createInventoryMovement } from '../business-rules';

const STORAGE_KEY = 'karobarpilot_store_v1';

export interface AppState {
  store: Store;
  user: User;
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  payments: Payment[];
  expenses: Expense[];
  inventoryMovements: InventoryMovement[];
  tasks: Task[];
  messageDrafts: MessageDraft[];
  documents: DocumentRecord[];
  auditEvents: AuditEvent[];
  analyticsEvents: AnalyticsEvent[];
}

function getInitialState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed;
    }
  } catch (e) {
    console.warn('Could not load localStorage, using initial demo state:', e);
  }

  return {
    store: initialStore,
    user: initialUser,
    products: initialProducts,
    customers: initialCustomers,
    sales: initialSales,
    payments: initialPayments,
    expenses: initialExpenses,
    inventoryMovements: initialInventoryMovements,
    tasks: initialTasks,
    messageDrafts: initialMessageDrafts,
    documents: initialDocuments,
    auditEvents: initialAuditEvents,
    analyticsEvents: [],
  };
}

class DataRepository {
  private state: AppState;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.state = getInitialState();
    this.recalculateAllCustomerBalances();
  }

  private persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }
    this.notify();
  }

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public resetToDemo() {
    this.state = {
      store: JSON.parse(JSON.stringify(initialStore)),
      user: JSON.parse(JSON.stringify(initialUser)),
      products: JSON.parse(JSON.stringify(initialProducts)),
      customers: JSON.parse(JSON.stringify(initialCustomers)),
      sales: JSON.parse(JSON.stringify(initialSales)),
      payments: JSON.parse(JSON.stringify(initialPayments)),
      expenses: JSON.parse(JSON.stringify(initialExpenses)),
      inventoryMovements: JSON.parse(JSON.stringify(initialInventoryMovements)),
      tasks: JSON.parse(JSON.stringify(initialTasks)),
      messageDrafts: JSON.parse(JSON.stringify(initialMessageDrafts)),
      documents: JSON.parse(JSON.stringify(initialDocuments)),
      auditEvents: JSON.parse(JSON.stringify(initialAuditEvents)),
      analyticsEvents: [],
    };
    this.recalculateAllCustomerBalances();
    this.persist();
  }

  public getState(): AppState {
    return this.state;
  }

  // --- Getters ---
  public getStore(): Store {
    return this.state.store;
  }

  public getUser(): User {
    return this.state.user;
  }

  public getProducts(): Product[] {
    return this.state.products;
  }

  public getCustomers(): Customer[] {
    return this.state.customers;
  }

  public getSales(): Sale[] {
    return this.state.sales;
  }

  public getPayments(): Payment[] {
    return this.state.payments;
  }

  public getExpenses(): Expense[] {
    return this.state.expenses;
  }

  public getInventoryMovements(): InventoryMovement[] {
    return this.state.inventoryMovements;
  }

  public getTasks(): Task[] {
    return this.state.tasks;
  }

  public getMessageDrafts(): MessageDraft[] {
    return this.state.messageDrafts;
  }

  public getDocuments(): DocumentRecord[] {
    return this.state.documents;
  }

  public getAuditEvents(): AuditEvent[] {
    return this.state.auditEvents;
  }

  // --- Customer Balance Derivation ---
  public recalculateAllCustomerBalances() {
    this.state.customers = this.state.customers.map((customer) => {
      const derived = calculateCustomerBalance(customer.id, this.state.sales, this.state.payments);
      return {
        ...customer,
        totalPurchased: derived.totalPurchased,
        totalPaid: derived.totalPaid,
        balance: derived.balance,
      };
    });
  }

  // --- Dynamic Store Profile & Data Management ---
  public updateStoreProfile(data: Partial<Store>) {
    this.state.store = {
      ...this.state.store,
      ...data,
      settings: {
        ...this.state.store.settings,
        ...(data.settings || {}),
      },
      updatedAt: new Date().toISOString(),
    };
    this.persist();
  }

  public updateCustomer(customerId: string, data: Partial<Customer>): Customer | null {
    const index = this.state.customers.findIndex((c) => c.id === customerId);
    if (index === -1) return null;

    const old = this.state.customers[index];
    const updated = {
      ...old,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    this.state.customers[index] = updated;
    this.recalculateAllCustomerBalances();

    this.logAuditEvent({
      action: 'UPDATE_CUSTOMER',
      entityType: 'customer',
      entityId: customerId,
      before: old,
      after: updated,
    });

    this.persist();
    return this.state.customers[index];
  }

  public deleteCustomer(customerId: string): boolean {
    const customer = this.state.customers.find((c) => c.id === customerId);
    if (!customer) return false;

    this.state.customers = this.state.customers.filter((c) => c.id !== customerId);

    this.logAuditEvent({
      action: 'DELETE_CUSTOMER',
      entityType: 'customer',
      entityId: customerId,
      before: customer,
      after: null,
    });

    this.persist();
    return true;
  }

  public updateProduct(productId: string, data: Partial<Product>): Product | null {
    const index = this.state.products.findIndex((p) => p.id === productId);
    if (index === -1) return null;

    const old = this.state.products[index];
    const updated = {
      ...old,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    this.state.products[index] = updated;

    this.logAuditEvent({
      action: 'UPDATE_PRODUCT',
      entityType: 'product',
      entityId: productId,
      before: old,
      after: updated,
    });

    this.persist();
    return updated;
  }

  public deleteProduct(productId: string): boolean {
    const product = this.state.products.find((p) => p.id === productId);
    if (!product) return false;

    this.state.products = this.state.products.filter((p) => p.id !== productId);

    this.logAuditEvent({
      action: 'DELETE_PRODUCT',
      entityType: 'product',
      entityId: productId,
      before: product,
      after: null,
    });

    this.persist();
    return true;
  }

  public importBackup(imported: any): boolean {
    if (!imported || typeof imported !== 'object') return false;

    try {
      this.state = {
        store: imported.store || this.state.store,
        user: imported.user || this.state.user,
        products: Array.isArray(imported.products) ? imported.products : this.state.products,
        customers: Array.isArray(imported.customers) ? imported.customers : this.state.customers,
        sales: Array.isArray(imported.sales) ? imported.sales : this.state.sales,
        payments: Array.isArray(imported.payments) ? imported.payments : this.state.payments,
        expenses: Array.isArray(imported.expenses) ? imported.expenses : this.state.expenses,
        inventoryMovements: Array.isArray(imported.inventoryMovements) ? imported.inventoryMovements : this.state.inventoryMovements,
        tasks: Array.isArray(imported.tasks) ? imported.tasks : this.state.tasks,
        messageDrafts: Array.isArray(imported.messageDrafts) ? imported.messageDrafts : this.state.messageDrafts,
        documents: Array.isArray(imported.documents) ? imported.documents : this.state.documents,
        auditEvents: Array.isArray(imported.auditEvents) ? imported.auditEvents : this.state.auditEvents,
        analyticsEvents: Array.isArray(imported.analyticsEvents) ? imported.analyticsEvents : [],
      };
      this.recalculateAllCustomerBalances();
      this.persist();
      return true;
    } catch (e) {
      console.error('Failed to import backup:', e);
      return false;
    }
  }

  public resetToCleanState(storeName = 'My Business', ownerName = 'Store Owner') {
    const now = new Date().toISOString();
    const newStoreId = 'store_' + Math.random().toString(36).substring(2, 9);
    const newUserId = 'user_' + Math.random().toString(36).substring(2, 9);

    this.state = {
      store: {
        id: newStoreId,
        ownerId: newUserId,
        name: storeName,
        category: 'clothing',
        language: 'roman_urdu',
        currency: 'PKR',
        timezone: 'Asia/Karachi',
        location: 'Karachi, Pakistan',
        createdAt: now,
        updatedAt: now,
        settings: {
          allowNegativeStock: false,
          defaultLowStockThreshold: 3,
          requireConfirmationForAll: true,
          preferredLanguage: 'roman_urdu',
          defaultTone: 'friendly',
          currencySymbol: 'PKR',
        },
      },
      user: {
        id: newUserId,
        name: ownerName,
        email: 'owner@karobarpilot.pk',
        role: 'owner',
        storeIds: [newStoreId],
        createdAt: now,
        lastActiveAt: now,
      },
      products: [],
      customers: [],
      sales: [],
      payments: [],
      expenses: [],
      inventoryMovements: [],
      tasks: [],
      messageDrafts: [],
      documents: [],
      auditEvents: [
        {
          id: 'aud_init_' + Math.random().toString(36).substring(2, 9),
          storeId: newStoreId,
          actorId: newUserId,
          actorType: 'user',
          action: 'INIT_CLEAN_STORE',
          entityType: 'setting',
          entityId: newStoreId,
          timestamp: now,
        },
      ],
      analyticsEvents: [],
    };
    this.persist();
  }

  // --- Transactional Writes ---

  /**
   * Transactionally records a sale + reduces stock + logs movements + logs audit event
   */
  public recordSale(params: {
    customerId: string;
    items: SaleItem[];
    subtotal: number;
    discount?: number;
    deliveryFee?: number;
    total: number;
    amountReceived: number;
    paymentMethod: any;
    sourceInput?: string;
    sourceType?: 'ai_command' | 'manual' | 'document_import' | 'voice_note';
    aiActionId?: string;
  }): Sale {
    const customer = this.state.customers.find((c) => c.id === params.customerId);
    if (!customer) throw new Error('Customer not found for sale');

    const discount = params.discount || 0;
    const deliveryFee = params.deliveryFee || 0;
    const total = params.total;
    const amountReceived = params.amountReceived;
    const balanceDue = Math.max(0, total - amountReceived);
    const paymentStatus = balanceDue === 0 ? 'paid' : amountReceived > 0 ? 'partial' : 'unpaid';

    const saleId = 'sale_' + Math.random().toString(36).substring(2, 9);
    const saleNumber = 'ORD-' + (1000 + this.state.sales.length + 1);
    const now = new Date().toISOString();

    // 1. Create Sale Record
    const newSale: Sale = {
      id: saleId,
      saleNumber,
      storeId: this.state.store.id,
      customerId: customer.id,
      customerSnapshot: {
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
      },
      items: params.items,
      subtotal: params.subtotal,
      discount,
      deliveryFee,
      total,
      amountReceived,
      balanceDue,
      paymentStatus,
      orderStatus: 'delivered',
      paymentMethod: params.paymentMethod || (amountReceived > 0 ? 'cash' : 'none'),
      saleDate: now,
      sourceInput: params.sourceInput,
      sourceType: params.sourceType || 'manual',
      aiActionId: params.aiActionId,
      createdBy: this.state.user.id,
      createdAt: now,
      updatedAt: now,
    };

    // 2. Decrement Inventory & Create Movements
    for (const item of params.items) {
      const product = this.state.products.find((p) => p.id === item.productId);
      if (product) {
        const variant = product.variants.find((v) => v.id === item.variantId) || product.variants[0];
        if (variant) {
          const prevQty = variant.quantity;
          variant.quantity = Math.max(0, variant.quantity - item.quantity);
          variant.updatedAt = now;

          const movement = createInventoryMovement({
            storeId: this.state.store.id,
            productId: product.id,
            variantId: variant.id,
            type: 'sale',
            quantityChange: -item.quantity,
            previousQuantity: prevQty,
            referenceId: saleId,
            reason: `Sale ${saleNumber} to ${customer.name}`,
            createdBy: this.state.user.id,
          });
          this.state.inventoryMovements.unshift(movement);

          // Check if reorder task needed
          if (variant.quantity <= variant.reorderLevel) {
            this.state.tasks.unshift({
              id: 'task_' + Math.random().toString(36).substring(2, 9),
              storeId: this.state.store.id,
              type: 'reorder',
              title: `Reorder ${product.name}`,
              description: `Stock is down to ${variant.quantity} units (reorder threshold is ${variant.reorderLevel}).`,
              productId: product.id,
              dueDate: now.split('T')[0],
              priority: 'medium',
              status: 'pending',
              createdAt: now,
            });
          }
        }
      }
    }

    // 3. Create payment record if amount was received upfront
    if (amountReceived > 0) {
      const payment: Payment = {
        id: 'pay_' + Math.random().toString(36).substring(2, 9),
        storeId: this.state.store.id,
        customerId: customer.id,
        saleId: saleId,
        amount: amountReceived,
        method: params.paymentMethod || 'cash',
        reference: `Upfront for ${saleNumber}`,
        paymentDate: now,
        notes: `Upfront payment on sale ${saleNumber}`,
        sourceInput: params.sourceInput,
        createdBy: this.state.user.id,
        createdAt: now,
      };
      this.state.payments.unshift(payment);
    }

    // 4. Update customer last order
    customer.lastOrderAt = now;
    customer.updatedAt = now;

    // 5. Append Sale
    this.state.sales.unshift(newSale);

    // 6. Recalculate customer balance
    this.recalculateAllCustomerBalances();

    // 7. Append Audit Log
    this.logAuditEvent({
      action: 'CONFIRM_SALE',
      entityType: 'sale',
      entityId: saleId,
      before: null,
      after: {
        saleNumber,
        total,
        amountReceived,
        balanceDue,
        customerName: customer.name,
      },
      sourceInput: params.sourceInput,
    });

    this.persist();
    return newSale;
  }

  /**
   * Transactionally records a payment
   */
  public recordPayment(params: {
    customerId: string;
    amount: number;
    method: 'cash' | 'bank' | 'easypaisa' | 'jazzcash' | 'card' | 'cod' | 'unknown';
    saleId?: string;
    reference?: string;
    notes?: string;
    sourceInput?: string;
  }): Payment {
    const customer = this.state.customers.find((c) => c.id === params.customerId);
    if (!customer) throw new Error('Customer not found');
    if (params.amount <= 0) throw new Error('Payment amount must be greater than zero');

    const paymentId = 'pay_' + Math.random().toString(36).substring(2, 9);
    const now = new Date().toISOString();

    const payment: Payment = {
      id: paymentId,
      storeId: this.state.store.id,
      customerId: params.customerId,
      saleId: params.saleId,
      amount: params.amount,
      method: params.method,
      reference: params.reference,
      paymentDate: now,
      notes: params.notes,
      sourceInput: params.sourceInput,
      createdBy: this.state.user.id,
      createdAt: now,
    };

    this.state.payments.unshift(payment);
    this.recalculateAllCustomerBalances();

    this.logAuditEvent({
      action: 'RECORD_PAYMENT',
      entityType: 'payment',
      entityId: paymentId,
      before: null,
      after: {
        customerName: customer.name,
        amount: params.amount,
        method: params.method,
      },
      sourceInput: params.sourceInput,
    });

    this.persist();
    return payment;
  }

  /**
   * Adds a new customer
   */
  public addCustomer(params: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
    tags?: string[];
    notes?: string;
    sourceInput?: string;
  }): Customer {
    const customerId = 'c_' + Math.random().toString(36).substring(2, 9);
    const now = new Date().toISOString();

    const newCustomer: Customer = {
      id: customerId,
      storeId: this.state.store.id,
      name: params.name.trim(),
      phone: params.phone.trim(),
      email: params.email?.trim(),
      address: params.address?.trim(),
      tags: params.tags || ['New'],
      notes: params.notes,
      totalPurchased: 0,
      totalPaid: 0,
      balance: 0,
      createdAt: now,
      updatedAt: now,
    };

    this.state.customers.unshift(newCustomer);

    this.logAuditEvent({
      action: 'CREATE_CUSTOMER',
      entityType: 'customer',
      entityId: customerId,
      before: null,
      after: { name: newCustomer.name, phone: newCustomer.phone },
      sourceInput: params.sourceInput,
    });

    this.persist();
    return newCustomer;
  }

  /**
   * Adds a product
   */
  public addProduct(params: {
    name: string;
    category: string;
    costPrice: number;
    salePrice: number;
    quantity: number;
    reorderLevel?: number;
    sku?: string;
    description?: string;
  }): Product {
    const productId = 'p_' + Math.random().toString(36).substring(2, 9);
    const variantId = 'v_' + Math.random().toString(36).substring(2, 9);
    const sku = params.sku || params.name.substring(0, 3).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900);
    const now = new Date().toISOString();

    const product: Product = {
      id: productId,
      storeId: this.state.store.id,
      name: params.name.trim(),
      sku,
      category: params.category.trim() || 'General',
      description: params.description || '',
      costPrice: params.costPrice,
      salePrice: params.salePrice,
      active: true,
      variants: [
        {
          id: variantId,
          storeId: this.state.store.id,
          productId,
          size: 'Standard',
          color: 'Default',
          quantity: params.quantity,
          reorderLevel: params.reorderLevel || 3,
          costPrice: params.costPrice,
          salePrice: params.salePrice,
          sku: `${sku}-STD`,
          createdAt: now,
          updatedAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    this.state.products.unshift(product);

    if (params.quantity > 0) {
      const movement = createInventoryMovement({
        storeId: this.state.store.id,
        productId,
        variantId,
        type: 'purchase',
        quantityChange: params.quantity,
        previousQuantity: 0,
        reason: 'Initial stock intake',
        createdBy: this.state.user.id,
      });
      this.state.inventoryMovements.unshift(movement);
    }

    this.logAuditEvent({
      action: 'CREATE_PRODUCT',
      entityType: 'product',
      entityId: productId,
      before: null,
      after: { name: product.name, sku, quantity: params.quantity },
    });

    this.persist();
    return product;
  }

  /**
   * Adjusts stock quantity manually with audit reasoning
   */
  public adjustStock(params: {
    productId: string;
    variantId: string;
    quantityChange: number;
    type: 'adjustment' | 'damage' | 'purchase' | 'correction';
    reason: string;
  }) {
    const product = this.state.products.find((p) => p.id === params.productId);
    if (!product) throw new Error('Product not found');
    const variant = product.variants.find((v) => v.id === params.variantId);
    if (!variant) throw new Error('Variant not found');

    const prevQty = variant.quantity;
    const newQty = Math.max(0, prevQty + params.quantityChange);
    variant.quantity = newQty;
    variant.updatedAt = new Date().toISOString();

    const movement = createInventoryMovement({
      storeId: this.state.store.id,
      productId: product.id,
      variantId: variant.id,
      type: params.type,
      quantityChange: params.quantityChange,
      previousQuantity: prevQty,
      reason: params.reason,
      createdBy: this.state.user.id,
    });
    this.state.inventoryMovements.unshift(movement);

    this.logAuditEvent({
      action: 'STOCK_ADJUSTMENT',
      entityType: 'inventory',
      entityId: product.id,
      before: { quantity: prevQty },
      after: { quantity: newQty, reason: params.reason },
    });

    this.persist();
  }

  /**
   * Cancels/Reverses a Sale safely
   */
  public cancelSale(saleId: string, reason: string): boolean {
    const sale = this.state.sales.find((s) => s.id === saleId);
    if (!sale || sale.orderStatus === 'cancelled') return false;

    sale.orderStatus = 'cancelled';
    sale.updatedAt = new Date().toISOString();

    // Restock inventory
    for (const item of sale.items) {
      const product = this.state.products.find((p) => p.id === item.productId);
      if (product) {
        const variant = product.variants.find((v) => v.id === item.variantId) || product.variants[0];
        if (variant) {
          const prevQty = variant.quantity;
          variant.quantity += item.quantity;
          const movement = createInventoryMovement({
            storeId: this.state.store.id,
            productId: product.id,
            variantId: variant.id,
            type: 'return',
            quantityChange: item.quantity,
            previousQuantity: prevQty,
            referenceId: sale.id,
            reason: `Restock from cancelled sale ${sale.saleNumber}: ${reason}`,
            createdBy: this.state.user.id,
          });
          this.state.inventoryMovements.unshift(movement);
        }
      }
    }

    this.recalculateAllCustomerBalances();

    this.logAuditEvent({
      action: 'CANCEL_SALE',
      entityType: 'sale',
      entityId: sale.id,
      before: { orderStatus: 'delivered' },
      after: { orderStatus: 'cancelled', reason },
    });

    this.persist();
    return true;
  }

  /**
   * Saves or Updates a Message Draft
   */
  public saveMessageDraft(draft: Omit<MessageDraft, 'id' | 'createdAt'>): MessageDraft {
    const newDraft: MessageDraft = {
      id: 'draft_' + Math.random().toString(36).substring(2, 9),
      ...draft,
      createdAt: new Date().toISOString(),
    };
    this.state.messageDrafts.unshift(newDraft);
    this.persist();
    return newDraft;
  }

  /**
   * Completes a Task
   */
  public completeTask(taskId: string) {
    const task = this.state.tasks.find((t) => t.id === taskId);
    if (task) {
      task.status = 'completed';
      task.completedAt = new Date().toISOString();
      this.persist();
    }
  }

  /**
   * Updates Store Settings
   */
  public updateSettings(settings: Partial<Store['settings']>) {
    this.state.store.settings = {
      ...this.state.store.settings,
      ...settings,
    };
    this.state.store.updatedAt = new Date().toISOString();
    this.persist();
  }

  /**
   * Updates Language
   */
  public setLanguage(lang: AppLanguage) {
    this.state.store.language = lang;
    this.state.store.settings.preferredLanguage = lang;
    this.persist();
  }

  /**
   * Adds an immutable audit log
   */
  public logAuditEvent(params: {
    action: string;
    entityType: AuditEvent['entityType'];
    entityId: string;
    before?: any;
    after?: any;
    sourceInput?: string;
  }) {
    const event: AuditEvent = {
      id: 'aud_' + Math.random().toString(36).substring(2, 9),
      storeId: this.state.store.id,
      actorId: this.state.user.id,
      actorType: 'user',
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      before: params.before,
      after: params.after,
      sourceInput: params.sourceInput,
      timestamp: new Date().toISOString(),
    };
    this.state.auditEvents.unshift(event);
  }
}

export const repository = new DataRepository();
