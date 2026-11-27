import React, { useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  Upload,
  Play,
  Trash2,
  Download,
  FolderArchive,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Edit3,
  Plus,
} from 'lucide-react';
import {
  AIEngineId,
  AspectPresetId,
  BackgroundType,
  BatchItem,
  CutoutResult,
  ExportFormat,
} from '../types/studio';
import { useI18n } from '../i18n/LanguageContext';
import {
  createDefaultStudioState,
  exportStudioToBlob,
  renderStudioComposition,
} from '../utils/canvasCompositor';
import { BatchControl } from '../utils/batchControl';
import { WORKSPACE_TEXT } from '../i18n/workspace';
import { storeCutout, restoreCutout } from '../utils/batchStorage';
import { removeBackgroundWithAI } from '../services/aiBgEngine';

interface BatchStudioProps {
  items: BatchItem[];
  setItems: React.Dispatch<React.SetStateAction<BatchItem[]>>;
  engine: AIEngineId;
  cloudAllowed: boolean;
  onAddFiles: (files: FileList | File[]) => void;
  onEditInStudio: (cutout: CutoutResult, name: string, file: File) => void;
  onNotify: (msg: string, type?: 'success' | 'warn') => void;
}

export const BatchStudio: React.FC<BatchStudioProps> = ({
  items,
  setItems,
  engine,
  cloudAllowed,
  onAddFiles,
  onEditInStudio,
  onNotify,
}) => {
  const { t, lang } = useI18n();
  const w = WORKSPACE_TEXT[lang];
  const controlRef = useRef<BatchControl | null>(null);
  const itemsRef = useRef(items); itemsRef.current = items;
  const optionsRef = useRef({engine, cloudAllowed}); optionsRef.current = {engine, cloudAllowed};
  const [isPaused, setIsPaused] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Global Batch Styling Settings
  const [bgType, setBgType] = useState<BackgroundType>('transparent');
  const [solidColor, setSolidColor] = useState('#FFFFFF');
  const [aspectPreset, setAspectPreset] = useState<AspectPresetId>('original');
  const [watermarkText, setWatermarkText] = useState('');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('image/png');

  const queueRunningRef = useRef(false);
  const [isProcessingQueue, setIsProcessingQueue] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  const buildGlobalStudioState = () => {
    const base = createDefaultStudioState();
    base.background.type = bgType;
    base.background.solidColor = solidColor;
    base.aspectPreset = aspectPreset;
    base.watermarkText = watermarkText;
    base.exportFormat = exportFormat;
    return base;
  };

  const generateThumbnailUrl = (cutout: CutoutResult): string => {
    const thumbCanvas = document.createElement('canvas');
    const st = buildGlobalStudioState();
    const scale = Math.min(1, 420 / Math.max(cutout.width, cutout.height));
    renderStudioComposition(
      thumbCanvas,
      cutout.originalCanvas,
      cutout.maskCanvas,
      st,
      scale
    );
    return thumbCanvas.toDataURL('image/png');
  };

  // Sequential queue processor to protect browser RAM across 50+ photos
  const startBatchQueue = async () => {
    if (queueRunningRef.current) return;
    queueRunningRef.current = true;
    const control = new BatchControl();
    controlRef.current = control;
    setIsPaused(false); setIsCancelling(false);
    setIsProcessingQueue(true);

    try {
      const snapshot = [...items];
      for (const item of snapshot) {
        if (!(await control.waitUntilReady())) break;
        if (item.status === 'done' || !itemsRef.current.some(current => current.id === item.id)) continue;

        setItems((prev) =>
          prev.map((x) =>
            x.id === item.id ? { ...x, status: 'processing', progress: 10, errorMessage: undefined } : x
          )
        );

        try {
          const options = optionsRef.current;
          const result = await removeBackgroundWithAI(item.file, options.engine, (ev) => {
            setItems((prev) =>
              prev.map((x) =>
                x.id === item.id ? { ...x, progress: ev.percent } : x
              )
            );
          }, {allowCloud: options.cloudAllowed});
          if (control.cancelled) break;

          const previewUrl = generateThumbnailUrl(result);
          const stored = await storeCutout(result);
          setItems((prev) =>
            prev.map((x) =>
              x.id === item.id
                ? {
                    ...x,
                    status: 'done',
                    progress: 100,
                    cutout: stored,
                    previewUrl,
                    engineUsed: result.engineUsed,
                  }
                : x
            )
          );
        } catch (err: any) {
          setItems((prev) =>
            prev.map((x) =>
              x.id === item.id
                ? {
                    ...x,
                    status: 'error',
                    errorMessage: err?.message || 'Failed',
                  }
                : x
            )
          );
        }
      }
    } finally {
      setItems(prev => prev.map(item => item.status === 'processing' ? {...item, status: 'queued', progress: 0} : item));
      if (control.cancelled) onNotify(w.cancelDone);
      controlRef.current = null;
      setIsPaused(false); setIsCancelling(false);
      queueRunningRef.current = false;
      setIsProcessingQueue(false);
    }
  };

  const handleDownloadSingle = async (item: BatchItem) => {
    if (!item.cutout) return;
    try {
    const result = await restoreCutout(item);
    const st = buildGlobalStudioState();
    const blob = await exportStudioToBlob(
      result.originalCanvas,
      result.maskCanvas,
      st,
      exportFormat,
      0.92
    );
    const ext =
      exportFormat === 'image/png' ? 'png' : exportFormat === 'image/webp' ? 'webp' : 'jpg';
    const baseName = item.name.replace(/\.[^.]+$/, '');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseName}-noorcut.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { onNotify(w.exportError, 'warn'); }
  };

  const handleDownloadAllZip = async () => {
    const doneItems = items.filter((i) => i.status === 'done' && i.cutout);
    if (!doneItems.length || isZipping) return;

    setIsZipping(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder('noorcut-batch') || zip;
      const st = buildGlobalStudioState();
      const ext =
        exportFormat === 'image/png' ? 'png' : exportFormat === 'image/webp' ? 'webp' : 'jpg';

      for (let i = 0; i < doneItems.length; i++) {
        const item = doneItems[i];
        const result = await restoreCutout(item);
        const blob = await exportStudioToBlob(
          result.originalCanvas,
          result.maskCanvas,
          st,
          exportFormat,
          0.92
        );
        const baseName = item.name.replace(/\.[^.]+$/, '');
        folder.file(`${String(i + 1).padStart(2, '0')}-${baseName}-noorcut.${ext}`, blob);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `noorcut-batch-${doneItems.length}-images.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      onNotify(t.toasts.zipReady);
    } catch { onNotify(w.exportError, 'warn'); } finally {
      setIsZipping(false);
    }
  };

  const doneCount = items.filter((i) => i.status === 'done').length;
  const queuedCount = items.filter((i) => i.status === 'queued' || i.status === 'error').length;

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-6 pb-10" data-testid="batch-studio">
      {/* Batch Header & Global Actions */}
      <div className="bg-white rounded-3xl border border-[#E5E7EB] p-5 sm:p-6 shadow-studio mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#111827]">{t.batch.title}</h2>
            <p className="text-xs text-[#6B7280] mt-1">{t.batch.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) onAddFiles(e.target.files);
                e.target.value = '';
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#111827] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 text-[#0D9488]" />
              <span>{t.batch.addMore}</span>
            </button>

            {queuedCount > 0 && (
              <button
                type="button"
                disabled={isProcessingQueue}
                onClick={startBatchQueue}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E293B] hover:bg-[#111827] disabled:opacity-60 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
              >
                {isProcessingQueue ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t.batch.processingQueue}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>{t.batch.startBatch}</span>
                  </>
                )}
              </button>
            )}

            {isProcessingQueue && <>
              <button type="button" disabled={isCancelling} onClick={() => {
                if (isPaused) {controlRef.current?.resume(); setIsPaused(false);}
                else {controlRef.current?.pause(); setIsPaused(true);}
              }} className="rounded-xl border px-3 py-2.5 text-xs font-bold disabled:opacity-50">{isPaused ? w.resume : w.pause}</button>
              <button type="button" disabled={isCancelling} onClick={() => {controlRef.current?.cancel(); setIsCancelling(true);}} className="rounded-xl border border-red-200 px-3 py-2.5 text-xs font-bold text-red-700 disabled:opacity-50">{w.cancel}</button>
            </>}
            {doneCount > 0 && (
              <button
                type="button"
                disabled={isZipping}
                onClick={handleDownloadAllZip}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold shadow-xs transition-colors whitespace-nowrap shrink-0"
              >
                {isZipping ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t.batch.zipping}</span>
                  </>
                ) : (
                  <>
                    <FolderArchive className="w-4 h-4" />
                    <span>
                      {t.batch.downloadZip} ({doneCount})
                    </span>
                  </>
                )}
              </button>
            )}

            {items.length > 0 && (
              <button
                type="button"
                disabled={isProcessingQueue}
                onClick={() => setItems([])}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#E5E7EB] hover:border-red-300 text-xs font-bold text-[#6B7280] hover:text-red-600 transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.batch.clearAll}</span>
              </button>
            )}
          </div>
        </div>

        {(isPaused || isCancelling) && <p role="status" className="mt-3 text-xs font-semibold text-amber-800">{isCancelling ? w.cancelling : w.paused}</p>}
        {/* Global Batch Styling Bar */}
        <div className="mt-5 pt-5 border-t border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Unified Background */}
          <div>
            <label className="block text-[11px] font-bold text-[#6B7280] mb-1.5">
              {t.batch.bgMode}
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBgType('transparent')}
                className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold border ${
                  bgType === 'transparent'
                    ? 'bg-[#1E293B] text-white border-[#1E293B]'
                    : 'bg-[#F9FAFB] text-[#374151] border-[#E5E7EB]'
                }`}
              >
                {t.studio.background.transparent}
              </button>
              <button
                type="button"
                onClick={() => setBgType('solid')}
                className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold border ${
                  bgType === 'solid'
                    ? 'bg-[#1E293B] text-white border-[#1E293B]'
                    : 'bg-[#F9FAFB] text-[#374151] border-[#E5E7EB]'
                }`}
              >
                {t.studio.background.solid}
              </button>
              {bgType === 'solid' && (
                <input
                  type="color"
                  aria-label="Global batch solid background color"
                  value={solidColor}
                  onChange={(e) => setSolidColor(e.target.value)}
                  className="w-9 h-9 rounded-xl border border-[#E5E7EB] p-0.5 cursor-pointer bg-white shrink-0"
                />
              )}
            </div>
          </div>

          {/* Unified Aspect Ratio */}
          <div>
            <label className="block text-[11px] font-bold text-[#6B7280] mb-1.5">
              {t.batch.aspectRatio}
            </label>
            <select
              aria-label={t.batch.aspectRatio}
              value={aspectPreset}
              onChange={(e) => setAspectPreset(e.target.value as AspectPresetId)}
              className="w-full h-9 rounded-xl border border-[#E5E7EB] px-3 text-xs font-bold bg-[#F9FAFB] text-[#111827]"
            >
              <option value="original">{t.studio.adjust.presets.original}</option>
              <option value="square">{t.studio.adjust.presets.square}</option>
              <option value="youtube">{t.studio.adjust.presets.youtube}</option>
              <option value="reels">{t.studio.adjust.presets.reels}</option>
              <option value="passport">{t.studio.adjust.presets.passport}</option>
            </select>
          </div>

          {/* Global Watermark */}
          <div>
            <label className="block text-[11px] font-bold text-[#6B7280] mb-1.5">
              {t.batch.watermark}
            </label>
            <input
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder={t.batch.watermarkPlaceholder}
              className="w-full h-9 rounded-xl border border-[#E5E7EB] px-3 text-xs font-semibold bg-[#F9FAFB] text-[#111827] focus:outline-none focus:border-[#0D9488]"
            />
          </div>

          {/* Export Format */}
          <div>
            <label className="block text-[11px] font-bold text-[#6B7280] mb-1.5">
              {t.batch.format}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['image/png', 'PNG'],
                  ['image/webp', 'WebP'],
                  ['image/jpeg', 'JPG'],
                ] as [ExportFormat, string][]
              ).map(([fmt, lbl]) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setExportFormat(fmt)}
                  className={`h-9 rounded-xl text-xs font-extrabold border ${
                    exportFormat === fmt
                      ? 'bg-[#0D9488] text-white border-[#0D9488]'
                      : 'bg-[#F9FAFB] text-[#374151] border-[#E5E7EB]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Empty Batch Dropzone */}
      {items.length === 0 ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length) onAddFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className="rounded-3xl border-2 border-dashed border-[#D1D5DB] hover:border-[#0D9488] bg-white p-12 text-center cursor-pointer transition-all shadow-studio"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#0D9488]/10 text-[#0D9488] flex items-center justify-center mx-auto mb-4">
            <Upload className="w-7 h-7" />
          </div>
          <h3 className="text-base font-extrabold text-[#111827]">{t.batch.emptyTitle}</h3>
          <p className="text-xs text-[#6B7280] mt-1 max-w-md mx-auto">{t.batch.emptyDesc}</p>
        </div>
      ) : (
        /* Batch Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden shadow-studio flex flex-col"
            >
              {/* Thumbnail Preview */}
              <div
                className="relative aspect-square checkerboard-bg flex items-center justify-center overflow-hidden"
                style={
                  bgType === 'solid' && item.status === 'done'
                    ? { backgroundImage: 'none', backgroundColor: solidColor }
                    : undefined
                }
              >
                <img
                  src={item.previewUrl || item.originalUrl}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />

                {/* Status Overlay */}
                <div className="absolute top-2.5 start-2.5">
                  {item.status === 'queued' && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#111827]/75 text-white text-[10px] font-bold backdrop-blur-md">
                      {t.batch.queued}
                    </span>
                  )}
                  {item.status === 'processing' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0D9488] text-white text-[10px] font-bold shadow-xs tabular-nums">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      {item.progress}%
                    </span>
                  )}
                  {item.status === 'done' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold shadow-xs">
                      <CheckCircle2 className="w-3 h-3" />
                      {t.batch.done}
                    </span>
                  )}
                  {item.status === 'error' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-600 text-white text-[10px] font-bold">
                      <AlertCircle className="w-3 h-3" />
                      {t.batch.error}
                    </span>
                  )}
                </div>

                {/* Remove Single Item Button */}
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                  className="absolute top-2.5 end-2.5 p-1.5 rounded-lg bg-white/85 hover:bg-white text-[#6B7280] hover:text-red-600 shadow-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Card Footer */}
              <div className="p-3 flex flex-col gap-2">
                <div className="text-xs font-bold text-[#111827] truncate" title={item.name}>
                  {item.name}
                </div>

                {item.status === 'error' && <p role="alert" className="text-xs text-red-700 break-words">{item.errorMessage}</p>}
                {item.status === 'done' && item.cutout && (
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const result = await restoreCutout(item);
                          onEditInStudio(result, item.name, item.file);
                        } catch (err) {
                          onNotify(err instanceof Error ? err.message : t.toasts.invalidFile, 'warn');
                        }
                      }}
                      className="py-1.5 px-2 rounded-xl border border-[#E5E7EB] hover:border-[#0D9488] text-[11px] font-bold text-[#374151] flex items-center justify-center gap-1"
                    >
                      <Edit3 className="w-3 h-3 text-[#0D9488]" />
                      <span className="truncate">{t.batch.editInStudio}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadSingle(item)}
                      className="py-1.5 px-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-[11px] font-bold text-white flex items-center justify-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      <span className="truncate">{t.batch.downloadOne}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
