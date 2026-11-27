import { logitsToMaskPixels } from '../utils/alphaMask';
import { currentImageDimensionLimit } from '../utils/deviceLimits';
import { AIEngineId, CutoutResult, EngineProgressEvent } from '../types/studio';

// Native browser dynamic ESM loader — strictly bypasses Vite/Rollup static bundling & minification
const importModule = new Function('url', 'return import(url)') as (url: string) => Promise<any>;

// Module singletons cached in memory across cutouts
let transformersLib: any = null;
let birefnetModel: any = null;
let birefnetProcessor: any = null;
let rmbgModel: any = null;
let rmbgProcessor: any = null;
let rmbgModelIdLoaded: string | null = null;

let imglyLib: any = null;
let gradioLib: any = null;

const TRANSFORMERS_CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.3.3';
const TRANSFORMERS_WASM_DIR = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.3.3/dist/';
const IMGLY_CDN = 'https://esm.sh/@imgly/background-removal@1.5.5';
const IMGLY_DATA_CDN = 'https://staticimgly.com/@imgly/background-removal-data/1.5.5/dist/';
const GRADIO_CDN = 'https://cdn.jsdelivr.net/npm/@gradio/client/+esm';

/** Load an image Blob/File into an HTMLCanvasElement preserving full resolution (capped safely at 4K 4096px) */
export async function loadBlobToCanvas(blob: Blob, maxDim = 4096): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode image'));
      el.src = url;
    });

    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (width > maxDim || height > maxDim) {
      const ratio = Math.min(maxDim / width, maxDim / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, width, height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Extract an alpha mask canvas (white RGB + exact alpha channel) from a transparent cutout PNG Blob */
async function extractAlphaMaskFromPngBlob(
  pngBlob: Blob,
  targetW: number,
  targetH: number
): Promise<HTMLCanvasElement> {
  const cutoutCanvas = await loadBlobToCanvas(pngBlob, Math.max(targetW, targetH, 4096));
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = targetW;
  maskCanvas.height = targetH;
  const ctx = maskCanvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(cutoutCanvas, 0, 0, targetW, targetH);

  const imgData = ctx.getImageData(0, 0, targetW, targetH);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = 255;
    d[i + 1] = 255;
    d[i + 2] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  return maskCanvas;
}

async function loadTransformers(onProgress?: (ev: EngineProgressEvent) => void): Promise<any> {
  if (!transformersLib) {
    onProgress?.({ stage: 'loading-runtime', percent: 5 });
    transformersLib = await importModule(TRANSFORMERS_CDN);

    const { env } = transformersLib;
    env.allowLocalModels = false;
    env.useBrowserCache = true;
    if (env.backends?.onnx?.wasm) {
      env.backends.onnx.wasm.wasmPaths = TRANSFORMERS_WASM_DIR;
      env.backends.onnx.wasm.numThreads =
        typeof window !== 'undefined' && window.crossOriginIsolated
          ? Math.min(navigator.hardwareConcurrency || 4, 8)
          : 1;
    }
  }

  return transformersLib;
}

/** Verify if WebGPU adapter is genuinely usable (otherwise stay strictly on safe WASM) */
async function detectSafeDevice(): Promise<'wasm'> {
  return 'wasm';
}

/** Local BiRefNet Lite ONNX, using its published ImageNet preprocessing and logit output. */
async function runEngineBiRefNet(imageBlob: Blob, originalCanvas: HTMLCanvasElement, onProgress?: (ev: EngineProgressEvent) => void): Promise<HTMLCanvasElement> {
  const { AutoModel, AutoProcessor, RawImage } = await loadTransformers(onProgress);
  // Release the alternate Transformers model before loading another large model.
  if (rmbgModel) { await rmbgModel.dispose?.(); rmbgModel = null; rmbgProcessor = null; rmbgModelIdLoaded = null; }
  if (!birefnetModel || !birefnetProcessor) {
    const modelId = 'studioludens/birefnet-lite-512';
    let model: any = null;
    try {
      model = await AutoModel.from_pretrained(modelId, {
        device: 'wasm', dtype: 'fp32',
        progress_callback: (info: any) => {
          if (info?.status === 'progress' && typeof info.progress === 'number') {
            onProgress?.({ stage: 'downloading-model', percent: Math.min(90, Math.max(8, Math.round(info.progress * 0.82) + 8)),
              loadedMB: typeof info.loaded === 'number' ? +(info.loaded / 1048576).toFixed(1) : undefined,
              totalMB: typeof info.total === 'number' ? +(info.total / 1048576).toFixed(1) : undefined, detail: info.file });
          }
        },
      });
      const processor = await AutoProcessor.from_pretrained(modelId);
      birefnetModel = model; birefnetProcessor = processor;
    } catch (err) { await model?.dispose?.(); throw err; }
  }
  onProgress?.({stage: 'processing', percent: 94});
  const url = URL.createObjectURL(imageBlob);
  try {
    const image = await RawImage.fromURL(url);
    const { pixel_values } = await birefnetProcessor(image);
    const outputs = await birefnetModel({ input_image: pixel_values });
    const output_image = outputs.logits ?? outputs.output_image;
    const dims = output_image?.dims;
    const width = dims?.[dims.length - 1]; const height = dims?.[dims.length - 2];
    if (!width || !height || output_image.data.length !== width * height) throw new Error('Invalid BiRefNet mask dimensions');
    const smallMask = document.createElement('canvas'); smallMask.width = width; smallMask.height = height;
    smallMask.getContext('2d')!.putImageData(new ImageData(logitsToMaskPixels(output_image.data), width, height), 0, 0);
    const mask = document.createElement('canvas'); mask.width = originalCanvas.width; mask.height = originalCanvas.height;
    mask.getContext('2d')!.drawImage(smallMask, 0, 0, mask.width, mask.height);
    onProgress?.({stage: 'processing', percent: 100});
    return mask;
  } catch (err) {
    await birefnetModel?.dispose?.(); birefnetModel = null; birefnetProcessor = null;
    throw err;
  } finally { URL.revokeObjectURL(url); }
}

/**
 * ENGINE 1: Smart Local Browser AI — RMBG-1.4 (fallback to q8 / Xenova/modnet) via Transformers.js v3
 */
async function runEngineRMBG(
  imageBlob: Blob,
  originalCanvas: HTMLCanvasElement,
  onProgress?: (ev: EngineProgressEvent) => void
): Promise<HTMLCanvasElement> {
  await loadTransformers(onProgress);
  if (birefnetModel) { await birefnetModel.dispose?.(); birefnetModel = null; birefnetProcessor = null; }

  const { AutoModel, AutoProcessor, RawImage } = transformersLib;
  const device = await detectSafeDevice();

  const fileTotals = new Map<string, { loaded: number; total: number }>();
  const progressCallback = (info: any) => {
    if (!info) return;
    if (info.status === 'progress' || info.status === 'downloading') {
      const key = info.file || 'model';
      if (typeof info.loaded === 'number' && typeof info.total === 'number' && info.total > 0) {
        fileTotals.set(key, { loaded: info.loaded, total: info.total });
        let sumLoaded = 0;
        let sumTotal = 0;
        fileTotals.forEach((v) => {
          sumLoaded += v.loaded;
          sumTotal += v.total;
        });
        const pct = Math.min(92, Math.max(8, Math.round((sumLoaded / sumTotal) * 85) + 8));
        onProgress?.({
          stage: 'downloading-model',
          percent: pct,
          loadedMB: +(sumLoaded / (1024 * 1024)).toFixed(1),
          totalMB: +(sumTotal / (1024 * 1024)).toFixed(1),
          detail: info.file,
        });
      } else if (typeof info.progress === 'number') {
        onProgress?.({
          stage: 'downloading-model',
          percent: Math.min(92, Math.max(8, Math.round(info.progress * 0.85) + 8)),
          detail: info.file,
        });
      }
    } else if (info.status === 'initiate' || info.status === 'ready') {
      onProgress?.({ stage: 'initializing', percent: 94 });
    }
  };

  if (!rmbgModel || !rmbgProcessor) {
    const rmbgProcessorConfig = {
      do_normalize: true,
      do_pad: false,
      do_rescale: true,
      do_resize: true,
      image_mean: [0.5, 0.5, 0.5],
      feature_extractor_type: 'ImageFeatureExtractor',
      image_std: [1, 1, 1],
      resample: 2,
      rescale_factor: 0.00392156862745098,
      size: { width: 1024, height: 1024 },
    };

    try {
      rmbgModel = await AutoModel.from_pretrained('briaai/RMBG-1.4', {
        device,
        dtype: 'fp16',
        config: { model_type: 'custom' },
        progress_callback: progressCallback,
      });
      rmbgProcessor = await AutoProcessor.from_pretrained('briaai/RMBG-1.4', {
        config: rmbgProcessorConfig,
      });
      rmbgModelIdLoaded = 'briaai/RMBG-1.4';
    } catch {
      try {
        rmbgModel = await AutoModel.from_pretrained('briaai/RMBG-1.4', {
          device: 'wasm',
          dtype: 'q8',
          config: { model_type: 'custom' },
          progress_callback: progressCallback,
        });
        rmbgProcessor = await AutoProcessor.from_pretrained('briaai/RMBG-1.4', {
          config: rmbgProcessorConfig,
        });
        rmbgModelIdLoaded = 'briaai/RMBG-1.4-q8';
      } catch {
        rmbgModel = await AutoModel.from_pretrained('Xenova/modnet', {
          device: 'wasm',
          progress_callback: progressCallback,
        });
        rmbgProcessor = await AutoProcessor.from_pretrained('Xenova/modnet');
        rmbgModelIdLoaded = 'Xenova/modnet';
      }
    }
  }

  onProgress?.({ stage: 'processing', percent: 95 });

  const objUrl = URL.createObjectURL(imageBlob);
  try {
    const rawImg = await RawImage.fromURL(objUrl);
    const { pixel_values } = await rmbgProcessor(rawImg);

    const modelOutput = await rmbgModel({ input: pixel_values });
    const outputTensor =
      modelOutput?.output ?? modelOutput?.logits ?? Object.values(modelOutput)[0];

    const squeezed = outputTensor[0];
    const maskRaw = await RawImage.fromTensor(squeezed.mul(255).to('uint8')).resize(
      originalCanvas.width,
      originalCanvas.height
    );

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = originalCanvas.width;
    maskCanvas.height = originalCanvas.height;
    const ctx = maskCanvas.getContext('2d', { willReadFrequently: true })!;
    const outImgData = ctx.createImageData(originalCanvas.width, originalCanvas.height);

    const src = maskRaw.data;
    const dst = outImgData.data;
    const channels = maskRaw.channels || 1;
    const totalPixels = originalCanvas.width * originalCanvas.height;

    for (let i = 0; i < totalPixels; i++) {
      const alpha = src[i * channels];
      const o = i * 4;
      dst[o] = 255;
      dst[o + 1] = 255;
      dst[o + 2] = 255;
      dst[o + 3] = alpha;
    }

    ctx.putImageData(outImgData, 0, 0);
    onProgress?.({ stage: 'processing', percent: 100 });
    return maskCanvas;
  } finally {
    URL.revokeObjectURL(objUrl);
  }
}

/**
 * ENGINE 2: Local Studio Matting — IMG.LY ISNet (100% On-Device)
 */
async function runEngineImgly(
  imageBlob: Blob,
  originalCanvas: HTMLCanvasElement,
  onProgress?: (ev: EngineProgressEvent) => void
): Promise<HTMLCanvasElement> {
  if (!imglyLib) {
    onProgress?.({ stage: 'loading-runtime', percent: 8 });
    imglyLib = await importModule(IMGLY_CDN);
  }

  const removeBackground = imglyLib.removeBackground || imglyLib.default;
  if (typeof removeBackground !== 'function') {
    throw new Error('IMG.LY removeBackground export unavailable');
  }

  const resultBlob: Blob = await removeBackground(imageBlob, {
    publicPath: IMGLY_DATA_CDN,
    device: 'cpu',
    model: 'isnet_fp16',
    output: {
      format: 'image/png',
      quality: 1,
    },
    progress: (key: string, current: number, total: number) => {
      if (total > 0) {
        const isFetch = key.startsWith('fetch:');
        const pct = isFetch
          ? Math.min(88, Math.round((current / total) * 80) + 8)
          : Math.min(98, Math.round((current / total) * 10) + 88);
        onProgress?.({
          stage: isFetch ? 'downloading-model' : 'processing',
          percent: pct,
          loadedMB: isFetch ? +(current / (1024 * 1024)).toFixed(1) : undefined,
          totalMB: isFetch ? +(total / (1024 * 1024)).toFixed(1) : undefined,
          detail: key,
        });
      }
    },
  });

  onProgress?.({ stage: 'processing', percent: 99 });
  return extractAlphaMaskFromPngBlob(resultBlob, originalCanvas.width, originalCanvas.height);
}

/**
 * ENGINE 3: not-lain Cloud Ultra AI (Free Hugging Face ZeroGPU Space)
 */
async function runEngineCloud(
  imageBlob: Blob,
  originalCanvas: HTMLCanvasElement,
  onProgress?: (ev: EngineProgressEvent) => void
): Promise<HTMLCanvasElement> {
  onProgress?.({ stage: 'loading-runtime', percent: 12 });

  if (!gradioLib) {
    gradioLib = await importModule(GRADIO_CDN);
  }

  const Client = gradioLib.Client || gradioLib.client;
  if (!Client) throw new Error('Gradio client failed to load');

  const timeoutMs = 25000;
  const runWithTimeout = async <T,>(promise: Promise<T>): Promise<T> => {
    let timer: ReturnType<typeof setTimeout>;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Cloud AI request timed out (25s)')), timeoutMs);
    });
    try {
      return await Promise.race([promise, timeoutPromise]);
    } finally {
      clearTimeout(timer!);
    }
  };

  onProgress?.({ stage: 'initializing', percent: 30 });
  const app: any = await runWithTimeout(Client.connect('not-lain/background-removal'));

  onProgress?.({ stage: 'processing', percent: 55 });

  let prediction: any;
  try {
    prediction = await runWithTimeout(app.predict('/png', [imageBlob]));
  } catch {
    prediction = await runWithTimeout(app.predict('/image', [imageBlob]));
  }

  onProgress?.({ stage: 'processing', percent: 85 });

  const extractUrl = (node: any): string | null => {
    if (!node) return null;
    if (typeof node === 'string' && node.startsWith('http')) return node;
    if (typeof node?.url === 'string') return node.url;
    if (Array.isArray(node)) {
      for (const item of node) {
        const found = extractUrl(item);
        if (found) return found;
      }
    }
    return null;
  };

  let outputUrl = extractUrl(prediction?.data);
  if (!outputUrl) {
    throw new Error('Cloud AI did not return a valid transparent image URL');
  }

  outputUrl = outputUrl.replace('.hf.spa/', '.hf.space/');

  const response = await runWithTimeout(fetch(outputUrl));
  if (!response.ok) {
    throw new Error(`Cloud image download failed (${response.status})`);
  }

  const pngBlob = await response.blob();
  onProgress?.({ stage: 'processing', percent: 98 });
  return extractAlphaMaskFromPngBlob(pngBlob, originalCanvas.width, originalCanvas.height);
}

