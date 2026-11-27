import test from 'node:test';
import assert from 'node:assert/strict';
import { storeCutout, restoreCutout } from './batchStorage';
import { CutoutResult, BatchItem } from '../types/studio';

test('stored batch results retain metadata and compressed mask without retaining canvases', async () => {
  const maskBlob = new Blob(['mask'], {type: 'image/png'});
  const result = { originalCanvas: {}, maskCanvas: {toBlob: (cb: (blob: Blob) => void) => cb(maskBlob)}, width: 4096, height: 3072, engineUsed: 'rmbg', elapsedMs: 10 } as unknown as CutoutResult;
  const stored = await storeCutout(result);
  assert.equal(stored.maskBlob, maskBlob);
  assert.equal(stored.width, 4096);
  assert.equal(stored.engineUsed, 'rmbg');
  assert.equal('originalCanvas' in stored, false);
  assert.equal('maskCanvas' in stored, false);
});

test('failed mask encoding is reported instead of storing an unusable result', async () => {
  const result = {maskCanvas: {toBlob: (cb: (blob: null) => void) => cb(null)}} as unknown as CutoutResult;
  await assert.rejects(storeCutout(result), /Failed to encode mask/);
});

test('unprocessed items cannot be opened as processed images', async () => {
  await assert.rejects(restoreCutout({} as BatchItem), /No processed image/);
});
