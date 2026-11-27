import { CutoutResult, StudioState } from '../types/studio';
import { loadBlobToCanvas } from '../services/aiBgEngine';

interface SavedProject {
  version: 1;
  name: string;
  savedAt: number;
  original: Blob;
  mask: Blob;
  background: Blob | null;
  state: StudioState;
  metadata: Omit<CutoutResult, 'originalCanvas' | 'maskCanvas'>;
}
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('noorcut-projects', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('projects');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Project storage is blocked by another tab'));
  });
}
export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image encoding failed')), 'image/png'));
}
export async function saveProject(name: string, result: CutoutResult, mask: HTMLCanvasElement, state: StudioState): Promise<void> {
  const original = await canvasToPng(result.originalCanvas);
  const alpha = await canvasToPng(mask);
  let background: Blob | null = null;
  if (state.background.customImageUrl) {
    const response = await fetch(state.background.customImageUrl);
    if (!response.ok) throw new Error('Background image unavailable');
    background = await response.blob();
  }
  const { originalCanvas, maskCanvas, ...metadata } = result;
  const project: SavedProject = { version: 1, name, savedAt: Date.now(), original, mask: alpha, background,
    state: { ...state, background: { ...state.background, customImageEl: null, customImageUrl: null } }, metadata };
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('projects', 'readwrite');
      tx.objectStore('projects').put(project, 'current');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Project save aborted'));
    });
  } finally { db.close(); }
}
export async function loadProject(): Promise<{ name: string; original: Blob; cutout: CutoutResult; state: StudioState } | null> {
  const db = await openDatabase();
  let saved: SavedProject | undefined;
  try {
    saved = await new Promise((resolve, reject) => {
      const request = db.transaction('projects').objectStore('projects').get('current');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally { db.close(); }
  if (!saved) return null;
  if (saved.version !== 1 || !(saved.original instanceof Blob) || !(saved.mask instanceof Blob)) throw new Error('Unsupported project');
  const originalCanvas = await loadBlobToCanvas(saved.original, 4096);
  const maskCanvas = await loadBlobToCanvas(saved.mask, 4096);
  if (maskCanvas.width !== originalCanvas.width || maskCanvas.height !== originalCanvas.height) throw new Error('Invalid project mask');
  const state = saved.state;
  if (saved.background) {
    const url = URL.createObjectURL(saved.background);
    const img = new Image();
    img.src = url;
    try { await img.decode(); } catch (err) { URL.revokeObjectURL(url); throw err; }
    state.background = { ...state.background, customImageUrl: url, customImageEl: img };
  }
  return { name: saved.name, original: saved.original, cutout: { ...saved.metadata, width: originalCanvas.width, height: originalCanvas.height, originalCanvas, maskCanvas }, state };
}
