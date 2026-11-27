export const MASK_HISTORY_BUDGET = 64 * 1024 * 1024;

export function extractAlpha(data: Uint8ClampedArray): Uint8ClampedArray {
  const alpha = new Uint8ClampedArray(data.length / 4);
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
  return alpha;
}

export function restoreAlpha(alpha: Uint8ClampedArray, rgba: Uint8ClampedArray): void {
  for (let i = 0; i < alpha.length; i++) {
    rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = 255;
    rgba[i * 4 + 3] = alpha[i];
  }
}

export function appendMaskSnapshot(history: Uint8ClampedArray[], index: number, snapshot: Uint8ClampedArray): Uint8ClampedArray[] {
  const limit = Math.max(1, Math.min(20, Math.floor(MASK_HISTORY_BUDGET / Math.max(1, snapshot.byteLength))));
  return [...history.slice(0, index + 1), snapshot].slice(-limit);
}
