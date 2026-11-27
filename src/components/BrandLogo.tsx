import React from 'react';
import { BRAND_CONFIG } from '../config';
import { useI18n } from '../i18n/LanguageContext';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  const { lang } = useI18n();
  const brandName = BRAND_CONFIG.names[lang] || BRAND_CONFIG.names.en;

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Strict 2D Flat Minimalist Geometric Vector Mark */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="9" fill={BRAND_CONFIG.colors.primary} />
        <path
          d="M9.5 10.5H20.5L15.5 18H26.5L17.5 25.5H9.5V10.5Z"
          fill={BRAND_CONFIG.colors.accent}
        />
        <rect x="22" y="10.5" width="4.5" height="4.5" rx="2.25" fill="#FFFFFF" />
      </svg>

      {!compact && (
        <span className="text-[15px] font-extrabold tracking-tight text-[#111827] whitespace-nowrap shrink-0">
          {brandName}
        </span>
      )}
    </div>
  );
};
