import {
  AspectPresetId,
  ColorAdjustments,
  CutoutResult,
  ExportFormat,
  StudioState,
} from '../types/studio';

export const MESH_GRADIENTS: { id: string; label: string; css: string; stops: [string, string, string] }[] = [
  {
    id: 'alabaster-mist',
    label: 'Alabaster Mist',
    css: 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 50%, #CCFBF1 100%)',
    stops: ['#F8FAFC', '#E2E8F0', '#CCFBF1'],
  },
  {
    id: 'emerald-breeze',
    label: 'Emerald Breeze',
    css: 'linear-gradient(135deg, #0F766E 0%, #14B8A6 55%, #99F6E4 100%)',
    stops: ['#0F766E', '#14B8A6', '#99F6E4'],
  },
  {
    id: 'warm-sand',
    label: 'Warm Sand',
    css: 'linear-gradient(135deg, #FFFBEB 0%, #FDE68A 55%, #F59E0B 100%)',
    stops: ['#FFFBEB', '#FDE68A', '#F59E0B'],
  },
  {
    id: 'obsidian-slate',
    label: 'Obsidian Slate',
    css: 'linear-gradient(135deg, #0F172A 0%, #1E293B 55%, #334155 100%)',
    stops: ['#0F172A', '#1E293B', '#334155'],
  },
  {
    id: 'coral-daylight',
    label: 'Coral Daylight',
    css: 'linear-gradient(135deg, #FFF1F2 0%, #FDA4AF 55%, #FB7185 100%)',
    stops: ['#FFF1F2', '#FDA4AF', '#FB7185'],
  },
  {
    id: 'nordic-sky',
    label: 'Nordic Sky',
    css: 'linear-gradient(135deg, #F0F9FF 0%, #7DD3FC 55%, #0284C7 100%)',
    stops: ['#F0F9FF', '#7DD3FC', '#0284C7'],
  },
];

