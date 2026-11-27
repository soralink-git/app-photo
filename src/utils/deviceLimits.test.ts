import test from 'node:test';
import assert from 'node:assert/strict';
import {getImageDimensionLimit} from './deviceLimits';
test('low-memory devices use 1536px even with a large screen', () => assert.equal(getImageDimensionLimit(2, false), 1536));
test('mobile or medium-memory devices use 2048px', () => {
  assert.equal(getImageDimensionLimit(undefined, true), 2048);
  assert.equal(getImageDimensionLimit(4, false), 2048);
});
test('desktop preserves 4K when memory is sufficient or unknown', () => {
  assert.equal(getImageDimensionLimit(8, false), 4096);
  assert.equal(getImageDimensionLimit(undefined, false), 4096);
});
