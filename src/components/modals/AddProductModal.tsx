import React, { useState } from 'react';
import { X, PackagePlus, CheckCircle2, AlertCircle } from 'lucide-react';
import { AppLanguage } from '../../types';
import { repository } from '../../lib/storage/repository';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  language: AppLanguage;
  onSuccess: (msg: string) => void;
}

export const AddProductModal: React.FC<Props> = ({ isOpen, onClose, language, onSuccess }) => {
  const store = repository.getStore();
  const currencySymbol = store.settings?.currencySymbol || store.currency || 'Rs.';

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Lawn');
  const [costPrice, setCostPrice] = useState<number>(2500);
  const [salePrice, setSalePrice] = useState<number>(5000);
  const [quantity, setQuantity] = useState<number>(10);
  const [reorderLevel, setReorderLevel] = useState<number>(store.settings?.defaultLowStockThreshold || 3);
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (salePrice < 0 || costPrice < 0) {
      setError('Prices cannot be negative.');
      return;
    }

    try {
      repository.addProduct({
        name: name.trim(),
        category: category.trim(),
        costPrice,
        salePrice,
        quantity,
        reorderLevel,
        sku: sku.trim() || undefined,
        description: description.trim() || undefined,
      });

      onSuccess(
        language === 'urdu'
          ? 'نئی پراڈکٹ کامیابی سے شامل ہو گئی ہے'
          : language === 'roman_urdu'
          ? 'Product add ho gaya hai.'
          : 'Product added successfully.'
      );
      onClose();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#123B5D] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PackagePlus className="w-5 h-5 text-[#2D9DAA]" />
            <h2 className="text-base font-bold">
              {language === 'urdu' ? 'نئی پراڈکٹ شامل کریں' : language === 'roman_urdu' ? 'Naya Product Add Karein' : 'Add New Product'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-3.5 text-xs sm:text-sm">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Product Title / Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Chiffon Embroidered 3-Piece"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
              >
                <option value="Lawn">Lawn</option>
                <option value="Festive / Partywear">Festive / Partywear</option>
                <option value="Casual Daily">Casual Daily</option>
                <option value="Accessories">Accessories & Dupattas</option>
                <option value="Cosmetics">Cosmetics</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                SKU / Code (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. CHF-101"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs uppercase outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Cost Price ({currencySymbol})
              </label>
              <input
                type="number"
                min="0"
                value={costPrice}
                onChange={(e) => setCostPrice(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl font-semibold outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Sale Price ({currencySymbol}) *
              </label>
              <input
                type="number"
                min="0"
                value={salePrice}
                onChange={(e) => setSalePrice(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-[#123B5D] outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Initial Stock Qty *
              </label>
              <input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl font-bold outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Low Stock Alert Limit
              </label>
              <input
                type="number"
                min="1"
                value={reorderLevel}
                onChange={(e) => setReorderLevel(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Description (Fabric & Size Details)
            </label>
            <textarea
              rows={2}
              placeholder="3-piece unstitched digital lawn with dyed cambric trousers..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-[#123B5D] hover:bg-[#1D6B87] rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Save Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
