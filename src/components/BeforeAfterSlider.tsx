import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { useI18n } from '../i18n/LanguageContext';

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  aspectRatio: number;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeUrl,
  afterUrl,
  aspectRatio,
}) => {
  const { t } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const draggingRef = useRef(false);

  const updatePos = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(2, Math.min(98, pct)));
  };

  return (
    <div
      ref={containerRef}
      dir="ltr"
      onPointerDown={(e) => {
        draggingRef.current = true;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        updatePos(e.clientX);
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) updatePos(e.clientX);
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      className="relative max-w-full max-h-[66vh] rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-studio select-none cursor-ew-resize checkerboard-bg touch-none"
      style={{ aspectRatio: String(aspectRatio), width: 'min(100%, 760px)' }}
    >
      {/* After Image (Full Result Layer) */}
      <img
        src={afterUrl}
        alt="After"
        referrerPolicy="no-referrer"
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
      />

      {/* Before Image (Clipped Curtain) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeUrl}
          alt="Before"
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full object-contain bg-[#F3F4F6]"
        />
      </div>

      {/* Labels */}
      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#111827]/75 text-white text-[11px] font-bold backdrop-blur-md pointer-events-none">
        {t.studio.toolbar.before}
      </span>
      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#0D9488]/90 text-white text-[11px] font-bold backdrop-blur-md pointer-events-none">
        {t.studio.toolbar.after}
      </span>

      {/* Divider Line & Handle */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.4)] pointer-events-none"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white border-2 border-[#0D9488] shadow-floating flex items-center justify-center text-[#0D9488]">
          <MoveHorizontal className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};
