import React, { useState } from 'react';
import { Check, Edit3, X, AlertTriangle, Sparkles, ArrowRight, ShieldCheck, DollarSign, Package, UserCheck } from 'lucide-react';
import { AICommandResult, AppLanguage, Product, Customer } from '../../types';
import { repository } from '../../lib/storage/repository';
import { analytics } from '../../lib/analytics/analytics-service';

interface Props {
  action: AICommandResult;
  onConfirm: () => void;
  onCancel: () => void;
  onEdit?: () => void;
  language: AppLanguage;
  products: Product[];
  customers: Customer[];
}

export const ConfirmationCard: React.FC<Props> = ({
  action,
  onConfirm,
  onCancel,
  language,
  products,
  customers,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);

  // Editable Form State
  const [customerName, setCustomerName] = useState(action.entities.customer_name || 'Customer');
  const [productName, setProductName] = useState(action.entities.product_name || 'Item');
  const [quantity, setQuantity] = useState(action.entities.quantity || 1);
  const [unitPrice, setUnitPrice] = useState(action.entities.unit_price || (action.entities.total_amount ? action.entities.total_amount / (action.entities.quantity || 1) : 5500));
  const [amountReceived, setAmountReceived] = useState(action.entities.amount_received ?? 0);
  const [paymentMethod, setPaymentMethod] = useState(action.entities.payment_method || 'cash');

  const totalAmount = quantity * unitPrice;
  const remainingAmount = Math.max(0, totalAmount - amountReceived);

  // Check product stock
  const matchedProduct = products.find(
    (p) => p.name.toLowerCase() === productName.toLowerCase() || p.id === action.entities.product_id
  );
  const currentStock = matchedProduct?.variants?.[0]?.quantity ?? 10;
  const isStockInsufficient = action.intent === 'record_sale' && quantity > currentStock;

  const handleConfirmAction = () => {
    if (hasConfirmed || isProcessing) return;
    setIsProcessing(true);

    try {
      if (action.intent === 'record_sale') {
        // Resolve customer
        let customer = customers.find(
          (c) => c.id === action.entities.customer_id || c.name.toLowerCase() === customerName.toLowerCase()
        );
        if (!customer) {
          customer = repository.addCustomer({
            name: customerName,
            phone: '0300-0000000',
            notes: 'Created automatically from confirmed AI sale',
          });
        }

        // Resolve product
        let product = matchedProduct;
        if (!product) {
          product = repository.addProduct({
            name: productName,
            category: 'Clothing',
            costPrice: Math.round(unitPrice * 0.5),
            salePrice: unitPrice,
            quantity: Math.max(quantity, 10),
          });
        }

        repository.recordSale({
          customerId: customer.id,
          items: [
            {
              productId: product.id,
              variantId: product.variants[0]?.id || 'v1',
              productNameSnapshot: product.name,
              variantSnapshot: product.variants[0]?.size || 'Standard',
              quantity,
              unitPrice,
              costPriceSnapshot: product.costPrice,
              lineTotal: totalAmount,
            },
          ],
          subtotal: totalAmount,
          discount: 0,
          deliveryFee: 0,
          total: totalAmount,
          amountReceived,
          paymentMethod,
          sourceInput: action.user_facing_response,
          sourceType: 'ai_command',
          aiActionId: action.request_id,
        });

        analytics.track('ai_action_confirmed', { intent: 'record_sale', total: totalAmount });
      } else if (action.intent === 'record_payment') {
        let customer = customers.find(
          (c) => c.id === action.entities.customer_id || c.name.toLowerCase() === customerName.toLowerCase()
        );
        if (!customer) {
          customer = customers[0];
        }

        repository.recordPayment({
          customerId: customer.id,
          amount: amountReceived || action.entities.amount_received || 2000,
          method: (paymentMethod as any) || 'easypaisa',
          sourceInput: action.user_facing_response,
        });

        analytics.track('ai_action_confirmed', { intent: 'record_payment', amount: amountReceived });
      } else if (action.intent === 'add_customer') {
        repository.addCustomer({
          name: customerName || 'Nadia',
          phone: action.proposed_action?.payload?.phone || '0300-1234567',
          address: action.proposed_action?.payload?.address || 'Gulshan, Karachi',
          sourceInput: action.user_facing_response,
        });

        analytics.track('ai_action_confirmed', { intent: 'add_customer' });
      }

      setHasConfirmed(true);
      onConfirm();
    } catch (err: any) {
      console.error('Error confirming action:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const confidencePct = Math.round((action.confidence?.overall || 0.95) * 100);

  return (
    <div
      id="ai-confirmation-card"
      className="bg-white border-2 border-[#1D6B87]/30 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
    >
      {/* Header */}
      <div className="bg-[#123B5D] text-white px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#2D9DAA]/30 flex items-center justify-center text-[#2D9DAA]">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
              {language === 'urdu'
                ? 'تجویز کردہ ایکشن کی تصدیق'
                : language === 'roman_urdu'
                ? 'Action Confirm Karein'
                : 'Confirm Proposed Action'}
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {confidencePct}% Confidence
              </span>
            </h3>
            <p className="text-xs text-slate-300">
              {language === 'urdu'
                ? 'اے آئی نے آپ کی بات سے یہ تفصیلات تیار کی ہیں'
                : language === 'roman_urdu'
                ? 'KarobarPilot ne aapki request interpret kar li hai'
                : 'Strict AI output requires your explicit approval'}
            </p>
          </div>
        </div>

        <button
          onClick={onCancel}
          className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          title="Cancel"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content Details */}
      <div className="p-5 space-y-4 text-sm text-slate-800">
        {/* User Facing Response */}
        <div className="p-3 bg-[#EAF6F7] rounded-xl border border-[#2D9DAA]/30 text-slate-700 text-xs sm:text-sm">
          <span className="font-semibold text-[#123B5D]">
            {language === 'urdu' ? 'خلاصہ: ' : language === 'roman_urdu' ? 'Khulasa: ' : 'Summary: '}
          </span>
          {action.user_facing_response}
        </div>

        {/* Warning Callout if any */}
        {action.warnings && action.warnings.length > 0 && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-amber-900 text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              {action.warnings.map((w, i) => (
                <p key={i} className="font-medium">
                  {w}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Insufficient Stock Warning */}
        {isStockInsufficient && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-900 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              Required quantity ({quantity}) exceeds available inventory stock ({currentStock} in stock). Confirmation is blocked until stock is adjusted or quantity changed.
            </div>
          </div>
        )}

        {/* Action Specific Fields & Grid */}
        {action.intent === 'record_sale' && (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="font-bold text-[#123B5D] flex items-center gap-1.5 text-xs uppercase tracking-wider">
                <Package className="w-4 h-4 text-[#1D6B87]" /> Sale Breakdown
              </span>
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="text-xs text-[#1D6B87] hover:text-[#123B5D] font-medium flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" /> {isEditing ? 'Done Editing' : 'Edit Values'}
              </button>
            </div>

            {isEditing ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs text-slate-500 font-medium mb-1">Customer Name</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#1D6B87]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 font-medium mb-1">Product</label>
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#1D6B87]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 font-medium mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#1D6B87]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 font-medium mb-1">Unit Price (PKR)</label>
                  <input
                    type="number"
                    min="0"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#1D6B87]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 font-medium mb-1">Amount Received (PKR)</label>
                  <input
                    type="number"
                    min="0"
                    max={totalAmount}
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(Math.min(totalAmount, Math.max(0, parseInt(e.target.value) || 0)))}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#1D6B87]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 font-medium mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#1D6B87]"
                  >
                    <option value="cash">Cash</option>
                    <option value="easypaisa">Easypaisa</option>
                    <option value="jazzcash">JazzCash</option>
                    <option value="bank">Bank Transfer</option>
                    <option value="cod">Cash on Delivery (COD)</option>
                    <option value="partial">Partial</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <div className="text-slate-500">Customer</div>
                  <div className="font-bold text-slate-900 truncate">{customerName}</div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <div className="text-slate-500">Item & Qty</div>
                  <div className="font-bold text-slate-900 truncate">
                    {quantity}x {productName}
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <div className="text-slate-500">Total Bill</div>
                  <div className="font-bold text-[#123B5D]">PKR {totalAmount.toLocaleString()}</div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <div className="text-slate-500">Amount Received</div>
                  <div className="font-bold text-emerald-700">PKR {amountReceived.toLocaleString()}</div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <div className="text-slate-500">Remaining Balance</div>
                  <div className={`font-bold ${remainingAmount > 0 ? 'text-amber-700' : 'text-slate-700'}`}>
                    PKR {remainingAmount.toLocaleString()}
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <div className="text-slate-500">Stock After Sale</div>
                  <div className="font-bold text-slate-900">
                    {Math.max(0, currentStock - quantity)} units (prev: {currentStock})
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Payment Record Specific View */}
        {action.intent === 'record_payment' && (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#123B5D]">
              <DollarSign className="w-4 h-4 text-emerald-600" /> Payment Transaction Summary
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <span className="text-slate-500">Customer:</span>
                <span className="font-bold ml-1 text-slate-900">{customerName}</span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <span className="text-slate-500">Amount:</span>
                <span className="font-bold ml-1 text-emerald-700">
                  PKR {(action.entities.amount_received || 2000).toLocaleString()}
                </span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <span className="text-slate-500">Method:</span>
                <span className="font-bold ml-1 uppercase text-slate-800">
                  {action.entities.payment_method || 'Easypaisa'}
                </span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <span className="text-slate-500">New Balance:</span>
                <span className="font-bold ml-1 text-slate-800">
                  PKR {(action.entities.remaining_amount ?? 2500).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Customer Add Specific View */}
        {action.intent === 'add_customer' && (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#123B5D]">
              <UserCheck className="w-4 h-4 text-[#1D6B87]" /> New Customer Profile
            </div>
            <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
              <div>
                <strong>Name:</strong> {action.proposed_action?.payload?.name || customerName}
              </div>
              <div>
                <strong>Phone:</strong> {action.proposed_action?.payload?.phone || '0300-1234567'}
              </div>
              <div>
                <strong>Address:</strong> {action.proposed_action?.payload?.address || 'Gulshan Karachi'}
              </div>
            </div>
          </div>
        )}

        {/* Trust & Safety Notice */}
        <div className="flex items-center gap-2 text-slate-500 text-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            {language === 'urdu'
              ? 'یہ ڈیٹا محفوظ آڈٹ لاگ میں ریکارڈ کیا جائے گا اور اسٹاک خودکار طور پر اپ ڈیٹ ہوگا۔'
              : language === 'roman_urdu'
              ? 'Yeh action audit history mein darj hoga aur inventory balance sync ho jayegi.'
              : 'Audit logged transaction with immediate inventory & ledger synchronization.'}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-slate-100 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-200 border border-slate-300 rounded-xl transition-colors cursor-pointer"
        >
          {language === 'urdu' ? 'منسوخ کریں' : language === 'roman_urdu' ? 'Cancel' : 'Cancel'}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="px-3 py-2 text-xs font-semibold text-[#1D6B87] hover:bg-[#EAF6F7] rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            {language === 'urdu' ? 'ترمیم' : language === 'roman_urdu' ? 'Edit' : 'Edit'}
          </button>

          <button
            type="button"
            disabled={isStockInsufficient || isProcessing || hasConfirmed}
            onClick={handleConfirmAction}
            className={`px-5 py-2.5 text-xs sm:text-sm font-bold text-white rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer ${
              isStockInsufficient
                ? 'bg-slate-400 cursor-not-allowed opacity-70'
                : 'bg-[#123B5D] hover:bg-[#1D6B87] active:scale-95'
            }`}
          >
            <Check className="w-4 h-4" />
            {isProcessing
              ? 'Recording...'
              : language === 'urdu'
              ? 'تصدیق اور اندراج کریں'
              : language === 'roman_urdu'
              ? 'Confirm & Record Karein'
              : 'Confirm & Record'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
