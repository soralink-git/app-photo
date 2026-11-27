import React from 'react';
import {
  ShieldCheck,
  Sparkles,
  Maximize2,
  FolderArchive,
  Layers,
  Aperture,
  Brush,
  Crop,
  HelpCircle,
} from 'lucide-react';
import { useI18n } from '../i18n/LanguageContext';
import { WORKSPACE_TEXT } from '../i18n/workspace';
import { BrandLogo } from './BrandLogo';

export const LandingSections: React.FC<{ cloudMode?: boolean }> = ({ cloudMode = false }) => {
  const { t, lang } = useI18n();

  const TRUST_ITEMS = [
    { icon: <ShieldCheck className="w-4 h-4 text-[#0D9488]" />, text: cloudMode ? WORKSPACE_TEXT[lang].cloudActive : WORKSPACE_TEXT[lang].localActive },
    { icon: <Sparkles className="w-4 h-4 text-[#0D9488]" />, text: t.landing.trustBadges.free },
    { icon: <Maximize2 className="w-4 h-4 text-[#0D9488]" />, text: t.landing.trustBadges.hd },
    { icon: <FolderArchive className="w-4 h-4 text-[#0D9488]" />, text: t.landing.trustBadges.bulk },
  ];

  const FEATURE_ICONS = [
    <Layers className="w-5 h-5 text-[#0D9488]" />,
    <Aperture className="w-5 h-5 text-[#0D9488]" />,
    <Brush className="w-5 h-5 text-[#0D9488]" />,
    <Crop className="w-5 h-5 text-[#0D9488]" />,
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-14 py-8">
      {/* Privacy & Performance Trust Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {TRUST_ITEMS.map((item, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-[#E5E7EB] px-4 py-3.5 flex items-center gap-3 shadow-xs"
          >
            <div className="p-2 rounded-xl bg-[#0D9488]/10 shrink-0">{item.icon}</div>
            <span className="text-xs font-bold text-[#111827] leading-snug">{item.text}</span>
          </div>
        ))}
      </div>

      {/* How It Works (3 Steps) */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            {t.landing.howTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {t.landing.steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl border border-[#E5E7EB] p-6 shadow-studio space-y-2.5"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#1E293B] text-white text-xs font-extrabold tabular-nums">
                0{idx + 1}
              </span>
              <h3 className="text-base font-extrabold text-[#111827]">{step.title}</h3>
              <p className="text-xs text-[#6B7280] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Studio Creative Features Grid */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            {t.landing.featuresTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.landing.features.map((feat, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl border border-[#E5E7EB] p-6 shadow-studio space-y-3 hover:border-[#0D9488] transition-colors"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#0D9488]/10 flex items-center justify-center">
                {FEATURE_ICONS[idx % FEATURE_ICONS.length]}
              </div>
              <h3 className="text-sm font-extrabold text-[#111827]">{feat.title}</h3>
              <p className="text-xs text-[#6B7280] leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Multilingual SEO FAQ Section */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            {t.landing.faqTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {t.landing.faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-xs space-y-2"
            >
              <div className="flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                <h3 className="text-sm font-extrabold text-[#111827]">{faq.q}</h3>
              </div>
              <p className="text-xs text-[#6B7280] leading-relaxed ps-6">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Clean Minimalist Footer */}
      <footer className="pt-8 border-t border-[#E5E7EB] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7280]">
        <BrandLogo />
        <p className="text-center sm:text-end">{t.landing.footerRights}</p>
      </footer>
    </div>
  );
};
