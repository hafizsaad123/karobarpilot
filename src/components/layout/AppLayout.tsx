import React from 'react';
import {
  Sparkles,
  LayoutDashboard,
  Package,
  Users,
  Layers,
  MessageSquare,
  ShieldCheck,
  Settings,
  Plus,
  RotateCcw,
  Store,
  Menu,
  X,
  Compass,
  CheckCircle2,
} from 'lucide-react';
import { AppLanguage, Store as StoreType } from '../../types';
import { LanguageSelector } from '../common/LanguageSelector';

interface Props {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  store: StoreType;
  language: AppLanguage;
  onSetLanguage: (lang: AppLanguage) => void;
  onResetDemo: () => void;
  onOpenRecordSale: () => void;
  lowStockCount: number;
  pendingTasksCount: number;
}

export const AppLayout: React.FC<Props> = ({
  children,
  activeTab,
  onTabChange,
  store,
  language,
  onSetLanguage,
  onResetDemo,
  onOpenRecordSale,
  lowStockCount,
  pendingTasksCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navItems = [
    { id: 'ask_ai', label: 'Ask KarobarPilot', icon: Sparkles, highlight: true },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'sales', label: 'Sales & Orders', icon: Package },
    { id: 'customers', label: 'Customers & Khata', icon: Users, badge: pendingTasksCount },
    { id: 'inventory', label: 'Inventory Stock', icon: Layers, badge: lowStockCount },
    { id: 'messages', label: 'WhatsApp Drafter', icon: MessageSquare },
    { id: 'audit', label: 'Audit Trail', icon: ShieldCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const isRtl = language === 'urdu';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`min-h-screen bg-[#F4F7F9] text-slate-800 flex flex-col md:flex-row ${
        isRtl ? 'font-sans' : 'font-sans'
      }`}
    >
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-64 lg:w-72 bg-[#123B5D] text-white flex-col shrink-0 border-r border-[#1D6B87]/30 shadow-xl z-20">
        {/* Brand Header */}
        <div className="p-6 border-b border-[#1D6B87]/40 flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-[#2D9DAA] to-[#1D6B87] flex items-center justify-center shadow-md">
              <Compass className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-black text-lg tracking-wider text-white">KAROBAR<span className="text-[#2D9DAA]">PILOT</span></span>
              <div className="text-[10px] text-slate-300 font-medium tracking-tight">AI Operating Assistant</div>
            </div>
          </div>
          <p className="text-[11px] text-[#2D9DAA] mt-2 font-medium italic">
            “Apni WhatsApp shop ko AI se manage karein.”
          </p>
        </div>

        {/* Current Store Badge */}
        <div className="mx-4 my-3 p-3 bg-white/10 rounded-2xl border border-white/10 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#2D9DAA]/30 flex items-center justify-center text-[#2D9DAA]">
            <Store className="w-4 h-4" />
          </div>
          <div className="truncate">
            <div className="font-bold text-xs text-white truncate">{store.name}</div>
            <div className="text-[10px] text-slate-300">PKR • Karachi, PK</div>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? item.highlight
                      ? 'bg-linear-to-r from-[#2D9DAA] to-[#1D6B87] text-white shadow-md font-bold'
                      : 'bg-white/15 text-white font-bold'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-300'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-[#1D6B87]/40 space-y-3">
          <button
            type="button"
            onClick={onOpenRecordSale}
            className="w-full py-2.5 bg-[#F39C12] hover:bg-[#D68910] text-white rounded-xl font-bold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
          >
            <Plus className="w-4 h-4" /> + Record Sale
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="font-bold text-slate-900 text-sm hidden sm:block">
              {store.name}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-xl text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Engine Ready</span>
            </div>

            <LanguageSelector currentLanguage={language} onSelect={onSetLanguage} />

            <button
              type="button"
              onClick={onResetDemo}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors text-xs font-semibold flex items-center gap-1 cursor-pointer"
              title="Reset Demo Data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>

            <button
              type="button"
              onClick={onOpenRecordSale}
              className="hidden sm:flex px-3.5 py-1.5 bg-[#123B5D] hover:bg-[#1D6B87] text-white rounded-xl font-bold text-xs items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Sale
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Menu if open */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#123B5D] text-white p-4 space-y-2 border-b border-[#1D6B87]/40 shadow-lg">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold ${
                    activeTab === item.id ? 'bg-[#2D9DAA] text-white' : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-400 text-slate-900 font-bold">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}

        {/* Page Content Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto pb-20 md:pb-8">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-2 flex items-center justify-around z-30 shadow-lg">
          <button
            type="button"
            onClick={() => onTabChange('dashboard')}
            className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
              activeTab === 'dashboard' ? 'text-[#123B5D]' : 'text-slate-400'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('sales')}
            className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
              activeTab === 'sales' ? 'text-[#123B5D]' : 'text-slate-400'
            }`}
          >
            <Package className="w-5 h-5" />
            <span>Sales</span>
          </button>

          {/* Center Ask AI floating action */}
          <button
            type="button"
            onClick={() => onTabChange('ask_ai')}
            className="flex flex-col items-center -mt-5"
          >
            <div className="w-12 h-12 rounded-full bg-[#123B5D] text-white flex items-center justify-center shadow-lg border-2 border-white">
              <Sparkles className="w-6 h-6 text-[#2D9DAA]" />
            </div>
            <span className="text-[10px] font-bold text-[#123B5D] mt-0.5">Ask AI</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('customers')}
            className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
              activeTab === 'customers' ? 'text-[#123B5D]' : 'text-slate-400'
            }`}
          >
            <Users className="w-5 h-5" />
            <span>Khata</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('inventory')}
            className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
              activeTab === 'inventory' ? 'text-[#123B5D]' : 'text-slate-400'
            }`}
          >
            <Layers className="w-5 h-5" />
            <span>Stock</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
