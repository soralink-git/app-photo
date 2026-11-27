/** Pause/cancel are cooperative: the current inference finishes before the next image is considered. */
export class BatchControl {
  paused = false;
  cancelled = false;
  private wake: (() => void) | null = null;
  pause(): void { this.paused = true; }
  resume(): void { this.paused = false; this.wake?.(); this.wake = null; }
  cancel(): void { this.cancelled = true; this.resume(); }
  async waitUntilReady(): Promise<boolean> {
    while (this.paused && !this.cancelled) await new Promise<void>(resolve => { this.wake = resolve; });
    return !this.cancelled;
  }
}
