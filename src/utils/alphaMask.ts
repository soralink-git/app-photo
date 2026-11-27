/** BiRefNet returns logits, not probabilities: apply sigmoid before encoding alpha. */
export function logitsToMaskPixels(logits: ArrayLike<number>): Uint8ClampedArray<ArrayBuffer> {
  const pixels = new Uint8ClampedArray(logits.length * 4);
  for (let i = 0; i < logits.length; i++) {
    const logit = logits[i];
    if (Number.isNaN(logit)) throw new Error('Invalid mask prediction');
    const offset = i * 4;
    pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = 255;
    pixels[offset + 3] = Math.round(255 / (1 + Math.exp(-logit)));
  }
  return pixels;
}
