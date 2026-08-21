import React, { useState, useRef } from 'react';
import {
  Settings,
  Store,
  Shield,
  RotateCcw,
  Download,
  Upload,
  CheckCircle2,
  Save,
  Trash2,
  Sparkles,
  Building2,
  Phone,
  MapPin,
  Coins,
  Globe,
  Sliders,
  AlertTriangle,
} from 'lucide-react';
import { AppLanguage, Store as StoreType } from '../../types';
import { repository } from '../../lib/storage/repository';

interface Props {
  store: StoreType;
  language: AppLanguage;
  onSetLanguage: (lang: AppLanguage) => void;
  onResetDemo: () => void;
  onToast: (msg: string, type?: 'success' | 'warning' | 'error') => void;
}

const CURRENCIES = [
  { code: 'PKR', symbol: 'Rs.', label: 'PKR - Pakistani Rupee (Rs.)' },
  { code: 'USD', symbol: '$', label: 'USD - US Dollar ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR - Euro (€)' },
  { code: 'AED', symbol: 'AED', label: 'AED - UAE Dirham (AED)' },
  { code: 'SAR', symbol: 'SAR', label: 'SAR - Saudi Riyal (SAR)' },
  { code: 'GBP', symbol: '£', label: 'GBP - British Pound (£)' },
];

const CATEGORIES = [
  { value: 'clothing', label: 'Clothing & Boutique' },
  { value: 'cosmetics', label: 'Cosmetics & Beauty' },
  { value: 'jewelry', label: 'Jewelry & Accessories' },
  { value: 'electronics', label: 'Electronics & Gadgets' },
  { value: 'bakery', label: 'Bakery & Food' },
  { value: 'other', label: 'General Retail / Other' },
];

const TONES = [
  { value: 'friendly', label: 'Friendly & Welcoming (Dostana)' },
  { value: 'professional', label: 'Professional & Courteous' },
  { value: 'soft', label: 'Soft & Polite' },
  { value: 'short', label: 'Short & Direct' },
];

