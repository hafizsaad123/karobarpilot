import { useState, useEffect, useCallback } from 'react';
import { repository, AppState } from '../lib/storage/repository';
import { translations } from '../lib/i18n/translations';
import { AppLanguage, AICommandResult } from '../types';

export function useStoreData() {
  const [state, setState] = useState<AppState>(repository.getState());
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);

  // Global AI Action Confirmation Modal State
  const [pendingConfirmation, setPendingConfirmation] = useState<AICommandResult | null>(null);
  const [isRecordSaleOpen, setIsRecordSaleOpen] = useState(false);
  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ message: string; type?: 'success' | 'warning' | 'error' } | null>(null);

  useEffect(() => {
    const unsubscribe = repository.subscribe(() => {
      setState({ ...repository.getState() });
    });
    return () => unsubscribe();
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'warning' | 'error' = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  }, []);

  const language = state.store.language || 'roman_urdu';
  const t = translations[language] || translations.roman_urdu;

  const setLanguage = (lang: AppLanguage) => {
    repository.setLanguage(lang);
    showToast(
      lang === 'urdu'
        ? 'زبان کامیابی سے تبدیل ہو گئی'
        : lang === 'roman_urdu'
        ? 'Zaban tabdeel ho gayi hai'
        : 'Language updated'
    );
  };

  const resetDemo = () => {
    repository.resetToDemo();
    showToast(
      language === 'urdu'
        ? 'ڈیمو ڈیٹا ری سیٹ ہو گیا ہے'
        : language === 'roman_urdu'
        ? 'Demo data reset ho gaya hai'
        : 'Demo data reset successfully'
    );
  };

  return {
    state,
    store: state.store,
    user: state.user,
    products: state.products,
    customers: state.customers,
    sales: state.sales,
    payments: state.payments,
    expenses: state.expenses,
    inventoryMovements: state.inventoryMovements,
    tasks: state.tasks,
    messageDrafts: state.messageDrafts,
    documents: state.documents,
    auditEvents: state.auditEvents,
    repository,
    activeTab,
    setActiveTab,
    selectedCustomerId,
    setSelectedCustomerId,
    selectedProductId,
    setSelectedProductId,
    selectedSaleId,
    setSelectedSaleId,
    pendingConfirmation,
    setPendingConfirmation,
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
    t,
  };
}
