import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Layers,
  Image as ImageIcon,
  Globe,
  ChevronDown,
  Cpu,
  Cloud,
  Check,
} from 'lucide-react';
import { AIEngineId, AppMode, LanguageCode } from '../types/studio';
import { useI18n } from '../i18n/LanguageContext';
import { TRANSLATIONS } from '../i18n/translations';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  engine: AIEngineId;
  onEngineChange: (engine: AIEngineId) => void;
  batchCount: number;
}

const ENGINE_LIST: { id: AIEngineId; icon: React.ReactNode }[] = [
  { id: 'birefnet', icon: <Sparkles className="w-4 h-4 text-[#0D9488]" /> },
  { id: 'rmbg', icon: <Sparkles className="w-4 h-4 text-[#0D9488]" /> },
  { id: 'imgly', icon: <Cpu className="w-4 h-4 text-[#1E293B]" /> },
  { id: 'cloud', icon: <Cloud className="w-4 h-4 text-[#0284C7]" /> },
];

const LANG_LIST: LanguageCode[] = ['ar', 'en', 'pt', 'fr'];

export const Header: React.FC<HeaderProps> = ({
  mode,
  onModeChange,
  engine,
  onEngineChange,
  batchCount,
}) => {
  const { lang, setLang, t } = useI18n();
  const [engineOpen, setEngineOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const engineRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (engineRef.current && !engineRef.current.contains(e.target as Node)) setEngineOpen(false);
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const activeEngineInfo = t.engines[engine];

  return (
    <header className="sticky top-0 z-40 w-full frosted-panel border-b border-[#E5E7EB]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="shrink-0 focus:outline-none"
        >
          <BrandLogo />
        </a>

        {/* Zone 2: Studio Mode Switcher */}
        <nav aria-label="Workspace modes" className="hidden md:flex items-center bg-[#F3F4F6] p-1 rounded-xl border border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => onModeChange('single')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
              mode === 'single'
                ? 'bg-white text-[#111827] shadow-xs border border-[#E5E7EB]'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>{t.nav.singleMode}</span>
          </button>

          <button
            type="button"
            onClick={() => onModeChange('batch')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
              mode === 'batch'
                ? 'bg-white text-[#111827] shadow-xs border border-[#E5E7EB]'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>{t.nav.batchMode}</span>
            {batchCount > 0 && (
              <span className="text-[11px] font-extrabold text-[#0D9488] tabular-nums">
                ({batchCount})
              </span>
            )}
          </button>
        </nav>

        {/* Zone 3: Triple-Engine AI Selector & 4-Language Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Triple-Engine AI Dropdown */}
          <div ref={engineRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setEngineOpen((v) => !v);
                setLangOpen(false);
              }}
              aria-expanded={engineOpen}
              className="flex items-center gap-2 h-9 px-3 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#0D9488] transition-colors text-xs font-semibold text-[#111827] whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
              <span className="max-w-[130px] sm:max-w-[175px] truncate">{activeEngineInfo.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
            </button>

            {engineOpen && (
              <div className="absolute end-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-[#E5E7EB] shadow-floating p-2 z-50">
                <div className="px-3 py-1.5 text-[11px] font-bold text-[#6B7280]">
                  {t.nav.engineLabel}
                </div>
                <div className="space-y-1">
                  {ENGINE_LIST.map(({ id, icon }) => {
                    const info = t.engines[id];
                    const selected = engine === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          onEngineChange(id);
                          setEngineOpen(false);
                        }}
                        className={`w-full text-start p-2.5 rounded-xl border transition-all flex items-start gap-3 ${
                          selected
                            ? 'bg-[#0D9488]/5 border-[#0D9488]/40'
                            : 'bg-white border-transparent hover:bg-[#F9FAFB]'
                        }`}
                      >
                        <div className="mt-0.5 p-2 rounded-lg bg-[#F3F4F6] shrink-0">{icon}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-[#111827]">{info.name}</span>
                            <span aria-hidden="true" className="text-[#9CA3AF]">·</span>
                            <span className="text-[11px] font-semibold text-[#0D9488]">
                              {info.badge}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-[#6B7280]">
                            {info.desc}
                          </p>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[#0D9488] shrink-0 mt-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 4-Language Switcher */}
          <div ref={langRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setLangOpen((v) => !v);
                setEngineOpen(false);
              }}
              aria-label="Language selector"
              aria-expanded={langOpen}
              className="flex items-center gap-1.5 h-9 px-2.5 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#1E293B] transition-colors text-xs font-bold text-[#111827] whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-[#4B5563]" />
              <span>{t.shortCode}</span>
              <ChevronDown className="w-3 h-3 text-[#6B7280]" />
            </button>

            {langOpen && (
              <div className="absolute end-0 mt-2 w-44 rounded-xl bg-white border border-[#E5E7EB] shadow-floating p-1.5 z-50">
                {LANG_LIST.map((code) => {
                  const item = TRANSLATIONS[code];
                  const active = code === lang;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setLang(code);
                        setLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#0D9488]/10 text-[#0D9488]'
                          : 'text-[#374151] hover:bg-[#F3F4F6]'
                      }`}
                    >
                      <span>{item.langName}</span>
                      <span className="text-[10px] font-bold opacity-70">{item.shortCode}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Mode Bar */}
      <div className="md:hidden border-t border-[#E5E7EB] px-4 py-1.5 flex gap-2 bg-white/90">
        <button
          type="button"
          onClick={() => onModeChange('single')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
            mode === 'single'
              ? 'bg-[#1E293B] text-white'
              : 'bg-[#F3F4F6] text-[#4B5563]'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>{t.nav.singleMode}</span>
        </button>
        <button
          type="button"
          onClick={() => onModeChange('batch')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
            mode === 'batch'
              ? 'bg-[#1E293B] text-white'
              : 'bg-[#F3F4F6] text-[#4B5563]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{t.nav.batchMode}</span>
          {batchCount > 0 && (
            <span className="text-[11px] font-extrabold tabular-nums">({batchCount})</span>
          )}
        </button>
      </div>
    </header>
  );
};