export const SettingsView: React.FC<Props> = ({
  store,
  language,
  onSetLanguage,
  onResetDemo,
  onToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [storeName, setStoreName] = useState(store.name);
  const [ownerName, setOwnerName] = useState(repository.getUser().name || 'Store Owner');
  const [ownerEmail, setOwnerEmail] = useState(repository.getUser().email || 'owner@karobarpilot.pk');
  const [location, setLocation] = useState(store.location || 'Karachi, Pakistan');
  const [category, setCategory] = useState(store.category || 'clothing');
  const [currencyCode, setCurrencyCode] = useState(store.currency || 'PKR');
  const [currencySymbol, setCurrencySymbol] = useState(store.settings.currencySymbol || 'Rs.');
  const [allowNegativeStock, setAllowNegativeStock] = useState(store.settings.allowNegativeStock);
  const [defaultThreshold, setDefaultThreshold] = useState(store.settings.defaultLowStockThreshold || 3);
  const [defaultTone, setDefaultTone] = useState<any>(store.settings.defaultTone || 'friendly');
  const [cleanSlateConfirm, setCleanSlateConfirm] = useState(false);

  const handleCurrencyChange = (code: string) => {
    setCurrencyCode(code);
    const found = CURRENCIES.find((c) => c.code === code);
    if (found) {
      setCurrencySymbol(found.symbol);
    }
  };

  const handleSaveStore = (e: React.FormEvent) => {
    e.preventDefault();
    repository.updateStoreProfile({
      name: storeName.trim(),
      location: location.trim(),
      category: category as any,
      currency: currencyCode,
      settings: {
        ...store.settings,
        allowNegativeStock,
        defaultLowStockThreshold: defaultThreshold,
        defaultTone,
        currencySymbol,
        preferredLanguage: language,
      },
    });

    // Update user display name
    const currentUser = repository.getUser();
    currentUser.name = ownerName.trim();
    currentUser.email = ownerEmail.trim();

    onToast('Store settings saved successfully!');
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(repository.getState(), null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${storeName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    onToast('Store backup JSON downloaded.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        const ok = repository.importBackup(parsed);
        if (ok) {
          onToast('Backup restored successfully! All data updated.', 'success');
          // Reload local states
          const currentStore = repository.getStore();
          setStoreName(currentStore.name);
          setLocation(currentStore.location || '');
          setCategory(currentStore.category || 'clothing');
          setCurrencyCode(currentStore.currency || 'PKR');
          setCurrencySymbol(currentStore.settings.currencySymbol || 'Rs.');
          setAllowNegativeStock(currentStore.settings.allowNegativeStock);
          setDefaultThreshold(currentStore.settings.defaultLowStockThreshold);
          setDefaultTone(currentStore.settings.defaultTone);
        } else {
          onToast('Invalid backup file format.', 'error');
        }
      } catch (err) {
        onToast('Failed to parse backup JSON.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleStartCleanSlate = () => {
    repository.resetToCleanState(storeName || 'My Boutique', ownerName || 'Store Owner');
    setCleanSlateConfirm(false);
    onToast('Created fresh new store workspace with clean ledger.', 'success');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-[#1D6B87]" /> Store & Business Configuration
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Fully dynamic local engine: configure boutique branding, currency symbols, inventory guardrails, and backup snapshots.
        </p>
      </div>

      <form onSubmit={handleSaveStore} className="space-y-6">
        {/* Store Profile Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
            <Building2 className="w-4 h-4 text-[#1D6B87]" /> Boutique & Owner Identity
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Boutique / Store Name
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g. Saima Fashion House"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold focus:bg-white focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Owner / Manager Full Name
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Saima Ahmed"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:bg-white focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Primary Business Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:bg-white focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Location / City
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Tariq Road, Karachi"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:bg-white focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Currency & Financial Localization Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
            <Coins className="w-4 h-4 text-amber-600" /> Currency & Regional Formatting
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Active Currency
              </label>
              <select
                value={currencyCode}
                onChange={(e) => handleCurrencyChange(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
              >
                {CURRENCIES.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Custom Currency Symbol Display
              </label>
              <input
                type="text"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                placeholder="e.g. Rs. or PKR or $"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-[#123B5D] focus:bg-white focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* Business Rules & Automation Tone */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
            <Shield className="w-4 h-4 text-emerald-600" /> Business Guardrails & WhatsApp AI Tone
          </div>

          <div className="space-y-4 text-xs sm:text-sm">
            <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
              <div className="pr-4">
                <div className="font-bold text-slate-900">Allow Negative Stock Transactions</div>
                <div className="text-xs text-slate-500">
                  When enabled, sales can be recorded even if recorded stock count is zero or unassigned.
                </div>
              </div>
              <input
                type="checkbox"
                checked={allowNegativeStock}
                onChange={(e) => setAllowNegativeStock(e.target.checked)}
                className="w-5 h-5 rounded-md text-[#1D6B87] focus:ring-[#1D6B87] cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Low Stock Warning Threshold (Units)
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={defaultThreshold}
                  onChange={(e) => setDefaultThreshold(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold focus:bg-white focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Default WhatsApp AI Tone
                </label>
                <select
                  value={defaultTone}
                  onChange={(e) => setDefaultTone(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:bg-white focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
                >
                  {TONES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Save button bar */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-3 bg-[#123B5D] hover:bg-[#1D6B87] text-white rounded-2xl font-bold text-sm shadow-md flex items-center gap-2 transition-all active:scale-98 cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save Configuration
          </button>
        </div>
      </form>

      {/* Backup, Import & Workspace Management Section */}
      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div>
          <h3 className="font-bold text-slate-900 text-sm">Data Persistence & Workspace Control</h3>
          <p className="text-xs text-slate-500">
            Export complete store backups, restore existing backups, or initialize fresh blank boutiques.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportData}
            className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#1D6B87]" /> Export Store JSON Backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Upload className="w-4 h-4 text-emerald-600" /> Restore JSON Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={onResetDemo}
            className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-slate-600" /> Load Full Demo Catalog
          </button>

          <button
            type="button"
            onClick={() => setCleanSlateConfirm(true)}
            className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold text-xs flex items-center gap-2 cursor-pointer ml-auto"
          >
            <Trash2 className="w-4 h-4" /> Start Blank Workspace
          </button>
        </div>

        {cleanSlateConfirm && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl space-y-3 mt-3">
            <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
              <AlertTriangle className="w-4 h-4" /> Are you sure you want to clear all data and start a blank store?
            </div>
            <p className="text-[11px] text-rose-700">
              This will remove sample orders, customers, and products so you can input your real boutique inventory from scratch.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleStartCleanSlate}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs cursor-pointer"
              >
                Yes, Start Clean Workspace
              </button>
              <button
                type="button"
                onClick={() => setCleanSlateConfirm(false)}
                className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-lg font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
