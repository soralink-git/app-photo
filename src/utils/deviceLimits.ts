export function getImageDimensionLimit(memoryGB?: number, smallScreen = false): number {
  if (memoryGB !== undefined && memoryGB <= 2) return 1536;
  if (smallScreen || (memoryGB !== undefined && memoryGB <= 4)) return 2048;
  return 4096;
}
export function currentImageDimensionLimit(): number {
  const memory = typeof navigator === 'undefined' ? undefined : (navigator as Navigator & {deviceMemory?: number}).deviceMemory;
  const small = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
  return getImageDimensionLimit(memory, small);
}
