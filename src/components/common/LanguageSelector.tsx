import React from 'react';
import { Globe } from 'lucide-react';
import { AppLanguage } from '../../types';

interface Props {
  currentLanguage: AppLanguage;
  onSelect: (lang: AppLanguage) => void;
}

export const LanguageSelector: React.FC<Props> = ({ currentLanguage, onSelect }) => {
  const options: { code: AppLanguage; label: string; native: string }[] = [
    { code: 'roman_urdu', label: 'Roman Urdu', native: 'Roman Urdu' },
    { code: 'urdu', label: 'Urdu', native: 'اردو' },
    { code: 'en', label: 'English', native: 'English' },
  ];

  return (
    <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200 text-xs">
      <Globe className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-0.5" />
      {options.map((opt) => (
        <button
          key={opt.code}
          type="button"
          onClick={() => onSelect(opt.code)}
          className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
            currentLanguage === opt.code
              ? 'bg-[#123B5D] text-white shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          {opt.native}
        </button>
      ))}
    </div>
  );
};
