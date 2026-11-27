import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Upload,
  Sparkles,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { CloudConsent } from './components/CloudConsent';
import { WORKSPACE_TEXT } from './i18n/workspace';
import { loadProject } from './utils/projectStorage';
import { StudioState } from './types/studio';
import { BRAND_CONFIG } from './config';
import {
  AIEngineId,
  AppMode,
  BatchItem,
  CutoutResult,
  EngineProgressEvent,
} from './types/studio';
import { LanguageProvider, useI18n } from './i18n/LanguageContext';
import { Header } from './components/Header';
import { StudioEditor } from './components/StudioEditor';
import { BatchStudio } from './components/BatchStudio';
import { LandingSections } from './components/LandingSections';
import { AdBannerSlot } from './components/AdBannerSlot';
import {
  isLocalModelCachedInSession,
  removeBackgroundWithAI,
} from './services/aiBgEngine';
import {
  generateInstantSampleCutout,
  generateStudioSampleBlob,
} from './utils/canvasCompositor';

const MainWorkspace: React.FC = () => {
  const { t, lang } = useI18n();
  const w = WORKSPACE_TEXT[lang];
  const [cloudAllowed, setCloudAllowed] = useState(false);
  const [showCloudConsent, setShowCloudConsent] = useState(false);
  const [restoredState, setRestoredState] = useState<StudioState | undefined>();
  const [isLoadingProject, setIsLoadingProject] = useState(false);
  const processingRef = useRef(false);

  const [mode, setMode] = useState<AppMode>('single');
  const [engine, setEngine] = useState<AIEngineId>(BRAND_CONFIG.defaultEngine);

  // Single Studio Active File & Cutout State
  const [currentBlob, setCurrentBlob] = useState<Blob | null>(null);
  const [currentFileName, setCurrentFileName] = useState<string>('studio-photo.jpg');
  const [cutout, setCutout] = useState<CutoutResult | null>(null);

  // Real-Time AI Progress Overlay
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressEvent, setProgressEvent] = useState<EngineProgressEvent | null>(null);
  const [isFirstRun, setIsFirstRun] = useState(true);

  // Bulk Batch Queue
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);

  // Drag hover & Toast notification
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'warn' } | null>(null);

  const batchUrlsRef = useRef(new Set<string>());
  useEffect(() => {
    const current = new Set(batchItems.map(item => item.originalUrl));
    for (const url of batchUrlsRef.current) {
      if (!current.has(url)) URL.revokeObjectURL(url);
    }
    batchUrlsRef.current = current;
  }, [batchItems]);
  useEffect(() => () => {
    for (const url of batchUrlsRef.current) URL.revokeObjectURL(url);
  }, []);

  const heroInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((text: string, type: 'success' | 'warn' = 'success') => {
    setToast({ text, type });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4200);
  }, []);

  const processSingleImage = useCallback(
    async (blob: Blob, fileName: string, chosenEngine: AIEngineId) => {
      if (processingRef.current) return;
      processingRef.current = true;
      setRestoredState(undefined);
      setCurrentBlob(blob);
      setCurrentFileName(fileName);
      setIsFirstRun(!isLocalModelCachedInSession(chosenEngine));
      setIsProcessing(true);
      setProgressEvent({ stage: 'loading-runtime', percent: 5 });

      try {
        const result = await removeBackgroundWithAI(blob, chosenEngine, (ev) => {
          setProgressEvent(ev);
        }, { allowCloud: cloudAllowed });
        setCutout(result);
        if (result.fallbackFrom) {
          showToast(t.toasts.fallbackUsed, 'warn');
        } else {
          showToast(t.toasts.cutoutDone, 'success');
        }
      } catch (err: any) {
        showToast(err?.message || t.toasts.invalidFile, 'warn');
      } finally {
        processingRef.current = false;
        setIsProcessing(false);
        setProgressEvent(null);
      }
    },
    [showToast, t.toasts, cloudAllowed]
  );

  const enqueueBatchFiles = useCallback((files: File[]) => {
    const availableSlots = Math.max(0, BRAND_CONFIG.maxBatchFiles - batchItems.length);
    const newItems: BatchItem[] = files
      .slice(0, availableSlots)
      .map((file, idx) => ({
        id: crypto.randomUUID(),
        file,
        name: file.name,
        originalUrl: URL.createObjectURL(file),
        status: 'queued',
        progress: 0,
      }));
    setBatchItems((prev) => [...prev, ...newItems].slice(0, BRAND_CONFIG.maxBatchFiles));
  }, [batchItems.length]);

  const handleIncomingFiles = useCallback(
    (fileList: FileList | File[]) => {
      const validFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
      if (validFiles.length === 0) {
        showToast(t.toasts.invalidFile, 'warn');
        return;
      }

      if (mode === 'batch' || validFiles.length > 1) {
        setMode('batch');
        enqueueBatchFiles(validFiles);
      } else {
        setMode('single');
        processSingleImage(validFiles[0], validFiles[0].name, engine);
      }
    },
    [mode, enqueueBatchFiles, processSingleImage, engine, showToast, t.toasts.invalidFile]
  );

  // Global Ctrl+V Clipboard Image Paste Support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles: File[] = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const f = items[i].getAsFile();
          if (f) imageFiles.push(f);
        }
      }
      if (imageFiles.length > 0) {
        handleIncomingFiles(imageFiles);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleIncomingFiles]);

  // Support ?autostart=1 for instant studio preview verification
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        const instant = generateInstantSampleCutout();
        setCutout(instant);
        setCurrentFileName('noorcut-sample.jpg');
      }
    } catch {}
  }, []);

  const handleTrySample = async () => {
    if (processingRef.current) return;
    try {
      const sampleBlob = await generateStudioSampleBlob();
      setMode('single');
      await processSingleImage(sampleBlob, 'noorcut-sample.jpg', engine);
    } catch (err) {
      showToast(err instanceof Error ? err.message : t.toasts.invalidFile, 'warn');
    }
  };

  const getProgressLabel = (ev: EngineProgressEvent | null): string => {
    if (!ev) return t.progress.processing;
    switch (ev.stage) {
      case 'loading-runtime':
        return t.progress.loadingRuntime;
      case 'downloading-model':
        if (ev.loadedMB !== undefined && ev.totalMB !== undefined) {
          return `${t.progress.downloadingModel} (${ev.loadedMB} MB / ${ev.totalMB} MB)`;
        }
        return t.progress.downloadingModel;
      case 'initializing':
        return t.progress.initializing;
      case 'fallback':
        return t.progress.fallbackNotice;
      case 'processing':
      default:
        return t.progress.processing;
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F9FAFB] text-[#111827]">
      <Header
        mode={mode}
        onModeChange={setMode}
        engine={engine}
        onEngineChange={next => {
          if (next === 'cloud' && !cloudAllowed) setShowCloudConsent(true);
          else setEngine(next);
        }}
        batchCount={batchItems.length}
      />

      {showCloudConsent && <CloudConsent onDismiss={() => setShowCloudConsent(false)} onAccept={() => { setCloudAllowed(true); setEngine('cloud'); setShowCloudConsent(false); }} />}
      <div className="max-w-[1440px] w-full mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <p role="status" className={engine === 'cloud' ? 'text-xs font-semibold text-amber-800' : 'text-xs font-semibold text-teal-800'}>{engine === 'cloud' ? w.cloudActive : w.localActive}</p>
        <button type="button" disabled={isProcessing || isLoadingProject} onClick={async () => {
          if (processingRef.current) return;
          processingRef.current = true;
          setIsLoadingProject(true);
          try {
            const saved = await loadProject();
            if (!saved) { showToast(w.noProject, 'warn'); return; }
            setCurrentBlob(saved.original); setCurrentFileName(saved.name);
            setRestoredState(saved.state); setCutout(saved.cutout); setMode('single');
          } catch { showToast(w.projectError, 'warn'); }
          finally { processingRef.current = false; setIsLoadingProject(false); }
        }} className="rounded-xl border px-3 py-2 text-xs font-bold disabled:opacity-50">{isLoadingProject ? w.loading : w.load}</button>
      </div>
      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 end-5 z-50 max-w-sm rounded-2xl bg-[#111827] text-white px-4 py-3 shadow-floating flex items-center gap-2.5 text-xs font-bold">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Top Monetization Ad Slot */}
      <AdBannerSlot slotId={BRAND_CONFIG.monetization.slots.topBanner} position="top" />

      <main className="flex-1">
        <div hidden={mode !== 'batch'}>
          <BatchStudio
            items={batchItems}
            setItems={setBatchItems}
            engine={engine}
            cloudAllowed={cloudAllowed}
            onAddFiles={handleIncomingFiles}
            onEditInStudio={(selectedCutout, name, file) => {
              setRestoredState(undefined);
              setCurrentBlob(file);
              setCutout(selectedCutout);
              setCurrentFileName(name);
              setMode('single');
            }}
            onNotify={(msg, type = 'success') => showToast(msg, type)}
          />
        </div>
        {mode === 'batch' ? null : isProcessing ? (
          /* Sleek Real-Time AI Download & Inference Progress Card */
          <section className="max-w-xl mx-auto px-4 py-14">
            <div className="bg-white rounded-3xl border border-[#E5E7EB] p-8 shadow-floating text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-[#0D9488]/10 text-[#0D9488] flex items-center justify-center mx-auto">
                <Loader2 className="w-7 h-7 animate-spin" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-base font-extrabold text-[#111827]">
                  {getProgressLabel(progressEvent)}
                </h2>
                {isFirstRun && (
                  <p className="text-xs text-[#0D9488] font-semibold leading-relaxed">
                    {t.progress.firstRunNotice}
                  </p>
                )}
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="w-full h-3 rounded-full bg-[#F3F4F6] overflow-hidden border border-[#E5E7EB]">
                  <div
                    className="h-full bg-[#0D9488] transition-all duration-200 rounded-full"
                    style={{ width: `${progressEvent?.percent ?? 15}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-bold text-[#6B7280] tabular-nums">
                  <span>{t.engines[engine].name}</span>
                  <span>{progressEvent?.percent ?? 15}%</span>
                </div>
              </div>
            </div>
          </section>
        ) : cutout ? (
          /* Single Studio Multi-Layer Editor */
          <StudioEditor
            cutout={cutout}
            initialState={restoredState}
            sourceFileName={currentFileName}
            onUploadNew={handleIncomingFiles}
            onReprocess={() => {
              if (currentBlob) {
                processSingleImage(currentBlob, currentFileName, engine);
              } else {
                handleTrySample();
              }
            }}
          />
        ) : (
          /* Daylight Alabaster Hero Dropzone */
          <section className="max-w-[1120px] mx-auto px-4 sm:px-6 pt-6 pb-10">
            <div className="text-center max-w-3xl mx-auto space-y-4 mb-8">
              <div className="text-xs font-bold text-[#0D9488]">
                {t.hero.pill}
              </div>
              <h1
                className="text-3xl sm:text-5xl font-black text-[#111827] tracking-tight leading-[1.18]"
                style={{ textWrap: 'balance' } as React.CSSProperties}
              >
                {t.hero.title}
              </h1>
              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-2xl mx-auto">
                {engine === 'cloud' ? w.cloudActive : t.hero.subtitle}
              </p>
            </div>

            {/* Tactile Upload Dropzone Card */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={() => setIsDraggingOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingOver(false);
                if (e.dataTransfer.files?.length) handleIncomingFiles(e.dataTransfer.files);
              }}
              className={`rounded-3xl bg-white border-2 border-dashed transition-all p-8 sm:p-12 text-center shadow-studio ${
                isDraggingOver
                  ? 'border-[#0D9488] bg-[#0D9488]/5 scale-[1.005]'
                  : 'border-[#D1D5DB] hover:border-[#0D9488]'
              }`}
            >
              <input
                ref={heroInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) handleIncomingFiles(e.target.files);
                  e.target.value = '';
                }}
              />

              <div className="w-16 h-16 rounded-2xl bg-[#F3F4F6] border border-[#E5E7EB] text-[#0D9488] flex items-center justify-center mx-auto mb-5 shadow-xs">
                <Upload className="w-7 h-7" />
              </div>

              <h2 className="text-lg sm:text-xl font-extrabold text-[#111827]">
                {t.hero.dropTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] mt-1.5 max-w-lg mx-auto">
                {t.hero.dropSub}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => heroInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-extrabold shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>{t.hero.selectFiles}</span>
                </button>

                <button
                  type="button"
                  onClick={handleTrySample}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#111827] text-sm font-bold border border-[#E5E7EB] transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4 text-[#0D9488]" />
                  <span>{t.hero.trySample}</span>
                </button>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-[#6B7280]">
                <span>{t.hero.pasteHint}</span>
                <span aria-hidden="true">·</span>
                <span>{t.hero.supports}</span>
              </div>
            </div>
          </section>
        )}

        {/* Bottom Monetization Ad Slot */}
        <AdBannerSlot slotId={BRAND_CONFIG.monetization.slots.bottomBanner} position="bottom" />

        {/* Multilingual SEO Landing, How-To & FAQ Sections */}
        <LandingSections cloudMode={engine === 'cloud'} />
      </main>
    </div>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <MainWorkspace />
    </LanguageProvider>
  );
}
