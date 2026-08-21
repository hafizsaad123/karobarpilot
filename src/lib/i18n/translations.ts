import { AppLanguage } from '../../types';

export interface Translations {
  appName: string;
  tagline: string;
  secondaryTagline: string;
  demoModeBadge: string;
  resetDemoData: string;
  confirmActionTitle: string;
  confirmActionWarning: string;
  recordSaleCTA: string;
  askAiCTA: string;
  nav: {
    dashboard: string;
    askAi: string;
    sales: string;
    customers: string;
    inventory: string;
    tasks: string;
    documents: string;
    messages: string;
    reports: string;
    auditLog: string;
    settings: string;
    help: string;
  };
  dashboard: {
    greeting: string;
    subtitle: string;
    todaySales: string;
    amountReceived: string;
    customerBalances: string;
    lowStock: string;
    pendingOrders: string;
    estimatedProfit: string;
    quickActions: string;
    pendingAttention: string;
    recentActivity: string;
    salesTrends: string;
    topProducts: string;
    aiInsightTitle: string;
    estimateNote: string;
  };
  emptyStates: {
    noSales: string;
    noCustomers: string;
    noProducts: string;
    noTasks: string;
    noDocuments: string;
    noMessages: string;
  };
  actions: {
    confirm: string;
    edit: string;
    cancel: string;
    save: string;
    delete: string;
    copy: string;
    copied: string;
    filter: string;
    search: string;
    exportCsv: string;
    addCustomer: string;
    addProduct: string;
    recordPayment: string;
    adjustStock: string;
  };
  warnings: {
    lowStock: string;
    missingPrice: string;
    insufficientStock: string;
    balanceChange: string;
  };
}

