import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Palette,
  Type,
  Sparkles,
  Brush,
  Sliders,
  Download,
  Columns2,
  Upload,
  RefreshCw,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Plus,
  Trash2,
  Copy,
  Layers,
  Eraser,
  Paintbrush,
  Check,
  Clipboard,
  Aperture,
} from 'lucide-react';
import {
  AspectPresetId,
  BrushSettings,
  CutoutResult,
  ExportFormat,
  StudioState,
  TextLayer,
} from '../types/studio';
import { useI18n } from '../i18n/LanguageContext';
import {
  createDefaultStudioState,
  exportStudioToBlob,
  formatBytes,
  getTargetDimensions,
  MESH_GRADIENTS,
  renderStudioComposition,
  STUDIO_FONTS,
} from '../utils/canvasCompositor';
import { saveProject } from '../utils/projectStorage';
import { WORKSPACE_TEXT } from '../i18n/workspace';
import { extractAlpha, restoreAlpha, appendMaskSnapshot } from '../utils/maskHistory';
import { BeforeAfterSlider } from './BeforeAfterSlider';

type InspectorTab = 'background' | 'text' | 'effects' | 'brush' | 'adjust' | 'export';

interface StudioEditorProps {
  cutout: CutoutResult;
  initialState?: StudioState;
  sourceFileName: string;
  onUploadNew: (files: FileList | File[]) => void;
  onReprocess: () => void;
}

const SOLID_SWATCHES = [
  '#FFFFFF',
  '#F3F4F6',
  '#F9F5EE',
  '#111827',
  '#0D9488',
  '#0284C7',
  '#E11D48',
  '#F59E0B',
  '#10B981',
  '#1E293B',
];

