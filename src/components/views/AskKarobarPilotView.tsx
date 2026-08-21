import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  FileText,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  MessageSquare,
  DollarSign,
  Package,
  Clock,
  User,
  Share2,
} from 'lucide-react';
import { AICommandResult, AppLanguage, Customer, Product } from '../../types';
import { AIService } from '../../lib/ai/ai-service';
import { ConfirmationCard } from '../common/ConfirmationCard';
import { analytics } from '../../lib/analytics/analytics-service';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isVoice?: boolean;
  voiceDuration?: string;
  documentName?: string;
  aiResult?: AICommandResult;
  status?: 'processing' | 'ready' | 'confirmed' | 'cancelled';
}

interface Props {
  customers: Customer[];
  products: Product[];
  language: AppLanguage;
  onActionConfirmed: (msg: string) => void;
  onOpenCustomerDetail?: (customerId: string) => void;
}

export const AskKarobarPilotView: React.FC<Props> = ({
  customers,
  products,
  language,
  onActionConfirmed,
  onOpenCustomerDetail,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome_msg',
      sender: 'assistant',
      text:
        language === 'urdu'
          ? 'السلام علیکم! میں آپ کا کاروباری اسسٹنٹ ہوں۔ آپ مجھے آواز میں وائس نوٹ بھیجیں، انوائس اپ لوڈ کریں یا رومن اردو میں پیغام لکھیں (مثلاً: "آج صائمہ کو بلیو لان سوٹ 5,500 کا دیا، آدھی رقم ملی")۔'
          : language === 'roman_urdu'
          ? 'Assalam-o-alaikum! Main aapka KarobarPilot assistant hoon. Aap mujhe voice note, bill ki photo ya aam Roman Urdu mein likh kar bata sakte hain. Main saari calculations aur records sambhal loon ga.'
          : 'Welcome to KarobarPilot! Tell me your sales, payments, customer updates or stock questions in English, Urdu, or Roman Urdu.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleSendCommand = async (textToSend?: string, isVoiceNote = false, voiceNoteDuration = '0:06') => {
    const query = (textToSend || inputPrompt).trim();
    if (!query || isLoading) return;

    const userMsgId = 'msg_user_' + Date.now();
    const assistantMsgId = 'msg_asst_' + Date.now();
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: 'user',
        text: query,
        timestamp: timeNow,
        isVoice: isVoiceNote,
        voiceDuration: isVoiceNote ? voiceNoteDuration : undefined,
      },
    ]);

    if (!textToSend) setInputPrompt('');
    setIsLoading(true);

    try {
      const result = await AIService.processCommand(query, { customers, products }, language);

      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          sender: 'assistant',
          text: result.user_facing_response,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          aiResult: result,
          status: 'ready',
        },
      ]);
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          sender: 'assistant',
          text:
            language === 'urdu'
              ? 'معذرت، کمانڈ پراسیس کرنے میں دشواری ہوئی۔ براہ کرم دوبارہ کوشش کریں۔'
              : 'Command samajhne mein masla hua, baraye meharbani dobara check karein.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmActionInMessage = (msgId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, status: 'confirmed' } : m))
    );
    onActionConfirmed(
      language === 'urdu'
        ? 'ایکشن کی تصدیق ہو گئی ہے اور ریکارڈ محفوظ کر لیا گیا ہے۔'
        : 'Action confirm ho gaya hai aur database mein record ho gaya hai.'
    );
  };

  const handleCancelActionInMessage = (msgId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, status: 'cancelled' } : m))
    );
  };

  // Simulate Voice Note capture
  const handleToggleVoice = () => {
    if (!isRecording) {
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
        handleSendCommand(
          'Bhai Saima baji ko 2 blue lawn suit 8 hazar mein bhej diye hain aur unhon ne aadhe paise Easypaisa kar diye hain.',
          true,
          '0:08'
        );
      }, 3500);
    } else {
      setIsRecording(false);
    }
  };

  // Simulate Document / Invoice Upload
  const handleUploadSampleInvoice = () => {
    const userMsgId = 'msg_doc_' + Date.now();
    const asstMsgId = 'msg_doc_asst_' + Date.now();
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: 'user',
        text: 'Wholesale Invoice Uploaded: AlKaram_Wholesale_Bill_August.pdf',
        timestamp: timeNow,
        documentName: 'AlKaram_Wholesale_Bill_August.pdf',
      },
    ]);

    setIsLoading(true);
    setTimeout(() => {
      const mockResult: AICommandResult = {
        request_id: 'req_doc_' + Date.now(),
        intent: 'extract_document',
        language_detected: 'roman_urdu',
        user_facing_response:
          'Supplier Invoice extract ho gaya hai: Al-Karam Textile Mills Wholesale se 10x Blue Lawn Suit (Cost: PKR 28,000) aur 15x Cotton 2-Piece (Cost: PKR 27,000). Total bill: PKR 55,000.',
        needs_clarification: false,
        requires_confirmation: true,
        confidence: { overall: 0.94, intent: 0.98 },
        entities: { total_amount: 55000 },
        proposed_action: {
          type: 'stock_intake_invoice',
          payload: { supplier: 'Al-Karam', total: 55000 },
        },
        warnings: ['Stock inventory mein 25 units add hone ki tajveez hai.'],
      };

      setMessages((prev) => [
        ...prev,
        {
          id: asstMsgId,
          sender: 'assistant',
          text: mockResult.user_facing_response,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          aiResult: mockResult,
          status: 'ready',
        },
      ]);
      setIsLoading(false);
    }, 1500);
  };

  // Preset Pakistani business commands to test all 8 required demo flows
  const presetCommands = [
    {
      label: '1. Sale + Half Paid (Core MVP)',
      query: 'Aaj Saima ko blue lawn suit 5,500 ka diya, payment aadhi mili.',
    },
    {
      label: '2. Check Udhaar Balance',
      query: 'Ayesha ka baqaya kitna hai?',
    },
    {
      label: '3. Low Stock Alert',
      query: 'Kon sa stock khatam hone wala hai?',
    },
    {
      label: '4. Add New Customer',
      query: 'Nadia ka phone number add karo 0300-1234567, address Gulshan Karachi',
    },
    {
      label: '5. Record Payment',
      query: 'Ali Raza se 2,000 Easypaisa par mil gaye',
    },
    {
      label: '6. Missing Price Clarification',
      query: 'Hira ko black suit becha',
    },
  ];

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto space-y-4">
      {/* Header Banner */}
      <div className="bg-linear-to-r from-[#123B5D] to-[#1D6B87] text-white p-5 rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-[#2D9DAA]" />
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">Ask KarobarPilot</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-200">
            {language === 'urdu'
              ? 'وائس نوٹ، بل کی تصویر یا عام اردو میں سیل، ادھار اور اسٹاک کمانڈ دیں'
              : 'Voice note, invoice image ya text se sale, udhaar aur stock manage karein'}
          </p>
        </div>

        {/* Quick Action Test Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleUploadSampleInvoice}
            className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border border-white/20 cursor-pointer"
            title="Simulate WhatsApp Invoice extraction"
          >
            <FileText className="w-4 h-4 text-[#2D9DAA]" />
            <span>Sample Invoice</span>
          </button>

          <button
            type="button"
            onClick={handleToggleVoice}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              isRecording
                ? 'bg-rose-500 text-white animate-pulse'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
            title="Simulate Urdu Voice Note"
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{isRecording ? `Recording (${recordingSeconds}s)...` : 'Voice Note'}</span>
          </button>
        </div>
      </div>

      {/* Preset Test Command Chips */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
        <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-[#1D6B87]" />
          <span>Pakistani Business Scenarios (Click to test AI flow):</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {presetCommands.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendCommand(preset.query)}
              className="text-xs bg-slate-50 hover:bg-[#EAF6F7] hover:border-[#1D6B87]/50 text-slate-700 hover:text-[#123B5D] px-3 py-1.5 rounded-xl border border-slate-200 transition-all font-medium flex items-center gap-1 cursor-pointer"
            >
              <span>{preset.label}</span>
              <ArrowRight className="w-3 h-3 text-slate-400" />
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Log Area */}
      <div className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-6 overflow-y-auto space-y-4 min-h-[420px] max-h-[540px]">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5`}
            >
              {/* Message Bubble */}
              <div
                className={`max-w-2xl p-4 rounded-2xl shadow-xs text-xs sm:text-sm ${
                  isUser
                    ? 'bg-[#123B5D] text-white rounded-br-xs'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                }`}
              >
                {/* Voice Note Pill */}
                {msg.isVoice && (
                  <div className="flex items-center gap-2 mb-2 p-2 bg-black/20 rounded-lg text-xs font-mono text-emerald-300">
                    <Mic className="w-3.5 h-3.5 animate-pulse" />
                    <span>WhatsApp Voice Note ({msg.voiceDuration})</span>
                    <div className="flex items-center gap-0.5 ml-auto">
                      <span className="w-1 h-3 bg-emerald-400 rounded-full animate-bounce"></span>
                      <span className="w-1 h-5 bg-emerald-400 rounded-full animate-bounce delay-75"></span>
                      <span className="w-1 h-2 bg-emerald-400 rounded-full animate-bounce delay-150"></span>
                    </div>
                  </div>
                )}

                {/* Document Attached Pill */}
                {msg.documentName && (
                  <div className="flex items-center gap-2 mb-2 p-2 bg-black/20 rounded-lg text-xs text-slate-200">
                    <FileText className="w-4 h-4 text-[#2D9DAA]" />
                    <span>{msg.documentName}</span>
                  </div>
                )}

                <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>

                {/* Clarification Options if AI asked */}
                {msg.aiResult?.needs_clarification && msg.aiResult?.clarification_options && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                    <span className="text-[11px] font-bold text-amber-800">
                      Quick Clarification Options:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {msg.aiResult.clarification_options.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => handleSendCommand(`Price is ${opt}`)}
                          className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Timestamp */}
              <div className="text-[10px] text-slate-400 px-1">{msg.timestamp}</div>

              {/* Strict AI Confirmation Card (Only when action requires explicit confirmation & is not yet confirmed) */}
              {msg.aiResult?.requires_confirmation && msg.aiResult.proposed_action && msg.status === 'ready' && (
                <div className="w-full max-w-2xl mt-2">
                  <ConfirmationCard
                    action={msg.aiResult}
                    onConfirm={() => handleConfirmActionInMessage(msg.id)}
                    onCancel={() => handleCancelActionInMessage(msg.id)}
                    language={language}
                    products={products}
                    customers={customers}
                  />
                </div>
              )}

              {/* Confirmed State Notice */}
              {msg.status === 'confirmed' && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs flex items-center gap-2 mt-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-semibold">
                    {language === 'urdu'
                      ? 'ریکارڈ کامیابی سے تصدیق اور محفوظ ہو چکا ہے۔'
                      : 'Confirmed & permanently logged to business ledger.'}
                  </span>
                </div>
              )}

              {/* Cancelled State Notice */}
              {msg.status === 'cancelled' && (
                <div className="p-2 bg-slate-200 text-slate-600 rounded-xl text-xs flex items-center gap-1.5 mt-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Proposal cancelled. No database changes were made.</span>
                </div>
              )}
            </div>
          );
        })}

        {/* Typing / Loading Spinner */}
        {isLoading && (
          <div className="flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-2xl w-fit text-slate-600 text-xs shadow-xs">
            <RefreshCw className="w-4 h-4 animate-spin text-[#1D6B87]" />
            <span>
              {language === 'urdu'
                ? 'کاروبار پائلٹ تجزیہ کر رہا ہے...'
                : 'KarobarPilot interpreting Urdu command & business rules...'}
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box Bar */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendCommand();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder={
              language === 'urdu'
                ? 'یہاں لکھیں: "صائمہ کو بلیو لان سوٹ 5500 کا دیا، ادھار 2750"...'
                : language === 'roman_urdu'
                ? 'Roman Urdu mein likhein: "Aaj Saima ko suit 5500 ka diya, 2750 mila"...'
                : 'Type sale, payment, or question in Roman Urdu, Urdu, or English...'
            }
            className="flex-1 p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#1D6B87] font-medium"
            disabled={isLoading}
          />

          <button
            type="button"
            onClick={handleToggleVoice}
            className={`p-3 rounded-xl transition-all cursor-pointer ${
              isRecording
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
            title="Voice Note"
          >
            <Mic className="w-5 h-5" />
          </button>

          <button
            type="submit"
            disabled={!inputPrompt.trim() || isLoading}
            className={`p-3 rounded-xl transition-all font-bold text-white flex items-center justify-center cursor-pointer ${
              !inputPrompt.trim() || isLoading
                ? 'bg-slate-300 cursor-not-allowed'
                : 'bg-[#123B5D] hover:bg-[#1D6B87] shadow-md active:scale-95'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