export const translations: Record<AppLanguage, Translations> = {
  en: {
    appName: "KarobarPilot",
    tagline: "Manage your WhatsApp shop with AI.",
    secondaryTagline: "Send voice notes, invoices, or quick messages — manage sales, stock, credit (udhaar), and customer follow-ups in one place.",
    demoModeBadge: "Demo Store Mode",
    resetDemoData: "Reset Demo Store",
    confirmActionTitle: "Confirm Proposed Action",
    confirmActionWarning: "This action will update your inventory levels and customer balance records.",
    recordSaleCTA: "Record Sale",
    askAiCTA: "Ask KarobarPilot",
    nav: {
      dashboard: "Dashboard",
      askAi: "Ask KarobarPilot",
      sales: "Sales",
      customers: "Customers",
      inventory: "Products & Stock",
      tasks: "Pending Tasks",
      documents: "Documents",
      messages: "Message Drafts",
      reports: "Reports",
      auditLog: "Audit Log",
      settings: "Settings",
      help: "Help & Guide",
    },
    dashboard: {
      greeting: "Assalam-o-alaikum",
      subtitle: "Here is your business snapshot for today.",
      todaySales: "Today's Sales",
      amountReceived: "Amount Received",
      customerBalances: "Customer Balances (Udhaar)",
      lowStock: "Low-Stock Items",
      pendingOrders: "Pending Orders",
      estimatedProfit: "Estimated Gross Profit",
      quickActions: "Quick Actions",
      pendingAttention: "Requires Attention",
      recentActivity: "Recent Activity",
      salesTrends: "7-Day Revenue & Collection",
      topProducts: "Top Selling Items",
      aiInsightTitle: "KarobarPilot Insight",
      estimateNote: "All gross profit figures are estimates based on recorded unit costs.",
    },
    emptyStates: {
      noSales: "No sales recorded yet. Record your first sale in 30 seconds.",
      noCustomers: "Add customers to track repeat orders and credit balances.",
      noProducts: "Add your catalog products to maintain live inventory control.",
      noTasks: "Great! No pending tasks for today.",
      noDocuments: "Upload an invoice or ledger image to extract editable records.",
      noMessages: "Select a customer to generate a tailored WhatsApp draft.",
    },
    actions: {
      confirm: "Confirm & Record",
      edit: "Edit Details",
      cancel: "Cancel",
      save: "Save",
      delete: "Delete Record",
      copy: "Copy Message",
      copied: "Copied to Clipboard!",
      filter: "Filter",
      search: "Search...",
      exportCsv: "Export CSV",
      addCustomer: "Add Customer",
      addProduct: "Add Product",
      recordPayment: "Record Payment",
      adjustStock: "Adjust Stock",
    },
    warnings: {
      lowStock: "Stock is at or below reorder threshold.",
      missingPrice: "Sale price is missing. A sale cannot be recorded without price.",
      insufficientStock: "Requested quantity exceeds available stock.",
      balanceChange: "Customer credit balance will be modified.",
    },
  },

  roman_urdu: {
    appName: "KarobarPilot",
    tagline: "Apni WhatsApp shop ko AI se manage karein.",
    secondaryTagline: "Voice note, invoice ya simple message bhejein — sales, stock, udhaar aur customer follow-up ek jagah manage karein.",
    demoModeBadge: "Demo Store Mode",
    resetDemoData: "Demo Store Reset Karein",
    confirmActionTitle: "Action Confirm Karein",
    confirmActionWarning: "Is action se stock aur customer balance change hoga.",
    recordSaleCTA: "Sale Record Karein",
    askAiCTA: "KarobarPilot se Poochein",
    nav: {
      dashboard: "Dashboard",
      askAi: "KarobarPilot se Poochein",
      sales: "Sales & Orders",
      customers: "Customers & Udhaar",
      inventory: "Products aur Stock",
      tasks: "Pending Tasks",
      documents: "Invoices & Documents",
      messages: "Message Drafts",
      reports: "Reports & Munafa",
      auditLog: "Audit History",
      settings: "Settings",
      help: "Help & Rehnumai",
    },
    dashboard: {
      greeting: "Assalam-o-alaikum",
      subtitle: "Yeh aapke business ka aaj ka snapshot hai.",
      todaySales: "Aaj Ki Kul Sale",
      amountReceived: "Wasool Shuda Raqam",
      customerBalances: "Customer Baqaya (Udhaar)",
      lowStock: "Kam Stock Wale Items",
      pendingOrders: "Pending Orders",
      estimatedProfit: "Andazan Munafa (Gross)",
      quickActions: "Quick Actions",
      pendingAttention: "Zaroori Tawajjah",
      recentActivity: "Taza Tareen Activity",
      salesTrends: "Pichle 7 Din Ki Sale aur Wasooli",
      topProducts: "Zyada Bikne Wale Items",
      aiInsightTitle: "KarobarPilot AI Tajveez",
      estimateNote: "Munafa sirf andaza hai jo darj shuda khareed qeemat par mabni hai.",
    },
    emptyStates: {
      noSales: "Abhi koi sale record nahi hui. Pehli sale 30 seconds mein record karein.",
      noCustomers: "Customers add karein taake orders aur udhaar track kar sakein.",
      noProducts: "Apne products add karein aur stock ka mukammal control hasil karein.",
      noTasks: "Zabardast! Aaj koi pending task nahi hai.",
      noDocuments: "Invoice ya ledger upload karein aur editable records banayein.",
      noMessages: "Customer select karke reminder ya order confirmation ka draft banayein.",
    },
    actions: {
      confirm: "Confirm & Record Karein",
      edit: "Tabdeel Karein",
      cancel: "Cancel",
      save: "Save Karein",
      delete: "Khatam Karein",
      copy: "Message Copy Karein",
      copied: "Copy Ho Gaya!",
      filter: "Filter",
      search: "Talash karein...",
      exportCsv: "CSV Export Karein",
      addCustomer: "Naya Customer",
      addProduct: "Naya Product",
      recordPayment: "Payment Record",
      adjustStock: "Stock Tabdeel Karein",
    },
    warnings: {
      lowStock: "Stock reorder limit se kam ho chuka hai.",
      missingPrice: "Sale price missing hai. Price ke baghair sale record nahi ki ja sakti.",
      insufficientStock: "Required quantity available stock se zyada hai.",
      balanceChange: "Customer ka udhaar baqaya record update ho jayega.",
    },
  },

  urdu: {
    appName: "کاروبار پائلٹ",
    tagline: "اپنی واٹس ایپ شاپ کو اے آئی سے مینیج کریں۔",
    secondaryTagline: "وائس نوٹ، رسید یا سادہ پیغام بھیجیں — سیلز، اسٹاک، ادھار اور کسٹمر فالو اپ ایک جگہ مینیج کریں۔",
    demoModeBadge: "ڈیمو اسٹور موڈ",
    resetDemoData: "ڈیمو ری سیٹ کریں",
    confirmActionTitle: "عمل کی تصدیق کریں",
    confirmActionWarning: "اس عمل سے اسٹاک اور کسٹمر کے کھاتے میں تبدیلی واقع ہوگی۔",
    recordSaleCTA: "سیل درج کریں",
    askAiCTA: "کاروبار پائلٹ سے پوچھیں",
    nav: {
      dashboard: "ڈیش بورڈ",
      askAi: "کاروبار پائلٹ سے پوچھیں",
      sales: "سیلز اور آرڈرز",
      customers: "گاہک اور ادھار",
      inventory: "مصنوعات اور اسٹاک",
      tasks: "زیرِ التوا کام",
      documents: "رسیدیں اور دستاویزات",
      messages: "پیغامات کے مسودے",
      reports: "رپورٹس اور منافع",
      auditLog: "آڈٹ ہسٹری",
      settings: "ترتیبات",
      help: "رہنمائی اور مدد",
    },
    dashboard: {
      greeting: "السلام علیکم",
      subtitle: "یہ آپ کے کاروبار کا آج کا خلاصہ ہے۔",
      todaySales: "آج کی کل فروخت",
      amountReceived: "وصول شدہ رقم",
      customerBalances: "گاہکوں کا بقایا (ادھار)",
      lowStock: "کم اسٹاک والی اشیاء",
      pendingOrders: "زیرِ التوا آرڈرز",
      estimatedProfit: "تخمینہ شدہ منافع",
      quickActions: "فوری اقدامات",
      pendingAttention: "فوری توجہ طلب",
      recentActivity: "حالیہ سرگرمیاں",
      salesTrends: "گزشتہ 7 دن کی فروخت اور وصولی",
      topProducts: "سب سے زیادہ فروخت ہونے والی اشیاء",
      aiInsightTitle: "کاروبار پائلٹ تجزیہ",
      estimateNote: "منافع کا تخمینہ درج شدہ لاگت کی بنیاد پر ہے۔",
    },
    emptyStates: {
      noSales: "ابھی کوئی فروخت درج نہیں ہوئی۔ پہلی سیل صرف 30 سیکنڈ میں درج کریں۔",
      noCustomers: "آرڈرز اور ادھار ٹریک کرنے کے لیے گاہک شامل کریں۔",
      noProducts: "اسٹاک کنٹرول کے لیے اپنی مصنوعات شامل کریں۔",
      noTasks: "بہترین! آج کوئی زیرِ التوا کام نہیں ہے۔",
      noDocuments: "رسید یا کھاتہ اپ لوڈ کر کے ریکارڈ بنائیں۔",
      noMessages: "گاہک منتخب کر کے واٹس ایپ میسج تیار کریں۔",
    },
    actions: {
      confirm: "تصدیق اور اندراج کریں",
      edit: "ترمیم کریں",
      cancel: "منسوخ",
      save: "محفوظ کریں",
      delete: "حذف کریں",
      copy: "پیغام کاپی کریں",
      copied: "کاپی ہو گیا!",
      filter: "فلٹر",
      search: "تلاش کریں...",
      exportCsv: "ایکسپورٹ CSV",
      addCustomer: "نیا گاہک",
      addProduct: "نئی مصنوعہ",
      recordPayment: "ادائیگی کا اندراج",
      adjustStock: "اسٹاک درستگی",
    },
    warnings: {
      lowStock: "اسٹاک ری آرڈر کی حد سے کم ہو گیا ہے۔",
      missingPrice: "فروخت کی قیمت غائب ہے۔ قیمت کے بغیر سیل درج نہیں ہو سکتی۔",
      insufficientStock: "مطلوبہ مقدار دستیاب اسٹاک سے زیادہ ہے۔",
      balanceChange: "گاہک کا بقایا کھاتہ تبدیل ہو جائے گا۔",
    },
  },
};
