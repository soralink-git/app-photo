import test from 'node:test';
import assert from 'node:assert/strict';
import {BatchControl} from './batchControl';
test('pause holds the next image until resume', async () => {
  const control = new BatchControl(); control.pause();
  let nextStarted = false;
  const waiting = control.waitUntilReady().then(ready => {nextStarted = ready;});
  await Promise.resolve(); assert.equal(nextStarted, false);
  control.resume(); await waiting; assert.equal(nextStarted, true);
});
test('cancelling while paused wakes the queue without starting another image', async () => {
  const control = new BatchControl(); control.pause();
  const waiting = control.waitUntilReady(); control.cancel();
  assert.equal(await waiting, false); assert.equal(await control.waitUntilReady(), false);
});
test('a fresh run is independent from a cancelled run', async () => {
  const old = new BatchControl(); old.cancel();
  assert.equal(await new BatchControl().waitUntilReady(), true);
});
