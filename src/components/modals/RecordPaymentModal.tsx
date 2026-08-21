import React, { useState } from 'react';
import { X, DollarSign, CheckCircle2, User, AlertCircle } from 'lucide-react';
import { Customer, AppLanguage } from '../../types';
import { repository } from '../../lib/storage/repository';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
  language: AppLanguage;
  onSuccess: (msg: string) => void;
  prefillCustomerId?: string;
}

export const RecordPaymentModal: React.FC<Props> = ({
  isOpen,
  onClose,
  customers,
  language,
  onSuccess,
  prefillCustomerId,
}) => {
  const store = repository.getStore();
  const currencySymbol = store.settings?.currencySymbol || store.currency || 'Rs.';

  const [customerId, setCustomerId] = useState<string>(prefillCustomerId || (customers[0]?.id ?? ''));
  const [amount, setAmount] = useState<number>(2000);
  const [method, setMethod] = useState<any>('easypaisa');
  const [reference, setReference] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const targetCustomer = customers.find((c) => c.id === customerId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCustomer) {
      setError('Please select a customer.');
      return;
    }
    if (amount <= 0) {
      setError('Payment amount must be greater than zero.');
      return;
    }

    try {
      repository.recordPayment({
        customerId,
        amount,
        method,
        reference: reference.trim() || undefined,
        notes: notes.trim() || `Payment via ${method}`,
      });

      onSuccess(
        language === 'urdu'
          ? 'ادائیگی کامیابی سے درج ہو گئی ہے'
          : language === 'roman_urdu'
          ? 'Payment record ho gayi hai.'
          : 'Payment recorded successfully.'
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
            <DollarSign className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold">
              {language === 'urdu' ? 'ادائیگی کا اندراج کریں' : language === 'roman_urdu' ? 'Payment Record Karein' : 'Record Payment'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#1D6B87]" /> Customer
            </label>
            {customers.length === 0 ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                No customers found. Please add a customer first.
              </div>
            ) : (
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 font-medium outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
                required
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone}) - Due: {currencySymbol} {c.balance.toLocaleString()}
                  </option>
                ))}
              </select>
            )}
            {targetCustomer && (
              <p className="text-[11px] text-slate-500 mt-1.5">
                Current Balance Due: <strong className="text-amber-700">{currencySymbol} {targetCustomer.balance.toLocaleString()}</strong>
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Amount Received ({currencySymbol})
            </label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(Math.max(1, parseInt(e.target.value) || 0))}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-emerald-800 text-base outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Payment Channel
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
              >
                <option value="easypaisa">Easypaisa</option>
                <option value="jazzcash">JazzCash</option>
                <option value="bank">Bank Transfer</option>
                <option value="cash">Cash</option>
                <option value="card">Card / POS</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                TRX / Reference ID
              </label>
              <input
                type="text"
                placeholder="e.g. EP-98213"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Notes / Memo (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Cleared pending balance"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              className="px-5 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Save Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
