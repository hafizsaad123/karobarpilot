export type AppLanguage = 'en' | 'roman_urdu' | 'urdu';

export interface StoreSettings {
  allowNegativeStock: boolean;
  defaultLowStockThreshold: number;
  requireConfirmationForAll: boolean;
  preferredLanguage: AppLanguage;
  defaultTone: 'friendly' | 'professional' | 'soft' | 'short';
  currencySymbol: string;
}

export interface Store {
  id: string;
  ownerId: string;
  name: string;
  category: 'clothing' | 'cosmetics' | 'electronics' | 'bakery' | 'salon' | 'other';
  language: AppLanguage;
  currency: string;
  timezone: string;
  location?: string;
  createdAt: string;
  updatedAt: string;
  settings: StoreSettings;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'manager' | 'staff';
  storeIds: string[];
  createdAt: string;
  lastActiveAt: string;
}

export interface Variant {
  id: string;
  storeId: string;
  productId: string;
  size: string;
  color: string;
  material?: string;
  quantity: number;
  reorderLevel: number;
  costPrice: number;
  salePrice: number;
  sku: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  sku: string;
  category: string;
  description: string;
  costPrice: number;
  salePrice: number;
  imageUrl?: string;
  active: boolean;
  variants: Variant[];
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  storeId: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  tags: string[];
  notes?: string;
  totalPurchased: number;
  totalPaid: number;
  balance: number;
  lastOrderAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaleItem {
  productId: string;
  variantId: string;
  productNameSnapshot: string;
  variantSnapshot: string;
  quantity: number;
  unitPrice: number;
  costPriceSnapshot: number;
  lineTotal: number;
}

export interface Sale {
  id: string;
  saleNumber: string;
  storeId: string;
  customerId: string;
  customerSnapshot: {
    name: string;
    phone: string;
    address?: string;
  };
  items: SaleItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  amountReceived: number;
  balanceDue: number;
  paymentStatus: 'paid' | 'partial' | 'unpaid';
  orderStatus: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled' | 'returned';
  paymentMethod: 'cash' | 'bank' | 'easypaisa' | 'jazzcash' | 'card' | 'cod' | 'partial' | 'none';
  saleDate: string;
  sourceInput?: string;
  sourceType: 'ai_command' | 'manual' | 'document_import' | 'voice_note';
  aiActionId?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  storeId: string;
  customerId: string;
  saleId?: string;
  amount: number;
  method: 'cash' | 'bank' | 'easypaisa' | 'jazzcash' | 'card' | 'cod' | 'unknown';
  reference?: string;
  paymentDate: string;
  notes?: string;
  sourceInput?: string;
  createdBy: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  storeId: string;
  category: 'packaging' | 'delivery' | 'fabric_raw' | 'marketing' | 'utility' | 'other';
  amount: number;
  date: string;
  paymentMethod: string;
  notes?: string;
  sourceInput?: string;
  createdBy: string;
  createdAt: string;
}

export interface InventoryMovement {
  id: string;
  storeId: string;
  productId: string;
  variantId: string;
  type: 'sale' | 'purchase' | 'adjustment' | 'return' | 'damage' | 'correction';
  quantityChange: number;
  previousQuantity: number;
  newQuantity: number;
  referenceId?: string;
  reason: string;
  createdBy: string;
  createdAt: string;
}

export interface Task {
  id: string;
  storeId: string;
  type: 'follow_up' | 'reorder' | 'missing_address' | 'payment_reminder' | 'document_review';
  title: string;
  description: string;
  customerId?: string;
  saleId?: string;
  productId?: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
  completedAt?: string;
}

export interface MessageDraft {
  id: string;
  storeId: string;
  customerId: string;
  customerName: string;
  type: 'order_confirmation' | 'payment_reminder' | 'delivery_update' | 'thank_you' | 'stock_alert' | 'reactivation';
  language: AppLanguage | 'mixed';
  tone: 'friendly' | 'professional' | 'soft' | 'short';
  message: string;
  relatedSaleId?: string;
  status: 'draft' | 'copied' | 'sent_manually' | 'archived';
  createdAt: string;
}

export interface ExtractedLineItem {
  name: string;
  quantity: number;
  unit_cost: number;
  line_total: number;
  sku?: string;
  confidence: number;
}

export interface DocumentRecord {
  id: string;
  storeId: string;
  fileName: string;
  fileType: string;
  storageUrl?: string;
  extractionStatus: 'pending' | 'extracted' | 'imported' | 'rejected';
  extractedData?: {
    supplier_name?: string;
    invoice_number?: string;
    date?: string;
    items?: ExtractedLineItem[];
    total_amount?: number;
    notes?: string;
    confidence_overall?: number;
  };
  confidence: number;
  reviewedData?: any;
  reviewedBy?: string;
  createdAt: string;
}

export interface AIConfidence {
  overall: number;
  intent: number;
  customer?: number;
  product?: number;
  quantity?: number;
  price?: number;
  payment?: number;
  date?: number;
}

export interface AICommandEntities {
  customer_name?: string | null;
  customer_id?: string | null;
  product_name?: string | null;
  product_id?: string | null;
  variant_id?: string | null;
  quantity?: number | null;
  unit_price?: number | null;
  total_amount?: number | null;
  amount_received?: number | null;
  remaining_amount?: number | null;
  payment_method?: string | null;
  date?: string | null;
  notes?: string | null;
}

export interface AICommandResult {
  request_id: string;
  intent:
    | 'record_sale'
    | 'record_payment'
    | 'add_customer'
    | 'update_customer'
    | 'add_product'
    | 'update_inventory'
    | 'create_expense'
    | 'record_return'
    | 'get_customer_balance'
    | 'get_sales_summary'
    | 'get_low_stock'
    | 'get_pending_tasks'
    | 'draft_message'
    | 'extract_document'
    | 'unknown';
  language_detected: 'english' | 'roman_urdu' | 'urdu' | 'mixed' | 'unknown';
  user_facing_response: string;
  needs_clarification: boolean;
  clarification_question?: string | null;
  requires_confirmation: boolean;
  confidence: AIConfidence;
  entities: AICommandEntities;
  proposed_action: {
    type: string | null;
    payload: any;
    display_summary?: string | null;
  };
  clarification_options?: string[];
  warnings: string[];
}

export interface AuditEvent {
  id: string;
  storeId: string;
  actorId: string;
  actorType: 'user' | 'ai_system' | 'importer';
  action: string;
  entityType: 'sale' | 'payment' | 'customer' | 'product' | 'inventory' | 'expense' | 'setting' | 'document';
  entityId: string;
  before?: any;
  after?: any;
  sourceInput?: string;
  timestamp: string;
}

export interface AnalyticsEvent {
  eventName: string;
  storeId?: string;
  userId?: string;
  payload?: Record<string, any>;
  timestamp: string;
}
