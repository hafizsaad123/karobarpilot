import React, { useState } from 'react';
import { X, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Product, AppLanguage } from '../../types';
import { repository } from '../../lib/storage/repository';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  language: AppLanguage;
  onSuccess: (msg: string) => void;
}

export const StockAdjustmentModal: React.FC<Props> = ({ isOpen, onClose, product, language, onSuccess }) => {
  const [adjustmentType, setAdjustmentType] = useState<'purchase' | 'adjustment' | 'damage' | 'correction'>('purchase');
  const [quantityChange, setQuantityChange] = useState<number>(5);
  const [reason, setReason] = useState<string>('Supplier new inventory intake');

  if (!isOpen || !product) return null;

  const variant = product.variants[0];
  const currentStock = variant?.quantity || 0;
  const isNegative = adjustmentType === 'damage';
  const effectiveChange = isNegative ? -Math.abs(quantityChange) : Math.abs(quantityChange);
  const projectedStock = Math.max(0, currentStock + effectiveChange);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      repository.adjustStock({
        productId: product.id,
        variantId: variant.id,
        quantityChange: effectiveChange,
        type: adjustmentType,
        reason: reason.trim() || 'Manual stock adjustment',
      });

      onSuccess(
        language === 'urdu'
          ? 'اسٹاک کامیابی سے اپ ڈیٹ ہو گیا ہے'
          : language === 'roman_urdu'
          ? 'Stock update ho gaya hai.'
          : 'Stock adjusted successfully.'
      );
      onClose();
    } catch (err: any) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#123B5D] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-[#2D9DAA]" />
            <h2 className="text-base font-bold">
              {language === 'urdu' ? 'اسٹاک ایڈجسٹمنٹ' : language === 'roman_urdu' ? 'Stock Adjust Karein' : 'Adjust Inventory'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs sm:text-sm">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="font-bold text-slate-900">{product.name}</div>
            <div className="text-xs text-slate-500">
              SKU: {product.sku} | Current Available Stock: <strong className="text-slate-800">{currentStock} units</strong>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Adjustment Type
            </label>
            <select
              value={adjustmentType}
              onChange={(e) => setAdjustmentType(e.target.value as any)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
            >
              <option value="purchase">Naya Maal Aaya (Purchase / Stock Intake +)</option>
              <option value="adjustment">Count Correction / Physical Audit (+/-)</option>
              <option value="damage">Damage / Faulty / Lost (-)</option>
              <option value="correction">Customer Return (+)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Quantity {adjustmentType === 'damage' ? 'to Deduct' : 'to Add'}
            </label>
            <input
              type="number"
              min="1"
              value={quantityChange}
              onChange={(e) => setQuantityChange(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-base"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Reason / Memo (Mandatory for audit trail)
            </label>
            <input
              type="text"
              placeholder="e.g. 5 pieces received from Faisalabad supplier"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
              required
            />
          </div>

          <div className="p-3 bg-[#EAF6F7] border border-[#2D9DAA]/30 rounded-xl flex items-center justify-between text-xs font-semibold text-[#123B5D]">
            <span>Stock After Adjustment:</span>
            <span className="text-sm font-bold text-emerald-800">{projectedStock} units</span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-[#123B5D] hover:bg-[#1D6B87] rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Save Stock Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
