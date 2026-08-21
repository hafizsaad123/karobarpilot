import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  Copy,
  Sparkles,
  Check,
  Share2,
  RefreshCw,
  Clock,
  User,
  Sliders,
  DollarSign,
  Package,
} from 'lucide-react';
import { Customer, Sale, AppLanguage, MessageDraft, Store } from '../../types';
import { AIService } from '../../lib/ai/ai-service';
import { repository } from '../../lib/storage/repository';
import { analytics } from '../../lib/analytics/analytics-service';

interface Props {
  store: Store;
  customers: Customer[];
  sales: Sale[];
  drafts: MessageDraft[];
  language: AppLanguage;
  onToast: (msg: string) => void;
  preselectedCustomer?: Customer | null;
}

export const MessagesDraftView: React.FC<Props> = ({
  store,
  customers,
  sales,
  drafts,
  language,
  onToast,
  preselectedCustomer,
}) => {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    preselectedCustomer?.id || customers[0]?.id || ''
  );
  const [messageType, setMessageType] = useState<string>('payment_reminder');
  const [tone, setTone] = useState<string>('soft');
  const [targetLang, setTargetLang] = useState<string>('roman_urdu');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const currencySymbol = store.settings?.currencySymbol || store.currency || 'Rs.';

  const customer = customers.find((c) => c.id === selectedCustomerId) || customers[0];

  const [generatedDraft, setGeneratedDraft] = useState<string>(
    customer
      ? `Assalam-o-alaikum ${customer.name}, umeed hai aap khairiyat se hongi. ${store.name} se aapka baqaya ${currencySymbol} ${customer.balance.toLocaleString()} balance due hai. Jab bhi aasaani ho JazzCash, Easypaisa ya bank par bhej dijiye ga. JazakAllah! ✨`
      : `Assalam-o-alaikum! ${store.name} se aapka balance due hai. Bohat shukriya!`
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!customer) return;
    setIsGenerating(true);

    try {
      const draft = await AIService.generateDraft({
        customerName: customer.name,
        orderDetails: {
          balance: customer.balance,
          phone: customer.phone,
          storeName: store.name,
          currency: currencySymbol,
        },
        type: messageType,
        language: targetLang,
        tone: tone,
        customInstruction: customPrompt,
      });

      setGeneratedDraft(draft);
      analytics.track('message_draft_generated', { type: messageType, tone });
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedDraft);
    setCopied(true);
    onToast('Message copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const cleanPhone = customer?.phone?.replace(/\D/g, '') || '';
  const waUrl = `https://wa.me/${cleanPhone.startsWith('0') ? '92' + cleanPhone.substring(1) : cleanPhone}?text=${encodeURIComponent(generatedDraft)}`;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            WhatsApp AI Message Drafter
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Generate polite, culturally tailored customer reminders, order dispatches, and balance updates for {store.name}.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Options Form: 5 cols */}
        <div className="lg:col-span-5 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
            <Sliders className="w-4 h-4 text-[#1D6B87]" /> Message Parameters
          </div>

          {/* Customer Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Customer
            </label>
            {customers.length === 0 ? (
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-400">No customers found.</div>
            ) : (
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone}) — Due: {currencySymbol} {c.balance.toLocaleString()}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Message Scenario */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Scenario / Intent
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: 'payment_reminder', label: 'Payment Reminder' },
                { id: 'order_dispatch', label: 'Order Dispatch' },
                { id: 'payment_received', label: 'Payment Received' },
                { id: 'new_collection', label: 'New Collection Alert' },
              ].map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setMessageType(sc.id)}
                  className={`p-2.5 rounded-xl font-medium border text-left transition-all cursor-pointer ${
                    messageType === sc.id
                      ? 'bg-[#123B5D] text-white border-[#123B5D] font-bold shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tone Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Tone of Voice
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { id: 'soft', label: 'Soft / Naram' },
                { id: 'friendly', label: 'Friendly / Dosti' },
                { id: 'firm', label: 'Firm / Sakht' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTone(t.id)}
                  className={`p-2 rounded-xl font-medium border text-center transition-all cursor-pointer ${
                    tone === t.id
                      ? 'bg-[#2D9DAA] text-white border-[#2D9DAA] font-bold'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Language Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Output Language
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { id: 'roman_urdu', label: 'Roman Urdu' },
                { id: 'urdu', label: 'اردو' },
                { id: 'en', label: 'English' },
              ].map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setTargetLang(l.id)}
                  className={`p-2 rounded-xl font-medium border text-center transition-all cursor-pointer ${
                    targetLang === l.id
                      ? 'bg-[#1D6B87] text-white border-[#1D6B87] font-bold'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Additional instructions */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Additional Details / Instruction (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Include JazzCash account 0300-1234567"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-hidden focus:ring-2 focus:ring-[#1D6B87]"
            />
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating || !customer}
            className="w-full py-3 bg-[#123B5D] hover:bg-[#1D6B87] disabled:opacity-50 text-white rounded-xl font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {isGenerating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-[#2D9DAA]" />
            )}
            <span>{isGenerating ? 'Generating...' : 'Generate WhatsApp Draft'}</span>
          </button>
        </div>

        {/* Right Preview Box: 7 cols */}
        <div className="lg:col-span-7 bg-[#EFEAE2] p-5 sm:p-6 rounded-3xl border border-[#D1D7DB] shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#D1D7DB] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                  WA
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-xs sm:text-sm">{customer?.name || 'Customer'}</div>
                  <div className="text-[10px] text-slate-500">{customer?.phone || 'No phone'}</div>
                </div>
              </div>
              <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded-full">
                WhatsApp Preview
              </span>
            </div>

            {/* Editable WhatsApp Bubble */}
            <div className="bg-white p-4 rounded-2xl rounded-tl-xs shadow-xs border border-slate-200 text-xs sm:text-sm text-slate-800 space-y-3 relative">
              <textarea
                rows={6}
                value={generatedDraft}
                onChange={(e) => setGeneratedDraft(e.target.value)}
                className="w-full bg-transparent border-0 focus:ring-0 p-0 text-xs sm:text-sm resize-none text-slate-800 leading-relaxed font-sans outline-hidden"
              />
              <div className="text-[10px] text-slate-400 text-right">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Read
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-3 border-t border-[#D1D7DB] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-300 flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied!' : 'Copy Text'}</span>
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md cursor-pointer transition-transform active:scale-95"
            >
              <Share2 className="w-4 h-4" />
              <span>Open in WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
