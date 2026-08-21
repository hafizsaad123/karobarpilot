import React from 'react';
import {
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Users,
  Package,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Plus,
  CheckCircle2,
  Clock,
  Send,
  FileText,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import { AppLanguage, Customer, Product, Sale, Payment, Task, Store } from '../../types';
import { calculateEstimatedProfit } from '../../lib/business-rules';

interface Props {
  store: Store;
  sales: Sale[];
  payments: Payment[];
  customers: Customer[];
  products: Product[];
  tasks: Task[];
  language: AppLanguage;
  onNavigate: (tab: string) => void;
  onOpenRecordSale: () => void;
  onOpenRecordPayment: () => void;
  onOpenAddCustomer: () => void;
  onSelectCustomer: (customerId: string) => void;
}

export const DashboardView: React.FC<Props> = ({
  store,
  sales,
  payments,
  customers,
  products,
  tasks,
  language,
  onNavigate,
  onOpenRecordSale,
  onOpenRecordPayment,
  onOpenAddCustomer,
  onSelectCustomer,
}) => {
  const currencySymbol = store.settings?.currencySymbol || store.currency || 'Rs.';

  // Financial Calculations
  const activeSales = sales.filter((s) => s.orderStatus !== 'cancelled');
  const todayDateStr = new Date().toISOString().split('T')[0];

  const todaySalesTotal = activeSales
    .filter((s) => s.saleDate.startsWith(todayDateStr))
    .reduce((sum, s) => sum + s.total, 0);

  const totalUdhaarDue = customers.reduce((sum, c) => sum + c.balance, 0);
  const totalPaymentsReceived = payments.reduce((sum, p) => sum + p.amount, 0);

  const lowStockProducts = products.filter((p) => {
    const totalQty = p.variants.reduce((sum, v) => sum + v.quantity, 0);
    const minThreshold = p.variants[0]?.reorderLevel || store.settings?.defaultLowStockThreshold || 3;
    return totalQty <= minThreshold;
  });

  const profitStats = calculateEstimatedProfit(activeSales);
  const pendingTasks = tasks.filter((t) => t.status === 'pending');

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Banner / Store Status */}
      <div className="bg-linear-to-r from-[#123B5D] via-[#1D6B87] to-[#2D9DAA] text-white p-6 rounded-3xl shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold">
              Live Business Engine
            </span>
            {store.location && (
              <span className="text-xs text-slate-200 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-300" /> {store.location}
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight">
            {store.name} — {language === 'urdu' ? 'کاروباری جائزہ' : 'Daily Overview'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-100 max-w-xl">
            {language === 'urdu'
              ? 'آپ کی دکان کے تمام آرڈرز، ادھار کھاتہ، اور اسٹاک کی تازہ ترین رپورٹ'
              : 'Real-time sales, market khata receivables, inventory stock levels, and automated WhatsApp follow-ups.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('ask_ai')}
            className="px-4 py-2.5 bg-white text-[#123B5D] hover:bg-slate-100 rounded-xl font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#1D6B87]" />
            <span>Ask KarobarPilot</span>
          </button>

          <button
            type="button"
            onClick={onOpenRecordSale}
            className="px-4 py-2.5 bg-[#F39C12] hover:bg-[#D68910] text-white rounded-xl font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Record Sale</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Sales */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Sales Revenue</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#1D6B87] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {currencySymbol} {profitStats.totalRevenue.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <span className="text-emerald-700 font-semibold">{activeSales.length} total orders</span> recorded
          </div>
        </div>

        {/* Metric 2: Market Udhaar Balance */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800">Total Udhaar Due</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-700">
            {currencySymbol} {totalUdhaarDue.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Across <strong className="text-slate-800">{customers.filter((c) => c.balance > 0).length} customers</strong>
          </div>
        </div>

        {/* Metric 3: Total Cash/Bank Received */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Payments Collected</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-700">
            {currencySymbol} {totalPaymentsReceived.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Cash, Bank & Online in hand
          </div>
        </div>

        {/* Metric 4: Low Stock Alert */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-800">Low Stock Alert</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-700">
            {lowStockProducts.length} Products
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="text-[#1D6B87] hover:underline font-semibold cursor-pointer"
            >
              View low items →
            </button>
          </div>
        </div>
      </div>

      {/* Low Stock Warning Banner if any */}
      {lowStockProducts.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm text-rose-900">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <strong className="font-bold">Reorder Alert: </strong>
              {lowStockProducts.map((p) => `${p.name} (${p.variants[0]?.quantity || 0} remaining)`).join(', ')}.
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('inventory')}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shrink-0 cursor-pointer shadow-xs"
          >
            Adjust Stock / Reorder
          </button>
        </div>
      )}

      {/* Main Split Grid: Pending Action Tasks & Recent Sales */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Sales Activity */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-[#1D6B87]" />
              <h2 className="font-bold text-slate-900 text-base">Recent Sales Orders</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('sales')}
              className="text-xs font-semibold text-[#1D6B87] hover:text-[#123B5D] flex items-center gap-1 cursor-pointer"
            >
              View Full Ledger <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            {sales.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No sales recorded yet. Click <strong>+ Record Sale</strong> to record your first order.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5 pl-5">Order #</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Items</th>
                    <th className="p-3.5">Total Bill</th>
                    <th className="p-3.5">Payment</th>
                    <th className="p-3.5 pr-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sales.slice(0, 6).map((sale) => {
                    return (
                      <tr key={sale.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3.5 pl-5 font-mono font-bold text-slate-900">
                          {sale.saleNumber}
                        </td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => onSelectCustomer(sale.customerId)}
                            className="font-semibold text-[#123B5D] hover:underline block truncate max-w-[120px] cursor-pointer"
                          >
                            {sale.customerSnapshot?.name || 'Customer'}
                          </button>
                          <span className="text-[10px] text-slate-400">{sale.customerSnapshot?.phone}</span>
                        </td>
                        <td className="p-3.5 text-slate-600 truncate max-w-[150px]">
                          {sale.items.map((it) => `${it.quantity}x ${it.productNameSnapshot}`).join(', ')}
                        </td>
                        <td className="p-3.5 font-bold text-slate-900">
                          {currencySymbol} {sale.total.toLocaleString()}
                        </td>
                        <td className="p-3.5">
                          <span className="font-semibold text-emerald-700">
                            {currencySymbol} {sale.amountReceived.toLocaleString()}
                          </span>
                          {sale.balanceDue > 0 && (
                            <div className="text-[10px] text-amber-700 font-medium">
                              Due: {currencySymbol} {sale.balanceDue.toLocaleString()}
                            </div>
                          )}
                        </td>
                        <td className="p-3.5 pr-5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              sale.orderStatus === 'cancelled'
                                ? 'bg-rose-100 text-rose-800'
                                : sale.paymentStatus === 'paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : sale.paymentStatus === 'partial'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {sale.orderStatus === 'cancelled'
                              ? 'Cancelled'
                              : sale.paymentStatus === 'paid'
                              ? 'Paid'
                              : sale.paymentStatus === 'partial'
                              ? 'Partial'
                              : 'Unpaid'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right 1 Col: Pending Actions & Follow-ups */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 flex flex-col space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600" />
              <h2 className="font-bold text-slate-900 text-base">Tasks & Reminders</h2>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-xs">
              {pendingTasks.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[380px]">
            {pendingTasks.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">
                All tasks and reminders are up to date.
              </div>
            ) : (
              pendingTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 hover:border-[#1D6B87]/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-xs text-slate-900 leading-tight">{task.title}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        task.priority === 'high'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{task.description}</p>

                  <div className="pt-2 flex items-center justify-between text-xs">
                    {task.type === 'payment_reminder' ? (
                      <button
                        type="button"
                        onClick={() => onNavigate('messages')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer text-xs"
                      >
                        <Send className="w-3 h-3" /> Draft WhatsApp Message
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigate('inventory')}
                        className="px-3 py-1.5 bg-[#123B5D] hover:bg-[#1D6B87] text-white rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer text-xs"
                      >
                        <Package className="w-3 h-3" /> Reorder Stock
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Quick Buttons */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenRecordPayment}
              className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>Record Payment</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddCustomer}
              className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-[#1D6B87]" />
              <span>+ Customer</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