function cloneCanvas(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  c.getContext('2d')!.drawImage(src, 0, 0);
  return c;
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  onChange: (value: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  value,
  min,
  max,
  suffix = '',
  onChange,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-xs">
      <span className="font-semibold text-[#4B5563]">{label}</span>
      <span className="font-bold text-[#111827] tabular-nums">
        {value}
        {suffix}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      aria-label={label}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full studio-slider"
    />
  </div>
);

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ checked, onChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
      checked ? 'bg-[#0D9488]' : 'bg-[#D1D5DB]'
    }`}
  >
    <span
      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
        checked ? 'ltr:translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export const StudioEditor: React.FC<StudioEditorProps> = ({
  cutout,
  initialState,
  sourceFileName,
  onUploadNew,
  onReprocess,
}) => {
  const { t, lang } = useI18n();
  const w = WORKSPACE_TEXT[lang];
  const [feedback, setFeedback] = useState<{message: string; error: boolean} | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);
  const downloadingRef = useRef(false);
  const [activeTab, setActiveTab] = useState<InspectorTab>('background');
  const [state, setState] = useState<StudioState>(() => initialState ?? createDefaultStudioState());

  // Editable Alpha Mask & Undo/Redo History
  const workingMaskRef = useRef<HTMLCanvasElement | null>(null);
  const historyRef = useRef<Uint8ClampedArray[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [maskVersion, setMaskVersion] = useState(0);

  // Viewport Controls
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const subjectRectRef = useRef({ x: 0, y: 0, w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [compareMode, setCompareMode] = useState(false);
  const [compareUrls, setCompareUrls] = useState<{ before: string; after: string } | null>(null);

  // Interactive Magic Brush
  const [brush, setBrush] = useState<BrushSettings>({
    active: false,
    mode: 'erase',
    size: 38,
    hardness: 0.75,
  });
  const isPaintingRef = useRef(false);
  const lastBrushPtRef = useRef<{ x: number; y: number } | null>(null);

  // Direct Canvas Text Dragging
  const draggingTextIdRef = useRef<string | null>(null);

  // Adjust Sub-tab (Subject vs Background)
  const [adjustTarget, setAdjustTarget] = useState<'subject' | 'bg'>('subject');

  // Live Export Size Estimate & Copy feedback
  const [estimatedSize, setEstimatedSize] = useState<string>('—');
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const customBgInputRef = useRef<HTMLInputElement>(null);

  // Reset masks when a brand new cutout arrives
  useEffect(() => {
    setState(initialState ?? createDefaultStudioState());
    setFeedback(null);
    workingMaskRef.current = cloneCanvas(cutout.maskCanvas);
    const snap = workingMaskRef.current
      .getContext('2d', { willReadFrequently: true })!
      .getImageData(0, 0, cutout.width, cutout.height);
    historyRef.current = [extractAlpha(snap.data)];
    historyIndexRef.current = 0;
    setCanUndo(false);
    setCanRedo(false);
    setMaskVersion((v) => v + 1);
    setCompareMode(false);
    setZoom(1);
  }, [cutout, initialState]);

  const pushMaskHistory = useCallback(() => {
    const mask = workingMaskRef.current;
    if (!mask) return;
    const snap = mask
      .getContext('2d', { willReadFrequently: true })!
      .getImageData(0, 0, mask.width, mask.height);
    const nextStack = appendMaskSnapshot(historyRef.current, historyIndexRef.current, extractAlpha(snap.data));
    historyRef.current = nextStack;
    historyIndexRef.current = nextStack.length - 1;
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
  }, []);

  const handleUndo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    const snap = historyRef.current[historyIndexRef.current];
    const mask = workingMaskRef.current!;
    const ctx = mask.getContext('2d')!;
    const image = ctx.createImageData(mask.width, mask.height);
    restoreAlpha(snap, image.data);
    ctx.putImageData(image, 0, 0);
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
    setMaskVersion((v) => v + 1);
  }, []);

  const handleRedo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    const snap = historyRef.current[historyIndexRef.current];
    const mask = workingMaskRef.current!;
    const ctx = mask.getContext('2d')!;
    const image = ctx.createImageData(mask.width, mask.height);
    restoreAlpha(snap, image.data);
    ctx.putImageData(image, 0, 0);
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
    setMaskVersion((v) => v + 1);
  }, []);

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Y
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  // Render preview canvas whenever studio state or mask changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dims = getTargetDimensions(cutout.width, cutout.height, state.aspectPreset);
    const previewScale = Math.min(1, 1400 / Math.max(dims.width, dims.height));
    const { subjectRect } = renderStudioComposition(
      canvas,
      cutout.originalCanvas,
      workingMaskRef.current!,
      state,
      previewScale
    );
    subjectRectRef.current = subjectRect;
  }, [cutout, state, maskVersion]);

  // Sync Before / After comparison snapshots when Compare Mode is toggled on
  useEffect(() => {
    if (!compareMode) return;
    const beforeUrl = cutout.originalCanvas.toDataURL('image/jpeg', 0.9);
    const afterCanvas = document.createElement('canvas');
    const previewScale = Math.min(1, 1280 / Math.max(cutout.width, cutout.height));
    renderStudioComposition(
      afterCanvas,
      cutout.originalCanvas,
      workingMaskRef.current!,
      { ...state, aspectPreset: 'original' },
      previewScale
    );
    const afterUrl = afterCanvas.toDataURL('image/png');
    setCompareUrls({ before: beforeUrl, after: afterUrl });
  }, [compareMode, cutout, state, maskVersion]);

  // Calculate live file size estimate when Export tab is active
  useEffect(() => {
    if (activeTab !== 'export') return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const blob = await exportStudioToBlob(
          cutout.originalCanvas,
          workingMaskRef.current!,
          state
        );
        if (!cancelled) setEstimatedSize(formatBytes(blob.size));
      } catch {}
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeTab, state, cutout, maskVersion]);

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    return { cx, cy, normX: cx / canvas.width, normY: cy / canvas.height };
  };

  const paintMaskAt = (cx: number, cy: number) => {
    const sr = subjectRectRef.current;
    if (sr.w <= 0 || sr.h <= 0) return;

    const mx = ((cx - sr.x) / sr.w) * workingMaskRef.current!.width;
    const my = ((cy - sr.y) / sr.h) * workingMaskRef.current!.height;
    const radius = (brush.size / 2) * (workingMaskRef.current!.width / sr.w);

    const ctx = workingMaskRef.current!.getContext('2d')!;
    const drawDab = (x: number, y: number) => {
      ctx.save();
      ctx.globalCompositeOperation = brush.mode === 'erase' ? 'destination-out' : 'source-over';
      const innerR = Math.max(0, radius * brush.hardness);
      const grad = ctx.createRadialGradient(x, y, innerR, x, y, Math.max(1, radius));
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1, radius), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const prev = lastBrushPtRef.current;
    if (prev) {
      const dist = Math.hypot(mx - prev.x, my - prev.y);
      const step = Math.max(2, radius * 0.25);
      const steps = Math.max(1, Math.ceil(dist / step));
      for (let i = 1; i <= steps; i++) {
        const tVal = i / steps;
        drawDab(prev.x + (mx - prev.x) * tVal, prev.y + (my - prev.y) * tVal);
      }
    } else {
      drawDab(mx, my);
    }

    lastBrushPtRef.current = { x: mx, y: my };
    setMaskVersion((v) => v + 1);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { cx, cy, normX, normY } = getCanvasCoords(e);

    if (brush.active) {
      isPaintingRef.current = true;
      lastBrushPtRef.current = null;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      paintMaskAt(cx, cy);
      return;
    }

    let bestId: string | null = null;
    let bestDist = 0.14;
    for (const layer of state.textLayers) {
      const dist = Math.hypot(layer.x - normX, layer.y - normY);
      if (dist < bestDist) {
        bestDist = dist;
        bestId = layer.id;
      }
    }
    if (bestId) {
      draggingTextIdRef.current = bestId;
      setState((prev) => ({ ...prev, selectedTextId: bestId }));
      setActiveTab('text');
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isPaintingRef.current && brush.active) {
      const { cx, cy } = getCanvasCoords(e);
      paintMaskAt(cx, cy);
      return;
    }

    if (draggingTextIdRef.current) {
      const { normX, normY } = getCanvasCoords(e);
      const targetId = draggingTextIdRef.current;
      setState((prev) => ({
        ...prev,
        textLayers: prev.textLayers.map((l) =>
          l.id === targetId
            ? { ...l, x: Math.max(0.02, Math.min(0.98, normX)), y: Math.max(0.02, Math.min(0.98, normY)) }
            : l
        ),
      }));
    }
  };

  const handleCanvasPointerUp = () => {
    if (isPaintingRef.current) {
      isPaintingRef.current = false;
      lastBrushPtRef.current = null;
      pushMaskHistory();
    }
    draggingTextIdRef.current = null;
  };

  const addTextLayer = () => {
    const newLayer: TextLayer = {
      id: `txt_${Date.now()}`,
      text: t.studio.text.defaultText,
      x: 0.5,
      y: 0.28,
      fontSize: 130,
      fontFamily: t.dir === 'rtl' ? 'Cairo' : 'Anton',
      fontWeight: 800,
      color: '#111827',
      strokeColor: '#FFFFFF',
      strokeWidth: 0,
      shadowBlur: 10,
      shadowColor: 'rgba(17,24,39,0.22)',
      rotation: 0,
      opacity: 1,
      behindSubject: true,
    };
    setState((prev) => ({
      ...prev,
      textLayers: [...prev.textLayers, newLayer],
      selectedTextId: newLayer.id,
    }));
  };

  const selectedText = state.textLayers.find((l) => l.id === state.selectedTextId) || null;

  const updateSelectedText = (patch: Partial<TextLayer>) => {
    if (!state.selectedTextId) return;
    setState((prev) => ({
      ...prev,
      textLayers: prev.textLayers.map((l) =>
        l.id === prev.selectedTextId ? { ...l, ...patch } : l
      ),
    }));
  };

  useEffect(() => {
    const url = state.background.customImageUrl;
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [state.background.customImageUrl]);

  const handleCustomBgUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setState((prev) => ({
        ...prev,
        background: {
          ...prev.background,
          type: 'image',
          customImageUrl: url,
          customImageEl: img,
        },
      }));
    };
    img.onerror = () => { URL.revokeObjectURL(url); setFeedback({message: t.toasts.invalidFile, error: true}); };
    img.src = url;
  };

  const handleDownload = async () => {
    if (downloadingRef.current) return;
    downloadingRef.current = true;
    setFeedback(null);
    try {
    const blob = await exportStudioToBlob(cutout.originalCanvas, workingMaskRef.current!, state);
    const ext =
      state.exportFormat === 'image/png'
        ? 'png'
        : state.exportFormat === 'image/webp'
        ? 'webp'
        : 'jpg';
    const baseName = sourceFileName.replace(/\.[^.]+$/, '') || 'noorcut-design';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseName}-noorcut.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setFeedback({message: w.exportError, error: true}); }
    finally { downloadingRef.current = false; }
  };

  const handleCopyClipboard = async () => {
    try {
      const blob = await exportStudioToBlob(
        cutout.originalCanvas,
        workingMaskRef.current!,
        state,
        'image/png',
        1
      );
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { setFeedback({message: w.clipboardError, error: true}); }
  };

  const targetDims = getTargetDimensions(cutout.width, cutout.height, state.aspectPreset);
  const activeAdj = adjustTarget === 'subject' ? state.subjectAdjust : state.bgAdjust;

  const setActiveAdj = (patch: Partial<typeof activeAdj>) => {
    setState((prev) =>
      adjustTarget === 'subject'
        ? { ...prev, subjectAdjust: { ...prev.subjectAdjust, ...patch } }
        : { ...prev, bgAdjust: { ...prev.bgAdjust, ...patch } }
    );
  };

  const TABS: { id: InspectorTab; icon: React.ReactNode; label: string }[] = [
    { id: 'background', icon: <Palette className="w-4 h-4" />, label: t.studio.tabs.background },
    { id: 'text', icon: <Type className="w-4 h-4" />, label: t.studio.tabs.text },
    { id: 'effects', icon: <Sparkles className="w-4 h-4" />, label: t.studio.tabs.effects },
    { id: 'brush', icon: <Brush className="w-4 h-4" />, label: t.studio.tabs.brush },
    { id: 'adjust', icon: <Sliders className="w-4 h-4" />, label: t.studio.tabs.adjust },
    { id: 'export', icon: <Download className="w-4 h-4" />, label: t.studio.tabs.export },
  ];

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-5 pb-8" data-testid="studio-editor">
      {feedback && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'mb-3 text-sm text-red-700' : 'mb-3 text-sm text-teal-800'}>{feedback.message}</p>}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <button type="button" disabled={isSaving} onClick={async () => {
          if (savingRef.current || !workingMaskRef.current) return;
          savingRef.current = true; setIsSaving(true); setFeedback(null);
          try { await saveProject(sourceFileName, cutout, workingMaskRef.current, state); setFeedback({message: w.saved, error: false}); }
          catch { setFeedback({message: w.projectError, error: true}); }
          finally {savingRef.current = false; setIsSaving(false);}
        }} className="rounded-xl border border-teal-700 text-teal-800 px-4 py-2 text-xs font-bold disabled:opacity-50">{isSaving ? w.saving : w.save}</button>
        <p className="text-xs text-slate-500">{w.storageNote}</p>
        <p className="text-xs text-slate-500">{w.adaptive}</p>
      </div>
      {/* Floating Studio Top Action Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 bg-white rounded-2xl border border-[#E5E7EB] px-3.5 py-2.5 shadow-studio">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) onUploadNew(e.target.files);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#111827] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>{t.studio.toolbar.uploadNew}</span>
          </button>

          <button
            type="button"
            onClick={onReprocess}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#0D9488] text-[#374151] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>{t.studio.toolbar.reprocess}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCompareMode((v) => !v);
              setBrush((b) => ({ ...b, active: false }));
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap shrink-0 ${
              compareMode
                ? 'bg-[#0D9488] text-white border-[#0D9488]'
                : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#0D9488]'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>{t.studio.toolbar.compare}</span>
          </button>
        </div>

        {/* Center/Right Undo, Redo, Zoom & Quick Export */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={handleUndo}
            aria-label={t.studio.toolbar.undo}
            title={t.studio.toolbar.undo}
            className="p-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB] disabled:opacity-35 text-[#111827]"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={handleRedo}
            aria-label={t.studio.toolbar.redo}
            title={t.studio.toolbar.redo}
            className="p-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB] disabled:opacity-35 text-[#111827]"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <div className="hidden sm:flex items-center gap-1 mx-1 px-2 py-1 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB]">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.15).toFixed(2)))}
              className="p-1 hover:bg-white rounded-lg text-[#374151]"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-bold text-[#374151] w-10 text-center tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.15).toFixed(2)))}
              className="p-1 hover:bg-white rounded-lg text-[#374151]"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label={t.studio.toolbar.resetView}
              title={t.studio.toolbar.resetView}
              className="p-1 hover:bg-white rounded-lg text-[#374151]"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold shadow-xs transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.studio.tabs.export}</span>
          </button>
        </div>
      </div>

      {/* Main Studio Grid: Interactive Canvas + Frosted Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Studio Canvas Stage */}
        <div className="lg:col-span-8 rounded-3xl border border-[#E5E7EB] studio-dot-grid min-h-[460px] lg:min-h-[640px] flex flex-col items-center justify-center p-4 sm:p-8 relative overflow-hidden">
          {compareMode && compareUrls ? (
            <BeforeAfterSlider
              beforeUrl={compareUrls.before}
              afterUrl={compareUrls.after}
              aspectRatio={cutout.width / cutout.height}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center overflow-auto">
              <div
                className="relative inline-block rounded-2xl overflow-hidden shadow-floating border border-[#E5E7EB] checkerboard-bg transition-transform duration-150"
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
              >
                <canvas
                  ref={canvasRef}
                  data-testid="studio-canvas"
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerLeave={handleCanvasPointerUp}
                  className={`block max-w-full max-h-[62vh] w-auto h-auto touch-none ${
                    brush.active
                      ? 'cursor-crosshair'
                      : state.textLayers.length > 0
                      ? 'cursor-grab active:cursor-grabbing'
                      : 'cursor-default'
                  }`}
                />
              </div>
            </div>
          )}

          {/* Bottom Stage Metadata Line (Zero-Pill Unboxed Text) */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-[#4B5563] tabular-nums">
            <span>
              {targetDims.width} × {targetDims.height} px
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t.engines[cutout.engineUsed].name} ({(cutout.elapsedMs / 1000).toFixed(1)}s)
            </span>
            {brush.active && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#0D9488] font-bold">
                  {brush.mode === 'erase' ? t.studio.brush.erase : t.studio.brush.restore} ({brush.size}px)
                </span>
              </>
            )}
          </div>
        </div>

        {/* Frosted Alabaster Inspector Panel */}
        <aside className="lg:col-span-4 bg-white rounded-3xl border border-[#E5E7EB] shadow-studio overflow-hidden flex flex-col">
          {/* Inspector Tool Tabs */}
          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 border-b border-[#E5E7EB] bg-[#F9FAFB] p-1.5 gap-1">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === 'brush') {
                      setCompareMode(false);
                      setBrush((b) => ({ ...b, active: true }));
                    } else {
                      setBrush((b) => ({ ...b, active: false }));
                    }
                  }}
                  className={`flex flex-col items-center justify-center gap-1 py-2 px-1.5 rounded-xl text-[11px] font-bold transition-all ${
                    active
                      ? 'bg-white text-[#0D9488] shadow-xs border border-[#E5E7EB]'
                      : 'text-[#6B7280] hover:text-[#111827] hover:bg-white/60'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate max-w-full">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Body */}
          <div className="p-4 sm:p-5 space-y-5 max-h-[560px] overflow-y-auto">
            {/* TAB 1: BACKGROUND & DSLR BOKEH */}
            {activeTab === 'background' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['transparent', t.studio.background.transparent],
                      ['solid', t.studio.background.solid],
                      ['gradient', t.studio.background.gradient],
                      ['bokeh', t.studio.background.bokeh],
                      ['image', t.studio.background.customImage],
                    ] as const
                  ).map(([type, label]) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          background: { ...prev.background, type },
                        }))
                      }
                      className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition-all whitespace-nowrap truncate ${
                        state.background.type === type
                          ? 'bg-[#1E293B] text-white border-[#1E293B]'
                          : 'bg-[#F9FAFB] text-[#374151] border-[#E5E7EB] hover:border-[#0D9488]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Marketplace Quick Presets */}
                <div>
                  <label className="block text-[11px] font-bold text-[#6B7280] mb-2">
                    {t.studio.background.presets}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: t.studio.background.amazonWhite, color: '#FFFFFF' },
                      { label: t.studio.background.studioGray, color: '#E5E7EB' },
                      { label: t.studio.background.warmIvory, color: '#F6F2EB' },
                      { label: t.studio.background.obsidianDark, color: '#111827' },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            background: {
                              ...prev.background,
                              type: 'solid',
                              solidColor: preset.color,
                            },
                          }))
                        }
                        className="flex items-center gap-2 p-2 rounded-xl border border-[#E5E7EB] hover:border-[#0D9488] bg-white text-xs font-semibold text-[#111827]"
                      >
                        <span
                          className="w-5 h-5 rounded-md border border-[#D1D5DB] shrink-0"
                          style={{ backgroundColor: preset.color }}
                        />
                        <span className="truncate">{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Solid Color Swatches */}
                {state.background.type === 'solid' && (
                  <div>
                    <div className="flex flex-wrap gap-2 items-center">
                      {SOLID_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          aria-label={`Color ${hex}`}
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              background: { ...prev.background, solidColor: hex },
                            }))
                          }
                          className={`w-8 h-8 rounded-xl border-2 transition-transform hover:scale-105 ${
                            state.background.solidColor === hex
                              ? 'border-[#0D9488] scale-105'
                              : 'border-[#E5E7EB]'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <input
                        type="color"
                        aria-label="Custom solid background color"
                        value={state.background.solidColor}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            background: { ...prev.background, solidColor: e.target.value },
                          }))
                        }
                        className="w-8 h-8 rounded-xl cursor-pointer border border-[#E5E7EB] p-0.5 bg-white"
                      />
                    </div>
                  </div>
                )}

                {/* Mesh Gradients */}
                {state.background.type === 'gradient' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {MESH_GRADIENTS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            background: { ...prev.background, gradientId: g.id },
                          }))
                        }
                        className={`h-14 rounded-xl border-2 transition-all relative overflow-hidden ${
                          state.background.gradientId === g.id
                            ? 'border-[#0D9488] ring-2 ring-[#0D9488]/20'
                            : 'border-[#E5E7EB]'
                        }`}
                        style={{ background: g.css }}
                      >
                        <span className="absolute bottom-1.5 start-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/80 text-[#111827]">
                          {g.label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* DSLR Portrait Bokeh Blur */}
                {state.background.type === 'bokeh' && (
                  <div className="p-3.5 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-[#111827]">
                        <Aperture className="w-4 h-4 text-[#0D9488]" />
                        {t.studio.background.bokehIntensity}
                      </span>
                      <span className="text-xs font-extrabold text-[#0D9488] tabular-nums">
                        {state.background.bokehBlur}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={40}
                      aria-label={t.studio.background.bokehIntensity}
                      value={state.background.bokehBlur}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          background: { ...prev.background, bokehBlur: Number(e.target.value) },
                        }))
                      }
                      className="w-full studio-slider"
                    />
                    <p className="text-[11px] text-[#6B7280] leading-relaxed">
                      {t.studio.background.bokehHint}
                    </p>
                  </div>
                )}

                {/* Custom Background Image Upload */}
                {state.background.type === 'image' && (
                  <div>
                    <input
                      ref={customBgInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) handleCustomBgUpload(e.target.files[0]);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => customBgInputRef.current?.click()}
                      className="w-full py-4 px-4 rounded-2xl border-2 border-dashed border-[#D1D5DB] hover:border-[#0D9488] bg-[#F9FAFB] flex flex-col items-center justify-center gap-1.5 text-xs font-bold text-[#374151]"
                    >
                      <Upload className="w-5 h-5 text-[#0D9488]" />
                      <span>{t.studio.background.uploadBg}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: TEXT BEHIND SUBJECT */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={addTextLayer}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1E293B] hover:bg-[#111827] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.studio.text.addLayer}</span>
                </button>

                {state.textLayers.length === 0 ? (
                  <p className="text-xs text-[#6B7280] bg-[#F9FAFB] p-4 rounded-2xl border border-[#E5E7EB] leading-relaxed text-center">
                    {t.studio.text.emptyState}
                  </p>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      {state.textLayers.map((layer) => (
                        <button
                          key={layer.id}
                          type="button"
                          onClick={() => setState((p) => ({ ...p, selectedTextId: layer.id }))}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold ${
                            layer.id === state.selectedTextId
                              ? 'border-[#0D9488] bg-[#0D9488]/5 text-[#111827]'
                              : 'border-[#E5E7EB] bg-white text-[#4B5563]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Layers className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
                            <span className="truncate">{layer.text || '...'}</span>
                          </div>
                          <span className="text-[11px] text-[#0D9488] shrink-0">
                            {layer.behindSubject ? t.studio.text.behindSubject : t.studio.text.inFront}
                          </span>
                        </button>
                      ))}
                    </div>

                    {selectedText && (
                      <div className="space-y-3.5 pt-3 border-t border-[#E5E7EB]">
                        <p className="text-[11px] font-semibold text-[#0D9488]">
                          {t.studio.text.dragHint}
                        </p>

                        {/* 1-Click Behind vs In Front Toggle */}
                        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F3F4F6]">
                          <button
                            type="button"
                            onClick={() => updateSelectedText({ behindSubject: true })}
                            className={`py-2 rounded-lg text-xs font-bold transition-all ${
                              selectedText.behindSubject
                                ? 'bg-[#0D9488] text-white shadow-xs'
                                : 'text-[#4B5563]'
                            }`}
                          >
                            {t.studio.text.behindSubject}
                          </button>
                          <button
                            type="button"
                            onClick={() => updateSelectedText({ behindSubject: false })}
                            className={`py-2 rounded-lg text-xs font-bold transition-all ${
                              !selectedText.behindSubject
                                ? 'bg-[#1E293B] text-white shadow-xs'
                                : 'text-[#4B5563]'
                            }`}
                          >
                            {t.studio.text.inFront}
                          </button>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#6B7280] mb-1">
                            {t.studio.text.content}
                          </label>
                          <textarea
                            rows={2}
                            aria-label={t.studio.text.content}
                            value={selectedText.text}
                            onChange={(e) => updateSelectedText({ text: e.target.value })}
                            className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2 text-sm font-bold text-[#111827] focus:outline-none focus:border-[#0D9488]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#6B7280] mb-1">
                            {t.studio.text.font}
                          </label>
                          <select
                            aria-label={t.studio.text.font}
                            value={selectedText.fontFamily}
                            onChange={(e) => updateSelectedText({ fontFamily: e.target.value })}
                            className="w-full rounded-xl border border-[#E5E7EB] px-3 py-2 text-xs font-bold bg-white text-[#111827]"
                          >
                            {STUDIO_FONTS.map((f) => (
                              <option key={f.value} value={f.value}>
                                {f.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-[#6B7280] mb-1">
                              {t.studio.text.color}
                            </label>
                            <input
                              type="color"
                              aria-label={t.studio.text.color}
                              value={selectedText.color}
                              onChange={(e) => updateSelectedText({ color: e.target.value })}
                              className="w-full h-9 rounded-xl border border-[#E5E7EB] p-1 cursor-pointer bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-[#6B7280] mb-1">
                              {t.studio.text.outline}
                            </label>
                            <input
                              type="color"
                              aria-label={t.studio.text.outline}
                              value={selectedText.strokeColor}
                              onChange={(e) => updateSelectedText({ strokeColor: e.target.value })}
                              className="w-full h-9 rounded-xl border border-[#E5E7EB] p-1 cursor-pointer bg-white"
                            />
                          </div>
                        </div>

                        <SliderRow
                          label={t.studio.text.size}
                          value={selectedText.fontSize}
                          min={24}
                          max={360}
                          suffix="px"
                          onChange={(v) => updateSelectedText({ fontSize: v })}
                        />
                        <SliderRow
                          label={t.studio.text.outlineWidth}
                          value={selectedText.strokeWidth}
                          min={0}
                          max={20}
                          suffix="px"
                          onChange={(v) => updateSelectedText({ strokeWidth: v })}
                        />
                        <SliderRow
                          label={t.studio.text.shadow}
                          value={selectedText.shadowBlur}
                          min={0}
                          max={40}
                          suffix="px"
                          onChange={(v) => updateSelectedText({ shadowBlur: v })}
                        />
                        <SliderRow
                          label={t.studio.text.rotation}
                          value={selectedText.rotation}
                          min={-45}
                          max={45}
                          suffix="°"
                          onChange={(v) => updateSelectedText({ rotation: v })}
                        />

                        <div className="flex gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              const copy: TextLayer = {
                                ...selectedText,
                                id: `txt_${Date.now()}`,
                                y: Math.min(0.9, selectedText.y + 0.08),
                              };
                              setState((p) => ({
                                ...p,
                                textLayers: [...p.textLayers, copy],
                                selectedTextId: copy.id,
                              }));
                            }}
                            className="flex-1 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#374151] hover:bg-[#F3F4F6] flex items-center justify-center gap-1.5"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t.studio.text.duplicate}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setState((p) => ({
                                ...p,
                                textLayers: p.textLayers.filter((l) => l.id !== selectedText.id),
                                selectedTextId: null,
                              }))
                            }
                            className="flex-1 py-2 rounded-xl border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center justify-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t.studio.text.delete}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* TAB 3: YOUTUBE STICKER BORDER & REALISTIC STUDIO SHADOW */}
            {activeTab === 'effects' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-[#111827]">{t.studio.effects.stickerTitle}</h4>
                      <p className="text-[11px] text-[#6B7280]">{t.studio.effects.stickerDesc}</p>
                    </div>
                    <ToggleSwitch
                      ariaLabel={t.studio.effects.stickerTitle}
                      checked={state.outline.enabled}
                      onChange={(enabled) =>
                        setState((p) => ({ ...p, outline: { ...p.outline, enabled } }))
                      }
                    />
                  </div>
                  {state.outline.enabled && (
                    <div className="space-y-3 pt-2 border-t border-[#E5E7EB]">
                      <SliderRow
                        label={t.studio.effects.width}
                        value={state.outline.width}
                        min={2}
                        max={36}
                        suffix="px"
                        onChange={(width) =>
                          setState((p) => ({ ...p, outline: { ...p.outline, width } }))
                        }
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#6B7280]">
                          {t.studio.effects.color}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {['#FFFFFF', '#FACC15', '#0D9488', '#111827', '#EF4444'].map((c) => (
                            <button
                              key={c}
                              type="button"
                              aria-label={`Outline color ${c}`}
                              onClick={() =>
                                setState((p) => ({ ...p, outline: { ...p.outline, color: c } }))
                              }
                              className={`w-6 h-6 rounded-lg border ${
                                state.outline.color === c
                                  ? 'border-[#0D9488] ring-2 ring-[#0D9488]/30'
                                  : 'border-[#D1D5DB]'
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                          <input
                            type="color"
                            aria-label="Custom outline color"
                            value={state.outline.color}
                            onChange={(e) =>
                              setState((p) => ({
                                ...p,
                                outline: { ...p.outline, color: e.target.value },
                              }))
                            }
                            className="w-6 h-6 rounded-lg border border-[#D1D5DB] cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Realistic Drop Shadow Card */}
                <div className="p-3.5 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-[#111827]">{t.studio.effects.shadowTitle}</h4>
                      <p className="text-[11px] text-[#6B7280]">{t.studio.effects.shadowDesc}</p>
                    </div>
                    <ToggleSwitch
                      ariaLabel={t.studio.effects.shadowTitle}
                      checked={state.shadow.enabled}
                      onChange={(enabled) =>
                        setState((p) => ({ ...p, shadow: { ...p.shadow, enabled } }))
                      }
                    />
                  </div>
                  {state.shadow.enabled && (
                    <div className="space-y-3 pt-2 border-t border-[#E5E7EB]">
                      <SliderRow
                        label={t.studio.effects.offsetX}
                        value={state.shadow.offsetX}
                        min={-60}
                        max={60}
                        suffix="px"
                        onChange={(offsetX) =>
                          setState((p) => ({ ...p, shadow: { ...p.shadow, offsetX } }))
                        }
                      />
                      <SliderRow
                        label={t.studio.effects.offsetY}
                        value={state.shadow.offsetY}
                        min={-60}
                        max={60}
                        suffix="px"
                        onChange={(offsetY) =>
                          setState((p) => ({ ...p, shadow: { ...p.shadow, offsetY } }))
                        }
                      />
                      <SliderRow
                        label={t.studio.effects.softness}
                        value={state.shadow.blur}
                        min={0}
                        max={80}
                        suffix="px"
                        onChange={(blur) =>
                          setState((p) => ({ ...p, shadow: { ...p.shadow, blur } }))
                        }
                      />
                      <SliderRow
                        label={t.studio.effects.opacity}
                        value={Math.round(state.shadow.opacity * 100)}
                        min={5}
                        max={100}
                        suffix="%"
                        onChange={(pct) =>
                          setState((p) => ({ ...p, shadow: { ...p.shadow, opacity: pct / 100 } }))
                        }
                      />
                    </div>
                  )}
                </div>

                {/* Subject Transform Scale */}
                <div className="p-3.5 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#111827]">
                      {t.studio.effects.subjectPosition}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setState((p) => ({
                          ...p,
                          subjectScale: 1,
                          subjectOffsetX: 0,
                          subjectOffsetY: 0,
                        }))
                      }
                      className="text-[11px] font-bold text-[#0D9488] hover:underline"
                    >
                      {t.studio.effects.resetPosition}
                    </button>
                  </div>
                  <SliderRow
                    label={t.studio.effects.scale}
                    value={Math.round(state.subjectScale * 100)}
                    min={50}
                    max={145}
                    suffix="%"
                    onChange={(v) => setState((p) => ({ ...p, subjectScale: v / 100 }))}
                  />
                </div>
              </div>
            )}

            {/* TAB 4: INTERACTIVE MAGIC BRUSH */}
            {activeTab === 'brush' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-[#0D9488]/5 border border-[#0D9488]/25 space-y-2">
                  <h4 className="text-xs font-bold text-[#111827]">{t.studio.brush.title}</h4>
                  <p className="text-[11px] text-[#4B5563] leading-relaxed">{t.studio.brush.desc}</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBrush((b) => ({ ...b, active: true, mode: 'erase' }))}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      brush.active && brush.mode === 'erase'
                        ? 'bg-[#1E293B] text-white border-[#1E293B]'
                        : 'bg-white text-[#374151] border-[#E5E7EB]'
                    }`}
                  >
                    <Eraser className="w-4 h-4" />
                    <span>{t.studio.brush.erase}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrush((b) => ({ ...b, active: true, mode: 'restore' }))}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      brush.active && brush.mode === 'restore'
                        ? 'bg-[#0D9488] text-white border-[#0D9488]'
                        : 'bg-white text-[#374151] border-[#E5E7EB]'
                    }`}
                  >
                    <Paintbrush className="w-4 h-4" />
                    <span>{t.studio.brush.restore}</span>
                  </button>
                </div>

                <SliderRow
                  label={t.studio.brush.size}
                  value={brush.size}
                  min={8}
                  max={120}
                  suffix="px"
                  onChange={(size) => setBrush((b) => ({ ...b, size }))}
                />
                <SliderRow
                  label={t.studio.brush.softness}
                  value={Math.round(brush.hardness * 100)}
                  min={20}
                  max={100}
                  suffix="%"
                  onChange={(v) => setBrush((b) => ({ ...b, hardness: v / 100 }))}
                />

                <button
                  type="button"
                  onClick={() => {
                    workingMaskRef.current = cloneCanvas(cutout.maskCanvas);
                    pushMaskHistory();
                    setMaskVersion((v) => v + 1);
                  }}
                  className="w-full py-2.5 rounded-xl border border-[#E5E7EB] hover:border-[#1E293B] text-xs font-bold text-[#374151] transition-colors"
                >
                  {t.studio.brush.resetMask}
                </button>

                <p className="text-[11px] text-center text-[#6B7280]">{t.studio.brush.shortcutHint}</p>
              </div>
            )}

            {/* TAB 5: COLOR ADJUSTMENTS & SMART E-COMMERCE RESIZER */}
            {activeTab === 'adjust' && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F3F4F6]">
                    <button
                      type="button"
                      onClick={() => setAdjustTarget('subject')}
                      className={`py-1.5 rounded-lg text-xs font-bold ${
                        adjustTarget === 'subject'
                          ? 'bg-white text-[#111827] shadow-xs'
                          : 'text-[#6B7280]'
                      }`}
                    >
                      {t.studio.adjust.targetSubject}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustTarget('bg')}
                      className={`py-1.5 rounded-lg text-xs font-bold ${
                        adjustTarget === 'bg'
                          ? 'bg-white text-[#111827] shadow-xs'
                          : 'text-[#6B7280]'
                      }`}
                    >
                      {t.studio.adjust.targetBg}
                    </button>
                  </div>

                  <SliderRow
                    label={t.studio.adjust.brightness}
                    value={activeAdj.brightness}
                    min={50}
                    max={160}
                    suffix="%"
                    onChange={(brightness) => setActiveAdj({ brightness })}
                  />
                  <SliderRow
                    label={t.studio.adjust.contrast}
                    value={activeAdj.contrast}
                    min={50}
                    max={160}
                    suffix="%"
                    onChange={(contrast) => setActiveAdj({ contrast })}
                  />
                  <SliderRow
                    label={t.studio.adjust.saturation}
                    value={activeAdj.saturation}
                    min={0}
                    max={200}
                    suffix="%"
                    onChange={(saturation) => setActiveAdj({ saturation })}
                  />
                  <SliderRow
                    label={t.studio.adjust.warmth}
                    value={activeAdj.warmth}
                    min={-50}
                    max={50}
                    suffix=""
                    onChange={(warmth) => setActiveAdj({ warmth })}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setActiveAdj({ brightness: 100, contrast: 100, saturation: 100, warmth: 0 })
                    }
                    className="text-[11px] font-bold text-[#0D9488] hover:underline"
                  >
                    {t.studio.adjust.resetAdjust}
                  </button>
                </div>

                {/* 1-Click Smart Aspect Ratio Presets */}
                <div className="pt-4 border-t border-[#E5E7EB] space-y-2.5">
                  <h4 className="text-xs font-bold text-[#111827]">{t.studio.adjust.aspectTitle}</h4>
                  <div className="grid grid-cols-1 gap-1.5">
                    {(
                      [
                        ['original', t.studio.adjust.presets.original, `${cutout.width}×${cutout.height}`],
                        ['square', t.studio.adjust.presets.square, '1080×1080'],
                        ['youtube', t.studio.adjust.presets.youtube, '1920×1080'],
                        ['reels', t.studio.adjust.presets.reels, '1080×1920'],
                        ['passport', t.studio.adjust.presets.passport, '1050×1350'],
                      ] as [AspectPresetId, string, string][]
                    ).map(([id, label, dim]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setState((p) => ({ ...p, aspectPreset: id }))}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                          state.aspectPreset === id
                            ? 'bg-[#0D9488]/10 border-[#0D9488] text-[#0D9488]'
                            : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]'
                        }`}
                      >
                        <span>{label}</span>
                        <span className="text-[10px] font-semibold opacity-75 tabular-nums">{dim}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: SMART EXPORT & COMPRESSION */}
            {activeTab === 'export' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#6B7280] mb-2">
                    {t.studio.export.format}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['image/png', 'PNG'],
                        ['image/webp', 'WebP'],
                        ['image/jpeg', 'JPG'],
                      ] as [ExportFormat, string][]
                    ).map(([fmt, label]) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setState((p) => ({ ...p, exportFormat: fmt }))}
                        className={`py-2.5 rounded-xl text-xs font-extrabold border transition-all ${
                          state.exportFormat === fmt
                            ? 'bg-[#1E293B] text-white border-[#1E293B]'
                            : 'bg-white text-[#374151] border-[#E5E7EB]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {state.exportFormat !== 'image/png' && (
                  <SliderRow
                    label={t.studio.export.quality}
                    value={Math.round(state.exportQuality * 100)}
                    min={50}
                    max={100}
                    suffix="%"
                    onChange={(v) => setState((p) => ({ ...p, exportQuality: v / 100 }))}
                  />
                )}

                <div className="p-3.5 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#6B7280]">{t.studio.export.dimensions}</span>
                    <span className="font-bold text-[#111827] tabular-nums">
                      {targetDims.width} × {targetDims.height} px
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B7280]">{t.studio.export.estimatedSize}</span>
                    <span className="font-bold text-[#0D9488] tabular-nums">{estimatedSize}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full py-3 px-4 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-bold shadow-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.studio.export.downloadBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyClipboard}
                  className="w-full py-2.5 px-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#1E293B] text-[#111827] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#0D9488]" />
                      <span className="text-[#0D9488]">{t.studio.export.copied}</span>
                    </>
                  ) : (
                    <>
                      <Clipboard className="w-4 h-4" />
                      <span>{t.studio.export.copyClipboard}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};
