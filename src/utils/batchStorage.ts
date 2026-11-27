import { BatchItem, CutoutResult, StoredCutout } from '../types/studio';
import { loadBlobToCanvas } from '../services/aiBgEngine';

export async function storeCutout(result: CutoutResult): Promise<StoredCutout> {
  const maskBlob = await new Promise<Blob>((resolve, reject) => {
    result.maskCanvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Failed to encode mask')), 'image/png');
  });
  const { originalCanvas, maskCanvas, ...metadata } = result;
  return { ...metadata, maskBlob };
}

export async function restoreCutout(item: BatchItem): Promise<CutoutResult> {
  if (!item.cutout) throw new Error('No processed image available');
  const { maskBlob, ...metadata } = item.cutout;
  // Decode sequentially to avoid concurrent temporary full-resolution buffers.
  const originalCanvas = await loadBlobToCanvas(item.file, Math.max(metadata.width, metadata.height));
  const maskCanvas = await loadBlobToCanvas(maskBlob, Math.max(metadata.width, metadata.height));
  return { ...metadata, originalCanvas, maskCanvas };
}
