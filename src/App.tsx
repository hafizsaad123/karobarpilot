import React, { useState } from 'react';
import { useStoreData } from './hooks/useStoreData';
import { AppLayout } from './components/layout/AppLayout';
import { AskKarobarPilotView } from './components/views/AskKarobarPilotView';
import { DashboardView } from './components/views/DashboardView';
import { SalesView } from './components/views/SalesView';
import { CustomersView } from './components/views/CustomersView';
import { InventoryView } from './components/views/InventoryView';
import { MessagesDraftView } from './components/views/MessagesDraftView';
import { AuditTrailView } from './components/views/AuditTrailView';
import { SettingsView } from './components/views/SettingsView';

import { RecordSaleModal } from './components/modals/RecordSaleModal';
import { RecordPaymentModal } from './components/modals/RecordPaymentModal';
import { AddCustomerModal } from './components/modals/AddCustomerModal';
import { AddProductModal } from './components/modals/AddProductModal';
import { Customer } from './types';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export function App() {
  const {
    state,
    store,
    products,
    customers,
    sales,
    payments,
    expenses,
    inventoryMovements,
    tasks,
    messageDrafts,
    auditEvents,
    activeTab,
    setActiveTab,
    selectedCustomerId,
    setSelectedCustomerId,
    isRecordSaleOpen,
    setIsRecordSaleOpen,
    isRecordPaymentOpen,
    setIsRecordPaymentOpen,
    isAddCustomerOpen,
    setIsAddCustomerOpen,
    isAddProductOpen,
    setIsAddProductOpen,
    toastMessage,
    showToast,
    language,
    setLanguage,
    resetDemo,
  } = useStoreData();

  const [prefilledPaymentCustomerId, setPrefilledPaymentCustomerId] = useState<string | undefined>();
  const [draftTargetCustomer, setDraftTargetCustomer] = useState<Customer | null>(null);

  // Compute badges
  const lowStockCount = products.filter((p) => {
    const totalQty = p.variants.reduce((sum, v) => sum + v.quantity, 0);
    const minThreshold = p.variants[0]?.reorderLevel || store.settings?.defaultLowStockThreshold || 3;
    return totalQty <= minThreshold;
  }).length;

  const pendingTasksCount = tasks.filter((t) => t.status === 'pending').length;

  const handleOpenRecordPaymentForCustomer = (customerId: string) => {
    setPrefilledPaymentCustomerId(customerId);
    setIsRecordPaymentOpen(true);
  };

  const handleDraftReminderForCustomer = (customer: Customer) => {
    setDraftTargetCustomer(customer);
    setActiveTab('messages');
  };

  return (
    <AppLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      store={store}
      language={language}
      onSetLanguage={setLanguage}
      onResetDemo={resetDemo}
      onOpenRecordSale={() => setIsRecordSaleOpen(true)}
      lowStockCount={lowStockCount}
      pendingTasksCount={pendingTasksCount}
    >
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-70 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-200 text-xs sm:text-sm">
          {toastMessage.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          ) : toastMessage.type === 'warning' ? (
            <Info className="w-5 h-5 text-amber-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          )}
          <span className="font-medium">{toastMessage.message}</span>
        </div>
      )}

      {/* Main View Router */}
      {activeTab === 'ask_ai' && (
        <AskKarobarPilotView
          customers={customers}
          products={products}
          language={language}
          onActionConfirmed={(msg) => showToast(msg, 'success')}
          onOpenCustomerDetail={(cId) => {
            setSelectedCustomerId(cId);
            setActiveTab('customers');
          }}
        />
      )}

      {activeTab === 'dashboard' && (
        <DashboardView
          store={store}
          sales={sales}
          payments={payments}
          customers={customers}
          products={products}
          tasks={tasks}
          language={language}
          onNavigate={setActiveTab}
          onOpenRecordSale={() => setIsRecordSaleOpen(true)}
          onOpenRecordPayment={() => {
            setPrefilledPaymentCustomerId(undefined);
            setIsRecordPaymentOpen(true);
          }}
          onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
          onSelectCustomer={(cId) => {
            setSelectedCustomerId(cId);
            setActiveTab('customers');
          }}
        />
      )}

      {activeTab === 'sales' && (
        <SalesView
          store={store}
          sales={sales}
          customers={customers}
          language={language}
          onOpenRecordSale={() => setIsRecordSaleOpen(true)}
          onSelectCustomer={(cId) => {
            setSelectedCustomerId(cId);
            setActiveTab('customers');
          }}
          onToast={(msg) => showToast(msg, 'success')}
        />
      )}

      {activeTab === 'customers' && (
        <CustomersView
          store={store}
          customers={customers}
          sales={sales}
          payments={payments}
          language={language}
          onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
          onOpenRecordPaymentForCustomer={handleOpenRecordPaymentForCustomer}
          onDraftReminderForCustomer={handleDraftReminderForCustomer}
          selectedCustomerId={selectedCustomerId}
          onClearSelectedCustomer={() => setSelectedCustomerId(null)}
          onToast={(msg, type) => showToast(msg, type || 'success')}
        />
      )}

      {activeTab === 'inventory' && (
        <InventoryView
          store={store}
          products={products}
          movements={inventoryMovements}
          language={language}
          onOpenAddProduct={() => setIsAddProductOpen(true)}
          onToast={(msg, type) => showToast(msg, type || 'success')}
        />
      )}

      {activeTab === 'messages' && (
        <MessagesDraftView
          store={store}
          customers={customers}
          sales={sales}
          drafts={messageDrafts}
          language={language}
          onToast={(msg) => showToast(msg, 'success')}
          preselectedCustomer={draftTargetCustomer}
        />
      )}

      {activeTab === 'audit' && (
        <AuditTrailView auditEvents={auditEvents} language={language} />
      )}

      {activeTab === 'settings' && (
        <SettingsView
          store={store}
          language={language}
          onSetLanguage={setLanguage}
          onResetDemo={resetDemo}
          onToast={(msg, type) => showToast(msg, type || 'success')}
        />
      )}

      {/* Global Modals */}
      <RecordSaleModal
        isOpen={isRecordSaleOpen}
        onClose={() => setIsRecordSaleOpen(false)}
        customers={customers}
        products={products}
        language={language}
        onSuccess={(msg) => showToast(msg, 'success')}
      />

      <RecordPaymentModal
        isOpen={isRecordPaymentOpen}
        onClose={() => setIsRecordPaymentOpen(false)}
        customers={customers}
        language={language}
        onSuccess={(msg) => showToast(msg, 'success')}
        prefillCustomerId={prefilledPaymentCustomerId}
      />

      <AddCustomerModal
        isOpen={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
        language={language}
        onSuccess={(msg) => showToast(msg, 'success')}
      />

      <AddProductModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        language={language}
        onSuccess={(msg) => showToast(msg, 'success')}
      />
    </AppLayout>
  );
}

export default App;