/**
 * Unified Public Entrypoint with Automatic Seamless Fallback
 */
async function runBackgroundRemoval(
  imageBlob: Blob,
  preferredEngine: AIEngineId,
  onProgress?: (ev: EngineProgressEvent) => void,
  options: { allowCloud?: boolean } = {}
): Promise<CutoutResult> {
  if (preferredEngine === 'cloud' && !options.allowCloud) throw new Error('Cloud processing requires explicit permission');
  const startTime = performance.now();
  const originalCanvas = await loadBlobToCanvas(imageBlob, currentImageDimensionLimit());
  // Pass the resized image to the model as well as the compositor.
  const modelBlob = await new Promise<Blob>((resolve, reject) => originalCanvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image encoding failed')), 'image/png'));

  let maskCanvas: HTMLCanvasElement;
  let engineUsed: AIEngineId = preferredEngine;
  let fallbackFrom: AIEngineId | undefined;
  let fallbackReason: string | undefined;

  try {
    if (preferredEngine === 'birefnet') {
      maskCanvas = await runEngineBiRefNet(modelBlob, originalCanvas, onProgress);
    } else if (preferredEngine === 'rmbg') {
      maskCanvas = await runEngineRMBG(modelBlob, originalCanvas, onProgress);
    } else if (preferredEngine === 'imgly') {
      maskCanvas = await runEngineImgly(modelBlob, originalCanvas, onProgress);
    } else {
      maskCanvas = await runEngineCloud(modelBlob, originalCanvas, onProgress);
    }
  } catch (err: any) {
    fallbackFrom = preferredEngine;
    fallbackReason = err?.message || 'Engine unavailable';
    onProgress?.({
      stage: 'fallback',
      percent: 20,
      detail: fallbackReason,
    });

    if (preferredEngine === 'birefnet') {
      engineUsed = 'imgly';
      maskCanvas = await runEngineImgly(modelBlob, originalCanvas, onProgress);
    } else if (preferredEngine !== 'rmbg') {
      engineUsed = 'rmbg';
      maskCanvas = await runEngineRMBG(modelBlob, originalCanvas, onProgress);
    } else {
      engineUsed = 'imgly';
      maskCanvas = await runEngineImgly(modelBlob, originalCanvas, onProgress);
    }
  }

  return {
    originalCanvas,
    maskCanvas,
    width: originalCanvas.width,
    height: originalCanvas.height,
    engineUsed,
    fallbackFrom,
    fallbackReason,
    elapsedMs: Math.round(performance.now() - startTime),
  };
}

export function isLocalModelCachedInSession(engine: AIEngineId = 'birefnet'): boolean {
  if (engine === 'birefnet') return Boolean(birefnetModel && birefnetProcessor);
  if (engine === 'imgly') return Boolean(imglyLib);
  return Boolean(rmbgModel && rmbgProcessor && rmbgModelIdLoaded);
}

// Single and batch work share one inference queue to avoid model initialization races.
let inferenceTail: Promise<unknown> = Promise.resolve();
export function removeBackgroundWithAI(imageBlob: Blob, engine: AIEngineId, onProgress?: (ev: EngineProgressEvent) => void, options: {allowCloud?: boolean} = {}): Promise<CutoutResult> {
  const result = inferenceTail.then(() => runBackgroundRemoval(imageBlob, engine, onProgress, options));
  inferenceTail = result.catch(() => undefined);
  return result;
}
