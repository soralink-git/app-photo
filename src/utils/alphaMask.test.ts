import test from 'node:test';
import assert from 'node:assert/strict';
import {logitsToMaskPixels} from './alphaMask';
test('BiRefNet logits become transparent, partial and opaque alpha through sigmoid', () => {
  assert.deepEqual([...logitsToMaskPixels([-1000, 0, 1000])], [255,255,255,0,255,255,255,128,255,255,255,255]);
});
test('mask alpha preserves uncertain edges rather than thresholding them', () => {
  const pixels=logitsToMaskPixels([-2, -1, 1, 2]);
  assert.deepEqual([pixels[3],pixels[7],pixels[11],pixels[15]], [30,69,186,225]);
});
test('invalid model output is reported rather than exported as an empty mask', () => assert.throws(()=>logitsToMaskPixels([NaN]), /Invalid mask/));
