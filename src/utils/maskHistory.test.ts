import test from 'node:test';
import assert from 'node:assert/strict';
import { extractAlpha, restoreAlpha, appendMaskSnapshot, MASK_HISTORY_BUDGET } from './maskHistory';

test('alpha history preserves transparent, partial, and opaque pixels exactly', () => {
  const rgba = new Uint8ClampedArray([12, 22, 33, 0, 45, 56, 67, 128, 78, 89, 90, 255]);
  const alpha = extractAlpha(rgba);
  assert.deepEqual([...alpha], [0, 128, 255]);
  const restored = new Uint8ClampedArray(rgba.length);
  restoreAlpha(alpha, restored);
  assert.deepEqual([...restored], [255,255,255,0,255,255,255,128,255,255,255,255]);
});

test('painting after undo discards redo history', () => {
  const first = new Uint8ClampedArray([1]);
  const redo = new Uint8ClampedArray([2]);
  const branch = new Uint8ClampedArray([3]);
  assert.deepEqual(appendMaskSnapshot([first, redo], 0, branch), [first, branch]);
});

test('4K mask history stays within 64 MiB and keeps the newest snapshot', () => {
  const old = new Uint8ClampedArray(4096 * 4096);
  const newest = new Uint8ClampedArray(old.length);
  const history = appendMaskSnapshot([old, old, old, old], 3, newest);
  assert.equal(history.length, 4);
  assert.ok(history.reduce((sum, item) => sum + item.byteLength, 0) <= MASK_HISTORY_BUDGET);
  assert.equal(history.at(-1), newest);
});
