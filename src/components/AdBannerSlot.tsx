import React, { useEffect, useRef } from 'react';
import { BRAND_CONFIG } from '../config';
import { useI18n } from '../i18n/LanguageContext';

interface AdBannerSlotProps {
  slotId: string;
  position: 'top' | 'bottom';
}

export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({ slotId, position }) => {
  const { t } = useI18n();
  const pushedRef = useRef(false);

  const clientId = BRAND_CONFIG.monetization.adSenseClientId;

  useEffect(() => {
    if (!BRAND_CONFIG.monetization.enabled || !clientId || pushedRef.current) return;
    try {
      ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {}
  }, [clientId]);

  if (!BRAND_CONFIG.monetization.enabled || !clientId) return null;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 my-3">
      <div className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 flex flex-col items-center justify-center">
        <span className="text-[10px] font-semibold text-[#9CA3AF] mb-1">
          {t.landing.adLabel} ({position === 'top' ? '728×90' : '970×90'})
        </span>
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', minHeight: '60px' }}
          data-ad-client={clientId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
};
