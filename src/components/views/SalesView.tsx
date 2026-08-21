import React, { useState } from 'react';
import {
  Package,
  Search,
  Filter,
  Plus,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Share2,
  RotateCcw,
  Eye,
  X,
  FileText,
  DollarSign,
  User,
} from 'lucide-react';
import { Sale, Customer, AppLanguage, Store } from '../../types';
import { repository } from '../../lib/storage/repository';

interface Props {
  store: Store;
  sales: Sale[];
  customers: Customer[];
  language: AppLanguage;
  onOpenRecordSale: () => void;
  onSelectCustomer: (customerId: string) => void;
  onToast: (msg: string) => void;
}

export const SalesView: React.FC<Props> = ({
  store,
  sales,
  customers,
  language,
  onOpenRecordSale,
  onSelectCustomer,
  onToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('Customer changed mind');

  const currencySymbol = store.settings?.currencySymbol || store.currency || 'Rs.';

  const filteredSales = sales.filter((sale) => {
    const matchesSearch =
      sale.saleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (sale.customerSnapshot?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.items.some((i) => i.productNameSnapshot.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;
    if (filterStatus === 'all') return true;
    if (filterStatus === 'paid') return sale.paymentStatus === 'paid' && sale.orderStatus !== 'cancelled';
    if (filterStatus === 'partial') return sale.paymentStatus === 'partial' && sale.orderStatus !== 'cancelled';
    if (filterStatus === 'unpaid') return sale.paymentStatus === 'unpaid' && sale.orderStatus !== 'cancelled';
    if (filterStatus === 'cancelled') return sale.orderStatus === 'cancelled';
    return true;
  });

  const handleCancelSale = () => {
    if (!selectedSale) return;
    repository.cancelSale(selectedSale.id, cancelReason);
    onToast(
      language === 'urdu'
        ? 'سیل منسوخ کر دی گئی ہے اور اسٹاک واپس جمع ہو گیا ہے'
        : 'Sale cancel ho gayi hai aur stock restock ho gaya hai.'
    );
    setIsCancelConfirmOpen(false);
    setSelectedSale(null);
  };

  const getWhatsAppReceiptText = (sale: Sale) => {
    const itemsList = sale.items
      .map((it) => `• ${it.quantity}x ${it.productNameSnapshot} (${currencySymbol} ${it.lineTotal.toLocaleString()})`)
      .join('\n');

    return encodeURIComponent(
      `*${store.name} — Order Receipt*\n\n` +
      `Order: #${sale.saleNumber}\n` +
      `Customer: ${sale.customerSnapshot?.name || 'Customer'}\n\n` +
      `*Items:*\n${itemsList}\n\n` +
      `*Total Amount:* ${currencySymbol} ${sale.total.toLocaleString()}\n` +
      `*Amount Received:* ${currencySymbol} ${sale.amountReceived.toLocaleString()}\n` +
      `*Balance Due:* ${currencySymbol} ${sale.balanceDue.toLocaleString()}\n\n` +
      `Shukriya for shopping with us! ✨`
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Sales Orders Ledger</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Complete transaction record of all WhatsApp and boutique orders for {store.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenRecordSale}
          className="px-4 py-2.5 bg-[#123B5D] hover:bg-[#1D6B87] text-white rounded-xl font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-transform active:scale-95 cursor-pointer w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>+ Record Sale</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search order #, customer, item..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs">
          {['all', 'paid', 'partial', 'unpaid', 'cancelled'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl font-bold capitalize transition-all cursor-pointer ${
                filterStatus === st
                  ? 'bg-[#123B5D] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Sales Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          {filteredSales.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-xs">
              No sales orders found matching your criteria.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-4 pl-6">Order #</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Items Summary</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Paid / Received</th>
                  <th className="p-4">Balance Due</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSales.map((sale) => {
                  const isCancelled = sale.orderStatus === 'cancelled';
                  return (
                    <tr
                      key={sale.id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isCancelled ? 'opacity-50 bg-slate-50/40' : ''
                      }`}
                    >
                      <td className="p-4 pl-6 font-mono font-bold text-slate-900">
                        {sale.saleNumber}
                      </td>
                      <td className="p-4 text-slate-500">
                        {new Date(sale.saleDate).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => onSelectCustomer(sale.customerId)}
                          className="font-bold text-[#123B5D] hover:underline block truncate max-w-[130px] cursor-pointer"
                        >
                          {sale.customerSnapshot?.name || 'Customer'}
                        </button>
                        <span className="text-[10px] text-slate-400">{sale.customerSnapshot?.phone}</span>
                      </td>
                      <td className="p-4 text-slate-700 max-w-[180px] truncate">
                        {sale.items.map((it) => `${it.quantity}x ${it.productNameSnapshot}`).join(', ')}
                      </td>
                      <td className="p-4 font-bold text-slate-900">
                        {currencySymbol} {sale.total.toLocaleString()}
                      </td>
                      <td className="p-4 font-semibold text-emerald-700">
                        {currencySymbol} {sale.amountReceived.toLocaleString()}
                      </td>
                      <td className="p-4 font-bold">
                        {sale.balanceDue > 0 ? (
                          <span className="text-amber-700">{currencySymbol} {sale.balanceDue.toLocaleString()}</span>
                        ) : (
                          <span className="text-slate-400 font-normal">{currencySymbol} 0</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            isCancelled
                              ? 'bg-rose-100 text-rose-800'
                              : sale.paymentStatus === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : sale.paymentStatus === 'partial'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {isCancelled
                            ? 'Cancelled'
                            : sale.paymentStatus === 'paid'
                            ? 'Paid'
                            : sale.paymentStatus === 'partial'
                            ? 'Partial'
                            : 'Unpaid'}
                        </span>
                      </td>
                      <td className="p-4 pr-6 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => setSelectedSale(sale)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <a
                          href={`https://wa.me/?text=${getWhatsAppReceiptText(sale)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg transition-colors cursor-pointer"
                          title="Share WhatsApp Receipt"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Sale Detail Drawer / Modal */}
      {selectedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#123B5D] text-white p-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-300 font-mono">Sale Detail</div>
                <h2 className="text-lg font-bold">{selectedSale.saleNumber}</h2>
              </div>
              <button
                onClick={() => setSelectedSale(null)}
                className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              {/* Customer */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500 font-bold uppercase">Customer</div>
                  <div className="font-bold text-slate-900">{selectedSale.customerSnapshot?.name || 'Customer'}</div>
                  <div className="text-xs text-slate-500">{selectedSale.customerSnapshot?.phone}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCustomer(selectedSale.customerId);
                    setSelectedSale(null);
                  }}
                  className="text-xs text-[#1D6B87] font-semibold hover:underline cursor-pointer"
                >
                  View Khata →
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <div className="font-bold text-xs uppercase text-slate-500">Items Ordered</div>
                {selectedSale.items.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{it.productNameSnapshot}</div>
                      <div className="text-xs text-slate-500">
                        {it.quantity} x {currencySymbol} {it.unitPrice.toLocaleString()}
                      </div>
                    </div>
                    <div className="font-bold text-slate-900">
                      {currencySymbol} {it.lineTotal.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>

              {/* Financial summary */}
              <div className="p-4 bg-[#EAF6F7] border border-[#2D9DAA]/30 rounded-2xl space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-bold">{currencySymbol} {selectedSale.subtotal.toLocaleString()}</span>
                </div>
                {selectedSale.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount:</span>
                    <span>- {currencySymbol} {selectedSale.discount.toLocaleString()}</span>
                  </div>
                )}
                {selectedSale.deliveryFee > 0 && (
                  <div className="flex justify-between text-slate-700">
                    <span>Delivery / Shipping:</span>
                    <span>+ {currencySymbol} {selectedSale.deliveryFee.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base text-[#123B5D] pt-2 border-t border-slate-200">
                  <span>Total Amount:</span>
                  <span>{currencySymbol} {selectedSale.total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Amount Paid / Received:</span>
                  <span className="font-bold">{currencySymbol} {selectedSale.amountReceived.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-amber-700 font-bold">
                  <span>Remaining Balance Due:</span>
                  <span>{currencySymbol} {selectedSale.balanceDue.toLocaleString()}</span>
                </div>
              </div>

              {/* Source Input */}
              {selectedSale.sourceInput && (
                <div className="text-xs text-slate-500 italic p-2.5 bg-slate-50 rounded-xl">
                  <strong>Source input:</strong> "{selectedSale.sourceInput}"
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-200">
                {selectedSale.orderStatus !== 'cancelled' ? (
                  <button
                    type="button"
                    onClick={() => setIsCancelConfirmOpen(true)}
                    className="px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-xl border border-rose-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Cancel / Reverse Sale
                  </button>
                ) : (
                  <span className="text-xs text-rose-600 font-bold">Order is Cancelled</span>
                )}

                <a
                  href={`https://wa.me/?text=${getWhatsAppReceiptText(selectedSale)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Share2 className="w-4 h-4" /> Share on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {isCancelConfirmOpen && selectedSale && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-base text-slate-900">Cancel & Reverse Sale {selectedSale.saleNumber}?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Cancelling this sale will automatically restock all items in your inventory, deduct the bill from the customer's ledger, and create an immutable audit record.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason for cancellation</label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsCancelConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Go Back
              </button>
              <button
                type="button"
                onClick={handleCancelSale}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-md cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
