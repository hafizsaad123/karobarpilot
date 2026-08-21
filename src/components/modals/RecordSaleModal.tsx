import React, { useState } from 'react';
import { X, Plus, Trash2, AlertCircle, CheckCircle2, DollarSign, Package, User } from 'lucide-react';
import { Customer, Product, AppLanguage, SaleItem } from '../../types';
import { repository } from '../../lib/storage/repository';
import { validateSale, calculateSaleTotal, calculateBalanceDue } from '../../lib/business-rules';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
  products: Product[];
  language: AppLanguage;
  onSuccess: (msg: string) => void;
  prefillCustomerId?: string;
}

export const RecordSaleModal: React.FC<Props> = ({
  isOpen,
  onClose,
  customers,
  products,
  language,
  onSuccess,
  prefillCustomerId,
}) => {
  const store = repository.getStore();
  const currencySymbol = store.settings?.currencySymbol || store.currency || 'Rs.';

  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(prefillCustomerId || (customers[0]?.id ?? ''));
  const [items, setItems] = useState<
    Array<{ productId: string; variantId: string; quantity: number; unitPrice: number; costPrice: number }>
  >([
    {
      productId: products[0]?.id || '',
      variantId: products[0]?.variants[0]?.id || '',
      quantity: 1,
      unitPrice: products[0]?.salePrice || 5000,
      costPrice: products[0]?.costPrice || 2500,
    },
  ]);
  const [discount, setDiscount] = useState<number>(0);
  const [deliveryFee, setDeliveryFee] = useState<number>(0);
  const [amountReceived, setAmountReceived] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<any>('cash');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleProductChange = (index: number, prodId: string) => {
    const prod = products.find((p) => p.id === prodId);
    if (!prod) return;
    const updated = [...items];
    updated[index] = {
      productId: prod.id,
      variantId: prod.variants[0]?.id || '',
      quantity: 1,
      unitPrice: prod.salePrice,
      costPrice: prod.costPrice,
    };
    setItems(updated);
  };

  const handleQuantityChange = (index: number, qty: number) => {
    const updated = [...items];
    updated[index].quantity = Math.max(1, qty);
    setItems(updated);
  };

  const handleUnitPriceChange = (index: number, price: number) => {
    const updated = [...items];
    updated[index].unitPrice = Math.max(0, price);
    setItems(updated);
  };

  const addItemRow = () => {
    const defaultProd = products[0];
    setItems([
      ...items,
      {
        productId: defaultProd?.id || '',
        variantId: defaultProd?.variants[0]?.id || '',
        quantity: 1,
        unitPrice: defaultProd?.salePrice || 3500,
        costPrice: defaultProd?.costPrice || 1800,
      },
    ]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const subtotal = items.reduce((acc, it) => acc + it.quantity * it.unitPrice, 0);
  const total = calculateSaleTotal(items, discount, deliveryFee);
  const balanceDue = calculateBalanceDue(total, amountReceived);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedCustomerId) {
      setErrorMsg('Please select or add a customer first.');
      return;
    }

    const validation = validateSale({ items, amountReceived, total }, products);
    if (!validation.isValid) {
      setErrorMsg(validation.errors.join(' '));
      return;
    }

    const saleItems: SaleItem[] = items.map((it) => {
      const prod = products.find((p) => p.id === it.productId);
      const variant = prod?.variants.find((v) => v.id === it.variantId) || prod?.variants[0];
      return {
        productId: it.productId,
        variantId: it.variantId,
        productNameSnapshot: prod?.name || 'Item',
        variantSnapshot: variant?.size || 'Standard',
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        costPriceSnapshot: it.costPrice,
        lineTotal: it.quantity * it.unitPrice,
      };
    });

    try {
      repository.recordSale({
        customerId: selectedCustomerId,
        items: saleItems,
        subtotal,
        discount,
        deliveryFee,
        total,
        amountReceived,
        paymentMethod: amountReceived > 0 ? paymentMethod : 'none',
        sourceType: 'manual',
      });

      onSuccess(
        language === 'urdu'
          ? 'سیل کامیابی سے درج ہو گئی ہے'
          : language === 'roman_urdu'
          ? 'Sale record ho gayi hai.'
          : 'Sale recorded successfully.'
      );
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#123B5D] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5 text-[#2D9DAA]" />
            <h2 className="text-base sm:text-lg font-bold">
              {language === 'urdu' ? 'نئی سیل ریکارڈ کریں' : language === 'roman_urdu' ? 'Nayi Sale Record Karein' : 'Record New Sale'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-sm">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Customer Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#1D6B87]" /> Customer
            </label>
            {customers.length === 0 ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                No customers available. Please add a customer first or create one in Customers tab.
              </div>
            ) : (
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
                required
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone}) - Udhaar: {currencySymbol} {c.balance.toLocaleString()}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Product Items</label>
              <button
                type="button"
                onClick={addItemRow}
                className="text-xs font-semibold text-[#1D6B87] hover:text-[#123B5D] flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Another Item
              </button>
            </div>

            {items.map((item, idx) => {
              const prod = products.find((p) => p.id === item.productId);
              const variant = prod?.variants.find((v) => v.id === item.variantId) || prod?.variants[0];
              const inStock = variant?.quantity ?? 0;

              return (
                <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                    <div className="sm:col-span-5">
                      <select
                        value={item.productId}
                        onChange={(e) => handleProductChange(idx, e.target.value)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({currencySymbol} {p.salePrice.toLocaleString()})
                          </option>
                        ))}
                      </select>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">
                        Stock: <strong className={inStock <= 3 ? 'text-rose-600' : 'text-slate-800'}>{inStock} units</strong>
                      </span>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] text-slate-500 font-medium mb-0.5">Quantity</label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(idx, parseInt(e.target.value) || 1)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg text-center font-bold"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[10px] text-slate-500 font-medium mb-0.5">Price ({currencySymbol})</label>
                      <input
                        type="number"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => handleUnitPriceChange(idx, parseInt(e.target.value) || 0)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg text-right font-bold"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0">
                      <span className="font-bold text-slate-900">
                        {currencySymbol} {(item.quantity * item.unitPrice).toLocaleString()}
                      </span>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItemRow(idx)}
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pricing Adjustments */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <label className="block font-medium text-slate-600 mb-1">Discount ({currencySymbol})</label>
              <input
                type="number"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">Delivery / Courier Fee ({currencySymbol})</label>
              <input
                type="number"
                min="0"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {/* Payment breakdown */}
          <div className="bg-[#EAF6F7] p-4 rounded-2xl border border-[#2D9DAA]/30 space-y-3 text-xs">
            <div className="flex justify-between items-center text-sm font-bold text-[#123B5D]">
              <span>Final Total Bill:</span>
              <span className="text-base">{currencySymbol} {total.toLocaleString()}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Advance / Received ({currencySymbol})</label>
                <input
                  type="number"
                  min="0"
                  max={total}
                  value={amountReceived}
                  onChange={(e) => setAmountReceived(Math.min(total, Math.max(0, parseInt(e.target.value) || 0)))}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold text-emerald-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg font-medium"
                >
                  <option value="cash">Cash in Hand</option>
                  <option value="easypaisa">Easypaisa</option>
                  <option value="jazzcash">JazzCash</option>
                  <option value="bank">Bank Transfer</option>
                  <option value="cod">Cash on Delivery (COD)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-[#2D9DAA]/20 font-bold">
              <span className="text-slate-600">Remaining Balance (Added to Customer Udhaar):</span>
              <span className={balanceDue > 0 ? 'text-amber-700 text-sm' : 'text-emerald-700 text-sm'}>
                {currencySymbol} {balanceDue.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#123B5D] hover:bg-[#1D6B87] rounded-xl shadow-md cursor-pointer flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" /> Save & Record Sale
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
