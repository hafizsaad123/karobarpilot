import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Phone,
  MapPin,
  DollarSign,
  Send,
  ArrowRight,
  UserPlus,
  History,
  X,
  CreditCard,
  CheckCircle2,
  Trash2,
  Edit2,
  Save,
} from 'lucide-react';
import { Customer, Sale, Payment, AppLanguage, Store } from '../../types';
import { repository } from '../../lib/storage/repository';

interface Props {
  store: Store;
  customers: Customer[];
  sales: Sale[];
  payments: Payment[];
  language: AppLanguage;
  onOpenAddCustomer: () => void;
  onOpenRecordPaymentForCustomer: (customerId: string) => void;
  onDraftReminderForCustomer: (customer: Customer) => void;
  selectedCustomerId?: string | null;
  onClearSelectedCustomer?: () => void;
  onToast?: (msg: string, type?: 'success' | 'warning' | 'error') => void;
}

export const CustomersView: React.FC<Props> = ({
  store,
  customers,
  sales,
  payments,
  language,
  onOpenAddCustomer,
  onOpenRecordPaymentForCustomer,
  onDraftReminderForCustomer,
  selectedCustomerId,
  onClearSelectedCustomer,
  onToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(selectedCustomerId || null);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');

  const currencySymbol = store.settings?.currencySymbol || store.currency || 'Rs.';

  const filteredCustomers = customers.filter((c) => {
    return (
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      (c.address && c.address.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  const activeCustomer = customers.find((c) => c.id === activeCustomerId);
  const activeCustomerSales = sales.filter((s) => s.customerId === activeCustomerId && s.orderStatus !== 'cancelled');
  const activeCustomerPayments = payments.filter((p) => p.customerId === activeCustomerId);

  const startEdit = (c: Customer) => {
    setEditingCustomerId(c.id);
    setEditName(c.name);
    setEditPhone(c.phone);
    setEditAddress(c.address || '');
  };

  const handleSaveEdit = (customerId: string) => {
    repository.updateCustomer(customerId, {
      name: editName.trim(),
      phone: editPhone.trim(),
      address: editAddress.trim(),
    });
    setEditingCustomerId(null);
    if (onToast) onToast('Customer profile updated.', 'success');
  };

  const handleDeleteCustomer = (customerId: string) => {
    if (window.confirm('Are you sure you want to delete this customer record?')) {
      repository.deleteCustomer(customerId);
      if (activeCustomerId === customerId) {
        setActiveCustomerId(null);
      }
      if (onToast) onToast('Customer deleted.', 'success');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Customer Khata & Ledgers</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Real-time udhaar balances, order histories, and automated WhatsApp follow-ups for {store.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddCustomer}
          className="px-4 py-2.5 bg-[#123B5D] hover:bg-[#1D6B87] text-white rounded-xl font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-transform active:scale-95 cursor-pointer w-fit"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Add Customer</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search customer by name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
          />
        </div>
      </div>

      {/* Customers Grid */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-400 text-xs">
          No customer accounts found. Click <strong>+ Add Customer</strong> to create your first client ledger.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.map((customer) => {
            const hasBalance = customer.balance > 0;
            const isEditing = editingCustomerId === customer.id;

            return (
              <div
                key={customer.id}
                className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs hover:border-[#1D6B87]/40 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    {isEditing ? (
                      <div className="space-y-2 w-full pr-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full p-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg"
                          placeholder="Name"
                        />
                        <input
                          type="text"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="w-full p-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                          placeholder="Phone"
                        />
                        <input
                          type="text"
                          value={editAddress}
                          onChange={(e) => setEditAddress(e.target.value)}
                          className="w-full p-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                          placeholder="Address / Area"
                        />
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(customer.id)}
                            className="px-2 py-1 bg-emerald-600 text-white rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Save className="w-3 h-3" /> Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCustomerId(null)}
                            className="px-2 py-1 bg-slate-200 text-slate-700 rounded-md text-[11px] font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h3 className="font-bold text-base text-slate-900">{customer.name}</h3>
                        <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <Phone className="w-3 h-3 text-[#1D6B87]" /> {customer.phone}
                        </div>
                      </div>
                    )}

                    {!isEditing && (
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            hasBalance ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {hasBalance ? 'Udhaar Due' : 'All Cleared'}
                        </span>
                        <button
                          type="button"
                          onClick={() => startEdit(customer)}
                          className="p-1 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
                          title="Edit Customer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {!isEditing && customer.address && (
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 mb-3 line-clamp-1">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{customer.address}</span>
                    </div>
                  )}

                  {/* Balance Metrics */}
                  <div className="p-3 bg-slate-50 rounded-2xl grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">Purchased</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {currencySymbol} {customer.totalPurchased.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">Paid</div>
                      <div className="font-bold text-emerald-700 mt-0.5">
                        {currencySymbol} {customer.totalPaid.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">Baqaya Due</div>
                      <div className={`font-bold mt-0.5 ${hasBalance ? 'text-amber-700' : 'text-slate-500'}`}>
                        {currencySymbol} {customer.balance.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCustomerId(customer.id)}
                    className="text-xs font-bold text-[#1D6B87] hover:text-[#123B5D] flex items-center gap-1 cursor-pointer"
                  >
                    View Khata Ledger <ArrowRight className="w-3 h-3" />
                  </button>

                  {hasBalance && (
                    <button
                      type="button"
                      onClick={() => onDraftReminderForCustomer(customer)}
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <Send className="w-3 h-3" /> Send Reminder
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Customer Full Detail Ledger Modal */}
      {activeCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-[#123B5D] text-white p-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#2D9DAA] font-bold uppercase tracking-wider">
                  Customer Ledger Record
                </div>
                <h2 className="text-xl font-bold">{activeCustomer.name}</h2>
                <div className="text-xs text-slate-300">{activeCustomer.phone} {activeCustomer.address ? `| ${activeCustomer.address}` : ''}</div>
              </div>
              <button
                onClick={() => {
                  setActiveCustomerId(null);
                  if (onClearSelectedCustomer) onClearSelectedCustomer();
                }}
                className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
              {/* Financial Snapshot */}
              <div className="p-4 bg-[#EAF6F7] border border-[#2D9DAA]/30 rounded-2xl grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-xs text-slate-500 font-bold uppercase">Total Bought</div>
                  <div className="text-base font-black text-slate-900 mt-1">
                    {currencySymbol} {activeCustomer.totalPurchased.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 font-bold uppercase">Total Paid</div>
                  <div className="text-base font-black text-emerald-700 mt-1">
                    {currencySymbol} {activeCustomer.totalPaid.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 font-bold uppercase">Udhaar Balance Due</div>
                  <div className="text-base font-black text-amber-700 mt-1">
                    {currencySymbol} {activeCustomer.balance.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Quick Action in Modal */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onOpenRecordPaymentForCustomer(activeCustomer.id);
                    setActiveCustomerId(null);
                  }}
                  className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <DollarSign className="w-4 h-4" /> Record Payment From {activeCustomer.name}
                </button>

                {activeCustomer.balance > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onDraftReminderForCustomer(activeCustomer);
                      setActiveCustomerId(null);
                    }}
                    className="flex-1 py-2.5 bg-[#123B5D] hover:bg-[#1D6B87] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Send className="w-4 h-4" /> Draft WhatsApp Reminder
                  </button>
                )}
              </div>

              {/* Purchase History */}
              <div className="space-y-2">
                <div className="font-bold text-xs uppercase text-slate-500 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-[#1D6B87]" /> Order History
                </div>
                {activeCustomerSales.length === 0 ? (
                  <div className="text-slate-400 italic p-3 bg-slate-50 rounded-xl">No orders recorded yet.</div>
                ) : (
                  <div className="space-y-2">
                    {activeCustomerSales.map((sale) => (
                      <div
                        key={sale.id}
                        className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-slate-900">{sale.saleNumber}</div>
                          <div className="text-xs text-slate-500">
                            {sale.items.map((i) => `${i.quantity}x ${i.productNameSnapshot}`).join(', ')}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-900">{currencySymbol} {sale.total.toLocaleString()}</div>
                          <div className="text-[11px] text-emerald-700">Paid: {currencySymbol} {sale.amountReceived.toLocaleString()}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payments History */}
              <div className="space-y-2">
                <div className="font-bold text-xs uppercase text-slate-500 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" /> Payments Received
                </div>
                {activeCustomerPayments.length === 0 ? (
                  <div className="text-slate-400 italic p-3 bg-slate-50 rounded-xl">No payments logged yet.</div>
                ) : (
                  <div className="space-y-2">
                    {activeCustomerPayments.map((pay) => (
                      <div
                        key={pay.id}
                        className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-emerald-700">
                            {currencySymbol} {pay.amount.toLocaleString()} ({pay.method.toUpperCase()})
                          </div>
                          <div className="text-[11px] text-slate-500">{pay.notes || pay.reference || 'Payment'}</div>
                        </div>
                        <div className="text-xs text-slate-400">
                          {new Date(pay.paymentDate).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Delete button */}
              <div className="pt-3 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleDeleteCustomer(activeCustomer.id)}
                  className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Customer Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
