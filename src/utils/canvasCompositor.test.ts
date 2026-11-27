import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFilterString,
  computeSubjectPlacement,
  createDefaultStudioState,
  formatBytes,
  getTargetDimensions,
  hexToRgba,
} from './canvasCompositor';

test('getTargetDimensions returns exact preset resolutions', () => {
  assert.deepEqual(getTargetDimensions(2400, 1600, 'original'), { width: 2400, height: 1600 });
  assert.deepEqual(getTargetDimensions(2400, 1600, 'square'), { width: 1080, height: 1080 });
  assert.deepEqual(getTargetDimensions(2400, 1600, 'youtube'), { width: 1920, height: 1080 });
  assert.deepEqual(getTargetDimensions(2400, 1600, 'reels'), { width: 1080, height: 1920 });
  assert.deepEqual(getTargetDimensions(2400, 1600, 'passport'), { width: 1050, height: 1350 });
});

test('buildFilterString produces CSS filter strings accurately', () => {
  assert.equal(
    buildFilterString({ brightness: 100, contrast: 100, saturation: 100, warmth: 0 }),
    'none'
  );
  assert.equal(
    buildFilterString({ brightness: 120, contrast: 90, saturation: 110, warmth: 25 }),
    'brightness(120%) contrast(90%) saturate(110%) sepia(20%)'
  );
  assert.equal(
    buildFilterString({ brightness: 100, contrast: 100, saturation: 100, warmth: -20 }),
    'hue-rotate(-12deg)'
  );
});

test('hexToRgba converts 3-digit and 6-digit hex colors with alpha', () => {
  assert.equal(hexToRgba('#0D9488', 0.5), 'rgba(13, 148, 136, 0.5)');
  assert.equal(hexToRgba('#fff', 1), 'rgba(255, 255, 255, 1)');
});

test('formatBytes formats byte sizes cleanly', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(1048576 * 2.5), '2.50 MB');
});

test('computeSubjectPlacement centers subject and applies scale/offsets', () => {
  const rect = computeSubjectPlacement(1000, 1000, 2000, 1000, 1, 0, 0);
  assert.deepEqual(rect, { x: 500, y: 0, w: 1000, h: 1000 });
});

test('createDefaultStudioState initializes neutral studio defaults', () => {
  const st = createDefaultStudioState();
  assert.equal(st.background.type, 'transparent');
  assert.equal(st.aspectPreset, 'original');
  assert.equal(st.exportFormat, 'image/png');
  assert.equal(st.textLayers.length, 0);
});
