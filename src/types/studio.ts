export type LanguageCode = 'ar' | 'en' | 'pt' | 'fr';

export type AIEngineId = 'birefnet' | 'rmbg' | 'imgly' | 'cloud';

export type AppMode = 'single' | 'batch';

export type AspectPresetId = 'original' | 'square' | 'youtube' | 'reels' | 'passport';

export type ExportFormat = 'image/png' | 'image/webp' | 'image/jpeg';

export type BackgroundType = 'transparent' | 'solid' | 'gradient' | 'image' | 'bokeh';

export interface EngineProgressEvent {
  stage: 'loading-runtime' | 'downloading-model' | 'initializing' | 'processing' | 'fallback';
  percent: number; // 0 - 100
  loadedMB?: number;
  totalMB?: number;
  detail?: string;
}

export interface CutoutResult {
  originalCanvas: HTMLCanvasElement;
  maskCanvas: HTMLCanvasElement;
  width: number;
  height: number;
  engineUsed: AIEngineId;
  fallbackFrom?: AIEngineId;
  fallbackReason?: string;
  elapsedMs: number;
}

export interface TextLayer {
  id: string;
  text: string;
  x: number; // Normalized 0..1 relative to canvas width
  y: number; // Normalized 0..1 relative to canvas height
  fontSize: number; // px relative to 1080p reference height
  fontFamily: string;
  fontWeight: number;
  color: string;
  strokeColor: string;
  strokeWidth: number;
  shadowBlur: number;
  shadowColor: string;
  rotation: number; // degrees
  opacity: number; // 0..1
  behindSubject: boolean;
}

export interface ColorAdjustments {
  brightness: number; // 100 default (50..160)
  contrast: number;   // 100 default (50..160)
  saturation: number; // 100 default (0..200)
  warmth: number;     // 0 default (-50..50)
}

export interface BackgroundSettings {
  type: BackgroundType;
  solidColor: string;
  gradientId: string;
  customImageUrl: string | null;
  customImageEl: HTMLImageElement | null;
  bokehBlur: number; // 0..40 px
}

export interface StickerOutlineSettings {
  enabled: boolean;
  width: number; // 2..36 px
  color: string;
}

export interface ShadowSettings {
  enabled: boolean;
  offsetX: number; // -60..60
  offsetY: number; // -60..60
  blur: number;    // 0..80
  opacity: number; // 0..1
  color: string;
}

export interface BrushSettings {
  active: boolean;
  mode: 'erase' | 'restore';
  size: number;     // 8..120 px
  hardness: number; // 0.2..1
}

export interface StudioState {
  background: BackgroundSettings;
  textLayers: TextLayer[];
  selectedTextId: string | null;
  outline: StickerOutlineSettings;
  shadow: ShadowSettings;
  subjectAdjust: ColorAdjustments;
  bgAdjust: ColorAdjustments;
  aspectPreset: AspectPresetId;
  subjectScale: number; // 0.5..1.5
  subjectOffsetX: number; // -0.5..0.5
  subjectOffsetY: number; // -0.5..0.5
  watermarkText: string;
  exportFormat: ExportFormat;
  exportQuality: number; // 0.5..1
}

export interface BatchItem {
  id: string;
  file: File;
  name: string;
  originalUrl: string;
  status: 'queued' | 'processing' | 'done' | 'error';
  progress: number;
  errorMessage?: string;
  cutout?: StoredCutout;
  previewUrl?: string;
  engineUsed?: AIEngineId;
}

/** Compressed batch result; full-size canvases are decoded only when needed. */
export interface StoredCutout extends Omit<CutoutResult, "originalCanvas" | "maskCanvas"> {
  maskBlob: Blob;
}