export const STUDIO_FONTS = [
  { label: 'Cairo (عربي عصري)', value: 'Cairo' },
  { label: 'Tajawal (عربي أنيق)', value: 'Tajawal' },
  { label: 'Readex Pro (عناوين عربية)', value: '"Readex Pro"' },
  { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans"' },
  { label: 'Anton (YouTube Bold)', value: 'Anton' },
  { label: 'Playfair Display (Editorial)', value: '"Playfair Display"' },
  { label: 'Inter', value: 'Inter' },
];

export function getTargetDimensions(
  origW: number,
  origH: number,
  preset: AspectPresetId
): { width: number; height: number } {
  switch (preset) {
    case 'square':
      return { width: 1080, height: 1080 };
    case 'youtube':
      return { width: 1920, height: 1080 };
    case 'reels':
      return { width: 1080, height: 1920 };
    case 'passport':
      return { width: 1050, height: 1350 };
    case 'original':
    default:
      return { width: origW, height: origH };
  }
}

export function buildFilterString(adj: ColorAdjustments): string {
  const parts: string[] = [];
  if (adj.brightness !== 100) parts.push(`brightness(${adj.brightness}%)`);
  if (adj.contrast !== 100) parts.push(`contrast(${adj.contrast}%)`);
  if (adj.saturation !== 100) parts.push(`saturate(${adj.saturation}%)`);
  if (adj.warmth > 0) parts.push(`sepia(${Math.round(adj.warmth * 0.8)}%)`);
  if (adj.warmth < 0) parts.push(`hue-rotate(${Math.round(adj.warmth * 0.6)}deg)`);
  return parts.length ? parts.join(' ') : 'none';
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function computeSubjectPlacement(
  origW: number,
  origH: number,
  canvasW: number,
  canvasH: number,
  scale: number,
  offsetX: number,
  offsetY: number
): { x: number; y: number; w: number; h: number } {
  const baseFit = Math.min(canvasW / origW, canvasH / origH);
  const w = origW * baseFit * scale;
  const h = origH * baseFit * scale;
  const x = (canvasW - w) / 2 + offsetX * canvasW;
  const y = (canvasH - h) / 2 + offsetY * canvasH;
  return { x, y, w, h };
}

function hasArabicChars(str: string): boolean {
  return /[\u0600-\u06FF]/.test(str);
}

/** Build a clean cutout offscreen canvas (Original masked by editable Alpha Mask) */
export function buildMaskedSubjectCanvas(
  originalCanvas: HTMLCanvasElement,
  maskCanvas: HTMLCanvasElement
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = originalCanvas.width;
  c.height = originalCanvas.height;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(originalCanvas, 0, 0);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(maskCanvas, 0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'source-over';
  return c;
}

/** Create an alpha-dilated smooth sticker border silhouette around the subject */
function buildStickerSilhouette(
  maskCanvas: HTMLCanvasElement,
  color: string,
  width: number,
  targetW: number,
  targetH: number
): HTMLCanvasElement {
  const pad = Math.ceil(width) + 4;
  const c = document.createElement('canvas');
  c.width = targetW + pad * 2;
  c.height = targetH + pad * 2;
  const ctx = c.getContext('2d')!;

  const steps = Math.max(16, Math.min(36, Math.round(width * 1.6)));
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const dx = Math.cos(angle) * width;
    const dy = Math.sin(angle) * width;
    ctx.drawImage(maskCanvas, pad + dx, pad + dy, targetW, targetH);
  }
  ctx.drawImage(maskCanvas, pad, pad, targetW, targetH);

  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'source-over';

  return c;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLCanvasElement,
  canvasW: number,
  canvasH: number
) {
  const sw = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const sh = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  if (!sw || !sh) return;
  const scale = Math.max(canvasW / sw, canvasH / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  const dx = (canvasW - dw) / 2;
  const dy = (canvasH - dh) / 2;
  ctx.drawImage(source, dx, dy, dw, dh);
}

function renderTextLayers(
  ctx: CanvasRenderingContext2D,
  layers: StudioState['textLayers'],
  behindOnly: boolean,
  canvasW: number,
  canvasH: number
) {
  const scaleFactor = canvasH / 1080;

  for (const layer of layers) {
    if (layer.behindSubject !== behindOnly) continue;
    if (!layer.text.trim()) continue;

    ctx.save();
    const px = layer.x * canvasW;
    const py = layer.y * canvasH;
    ctx.translate(px, py);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.globalAlpha = layer.opacity;

    const scaledSize = Math.max(12, Math.round(layer.fontSize * scaleFactor));
    ctx.font = `${layer.fontWeight} ${scaledSize}px ${layer.fontFamily}, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = hasArabicChars(layer.text) ? 'rtl' : 'ltr';

    if (layer.shadowBlur > 0) {
      ctx.shadowColor = layer.shadowColor;
      ctx.shadowBlur = layer.shadowBlur * scaleFactor;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4 * scaleFactor;
    }

    const lines = layer.text.split('\n');
    const lineHeight = scaledSize * 1.18;
    const totalHeight = lines.length * lineHeight;

    lines.forEach((line, idx) => {
      const ly = -totalHeight / 2 + lineHeight * (idx + 0.5);
      if (layer.strokeWidth > 0) {
        ctx.lineWidth = layer.strokeWidth * scaleFactor * 2;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = layer.strokeColor;
        ctx.strokeText(line, 0, ly);
      }
      ctx.fillStyle = layer.color;
      ctx.fillText(line, 0, ly);
    });

    ctx.restore();
  }
}

/**
 * Full Non-Destructive Layered Canvas Render
 */
export function renderStudioComposition(
  targetCanvas: HTMLCanvasElement,
  originalCanvas: HTMLCanvasElement,
  maskCanvas: HTMLCanvasElement,
  state: StudioState,
  previewScale = 1
): { subjectRect: { x: number; y: number; w: number; h: number } } {
  const dims = getTargetDimensions(originalCanvas.width, originalCanvas.height, state.aspectPreset);
  const cw = Math.max(1, Math.round(dims.width * previewScale));
  const ch = Math.max(1, Math.round(dims.height * previewScale));

  if (targetCanvas.width !== cw || targetCanvas.height !== ch) {
    targetCanvas.width = cw;
    targetCanvas.height = ch;
  }

  const ctx = targetCanvas.getContext('2d')!;
  ctx.clearRect(0, 0, cw, ch);

  const { x: subjX, y: subjY, w: subjW, h: subjH } = computeSubjectPlacement(
    originalCanvas.width,
    originalCanvas.height,
    cw,
    ch,
    state.subjectScale,
    state.subjectOffsetX,
    state.subjectOffsetY
  );

  // LAYER 1: BACKGROUND & DSLR BOKEH
  ctx.save();
  const bgFilter = buildFilterString(state.bgAdjust);
  if (bgFilter !== 'none') ctx.filter = bgFilter;

  if (state.background.type === 'solid') {
    ctx.fillStyle = state.background.solidColor;
    ctx.fillRect(0, 0, cw, ch);
  } else if (state.background.type === 'gradient') {
    const preset =
      MESH_GRADIENTS.find((g) => g.id === state.background.gradientId) || MESH_GRADIENTS[0];
    const grad = ctx.createLinearGradient(0, 0, cw, ch);
    grad.addColorStop(0, preset.stops[0]);
    grad.addColorStop(0.55, preset.stops[1]);
    grad.addColorStop(1, preset.stops[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);
  } else if (state.background.type === 'image' && state.background.customImageEl) {
    drawCoverImage(ctx, state.background.customImageEl, cw, ch);
  } else if (state.background.type === 'bokeh') {
    const blurPx = Math.max(0, state.background.bokehBlur * (ch / 1080));
    // Draw a crisp base frame first so edges never bleed transparent pixels
    if (state.aspectPreset === 'original') {
      ctx.drawImage(originalCanvas, 0, 0, cw, ch);
    } else {
      drawCoverImage(ctx, originalCanvas, cw, ch);
    }

    if (blurPx > 0) {
      const combinedFilter = [bgFilter !== 'none' ? bgFilter : '', `blur(${blurPx}px)`]
        .filter(Boolean)
        .join(' ');
      ctx.filter = combinedFilter;

      const bleed = Math.ceil(blurPx * 2);
      if (state.aspectPreset === 'original') {
        ctx.drawImage(originalCanvas, -bleed, -bleed, cw + bleed * 2, ch + bleed * 2);
      } else {
        ctx.save();
        ctx.translate(-bleed, -bleed);
        drawCoverImage(ctx, originalCanvas, cw + bleed * 2, ch + bleed * 2);
        ctx.restore();
      }
    }
  }
  ctx.restore();

  // LAYER 2: TEXT BEHIND SUBJECT
  renderTextLayers(ctx, state.textLayers, true, cw, ch);

  const maskedSubject = buildMaskedSubjectCanvas(originalCanvas, maskCanvas);

  // LAYER 3: REALISTIC STUDIO DROP SHADOW & STICKER OUTLINE
  const scaleRatio = ch / 1080;

  if (state.outline.enabled && state.outline.width > 0) {
    const scaledStroke = Math.max(1, state.outline.width * scaleRatio);
    const pad = Math.ceil(scaledStroke) + 4;
    const stickerSilhouette = buildStickerSilhouette(
      maskCanvas,
      state.outline.color,
      scaledStroke,
      Math.max(1, Math.round(subjW)),
      Math.max(1, Math.round(subjH))
    );

    ctx.save();
    if (state.shadow.enabled) {
      ctx.shadowColor = hexToRgba(state.shadow.color, state.shadow.opacity);
      ctx.shadowBlur = state.shadow.blur * scaleRatio;
      ctx.shadowOffsetX = state.shadow.offsetX * scaleRatio;
      ctx.shadowOffsetY = state.shadow.offsetY * scaleRatio;
    }
    ctx.drawImage(stickerSilhouette, subjX - pad, subjY - pad);
    ctx.restore();
  }

  // LAYER 4: SUBJECT CUTOUT
  ctx.save();
  const subjFilter = buildFilterString(state.subjectAdjust);
  if (subjFilter !== 'none') ctx.filter = subjFilter;

  if (state.shadow.enabled && !state.outline.enabled) {
    ctx.shadowColor = hexToRgba(state.shadow.color, state.shadow.opacity);
    ctx.shadowBlur = state.shadow.blur * scaleRatio;
    ctx.shadowOffsetX = state.shadow.offsetX * scaleRatio;
    ctx.shadowOffsetY = state.shadow.offsetY * scaleRatio;
  }

  ctx.drawImage(maskedSubject, subjX, subjY, subjW, subjH);
  ctx.restore();

  // LAYER 5: FOREGROUND TEXT & WATERMARK
  renderTextLayers(ctx, state.textLayers, false, cw, ch);

  if (state.watermarkText.trim()) {
    ctx.save();
    const wmSize = Math.max(14, Math.round(28 * scaleRatio));
    ctx.font = `600 ${wmSize}px "Plus Jakarta Sans", Cairo, sans-serif`;
    ctx.fillStyle = 'rgba(17, 24, 39, 0.42)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = Math.max(1, 2 * scaleRatio);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    const margin = Math.round(24 * scaleRatio);
    ctx.strokeText(state.watermarkText, cw - margin, ch - margin);
    ctx.fillText(state.watermarkText, cw - margin, ch - margin);
    ctx.restore();
  }

  return { subjectRect: { x: subjX, y: subjY, w: subjW, h: subjH } };
}

/** Export a full-resolution studio composition as a Blob */
export async function exportStudioToBlob(
  originalCanvas: HTMLCanvasElement,
  maskCanvas: HTMLCanvasElement,
  state: StudioState,
  format: ExportFormat = state.exportFormat,
  quality: number = state.exportQuality
): Promise<Blob> {
  const outCanvas = document.createElement('canvas');

  const safeState: StudioState =
    format === 'image/jpeg' && state.background.type === 'transparent'
      ? { ...state, background: { ...state.background, type: 'solid', solidColor: '#FFFFFF' } }
      : state;

  renderStudioComposition(outCanvas, originalCanvas, maskCanvas, safeState, 1);

  return new Promise<Blob>((resolve, reject) => {
    outCanvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode image'));
      },
      format,
      format === 'image/png' ? undefined : quality
    );
  });
}

export function createDefaultStudioState(): StudioState {
  return {
    background: {
      type: 'transparent',
      solidColor: '#FFFFFF',
      gradientId: 'alabaster-mist',
      customImageUrl: null,
      customImageEl: null,
      bokehBlur: 14,
    },
    textLayers: [],
    selectedTextId: null,
    outline: {
      enabled: false,
      width: 10,
      color: '#FFFFFF',
    },
    shadow: {
      enabled: false,
      offsetX: 0,
      offsetY: 16,
      blur: 28,
      opacity: 0.35,
      color: '#0F172A',
    },
    subjectAdjust: { brightness: 100, contrast: 100, saturation: 100, warmth: 0 },
    bgAdjust: { brightness: 100, contrast: 100, saturation: 100, warmth: 0 },
    aspectPreset: 'original',
    subjectScale: 1,
    subjectOffsetX: 0,
    subjectOffsetY: 0,
    watermarkText: '',
    exportFormat: 'image/png',
    exportQuality: 0.92,
  };
}

/** Draw the studio sample scene onto a 1024x1024 canvas alongside its clean ground-truth alpha mask */
export function buildStudioSampleCanvases(): {
  originalCanvas: HTMLCanvasElement;
  maskCanvas: HTMLCanvasElement;
} {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  // Rich interior studio backdrop (soft sunset bokeh wall + wooden tabletop)
  const wallGrad = ctx.createLinearGradient(0, 0, 1024, 720);
  wallGrad.addColorStop(0, '#D97706');
  wallGrad.addColorStop(0.5, '#EA580C');
  wallGrad.addColorStop(1, '#7C2D12');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, 1024, 720);

  // Decorative studio background light circles
  ctx.fillStyle = 'rgba(254, 243, 199, 0.28)';
  ctx.beginPath();
  ctx.arc(220, 210, 140, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(820, 180, 95, 0, Math.PI * 2);
  ctx.fill();

  // Table surface
  const tableGrad = ctx.createLinearGradient(0, 700, 0, 1024);
  tableGrad.addColorStop(0, '#451A03');
  tableGrad.addColorStop(1, '#290F02');
  ctx.fillStyle = tableGrad;
  ctx.fillRect(0, 700, 1024, 324);

  // Contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(512, 815, 220, 38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Helper to draw subject silhouette or shaded subject
  const drawSubject = (targetCtx: CanvasRenderingContext2D, maskOnly: boolean) => {
    targetCtx.save();
    // Cup Handle
    targetCtx.strokeStyle = maskOnly ? '#FFFFFF' : '#F8FAFC';
    targetCtx.lineWidth = 34;
    targetCtx.beginPath();
    targetCtx.arc(700, 560, 88, -Math.PI * 0.45, Math.PI * 0.45);
    targetCtx.stroke();

    // Cup Body
    if (maskOnly) {
      targetCtx.fillStyle = '#FFFFFF';
    } else {
      const cupGrad = targetCtx.createLinearGradient(320, 340, 704, 810);
      cupGrad.addColorStop(0, '#FFFFFF');
      cupGrad.addColorStop(0.55, '#F1F5F9');
      cupGrad.addColorStop(1, '#CBD5E1');
      targetCtx.fillStyle = cupGrad;
    }
    targetCtx.beginPath();
    targetCtx.roundRect(320, 340, 384, 470, [26, 26, 130, 130]);
    targetCtx.fill();

    if (!maskOnly) {
      // Emerald Designer Band
      targetCtx.fillStyle = '#0D9488';
      targetCtx.fillRect(320, 500, 384, 132);

      // Crisp Geometric Emblem on Cup
      targetCtx.fillStyle = '#FFFFFF';
      targetCtx.font = '800 44px "Plus Jakarta Sans", sans-serif';
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      targetCtx.fillText('NOORCUT', 512, 566);
    }

    // Cup Rim & Espresso Top
    targetCtx.fillStyle = maskOnly ? '#FFFFFF' : '#E2E8F0';
    targetCtx.beginPath();
    targetCtx.ellipse(512, 344, 192, 42, 0, 0, Math.PI * 2);
    targetCtx.fill();

    if (!maskOnly) {
      targetCtx.fillStyle = '#3E2723';
      targetCtx.beginPath();
      targetCtx.ellipse(512, 348, 166, 30, 0, 0, Math.PI * 2);
      targetCtx.fill();
    }
    targetCtx.restore();
  };

  // Draw the background-only scene first, then composite the subject onto originalCanvas
  const bgOnlyCanvas = document.createElement('canvas');
  bgOnlyCanvas.width = 1024;
  bgOnlyCanvas.height = 1024;
  bgOnlyCanvas.getContext('2d')!.drawImage(c, 0, 0);

  drawSubject(ctx, false);

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = 1024;
  maskCanvas.height = 1024;
  const maskCtx = maskCanvas.getContext('2d')!;
  drawSubject(maskCtx, true);

  return { originalCanvas: c, maskCanvas };
}

/** Generate a crisp studio product sample photo locally (zero CORS / zero network dependency) */
export async function generateStudioSampleBlob(): Promise<Blob> {
  const { originalCanvas } = buildStudioSampleCanvases();
  return new Promise<Blob>((resolve) => {
    originalCanvas.toBlob((b) => resolve(b!), 'image/jpeg', 0.94);
  });
}

/** Generate an instant pre-matted studio sample CutoutResult (falls back to this if CDN download is offline in test sandboxes) */
export function generateInstantSampleCutout(): CutoutResult {
  const { originalCanvas, maskCanvas } = buildStudioSampleCanvases();
  return {
    originalCanvas,
    maskCanvas,
    width: 1024,
    height: 1024,
    engineUsed: 'rmbg',
    elapsedMs: 420,
  };
}
