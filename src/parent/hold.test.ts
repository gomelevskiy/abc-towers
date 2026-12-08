import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHold } from './hold';

describe('hold', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('fires only after the full hold', () => {
    const done = vi.fn();
    const h = createHold(3000, done);
    h.start();
    vi.advanceTimersByTime(2999);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('cancel resets, and the next hold starts from zero', () => {
    const done = vi.fn();
    const h = createHold(3000, done);
    h.start();
    vi.advanceTimersByTime(2000);
    h.cancel();
    vi.advanceTimersByTime(5000);
    expect(done).not.toHaveBeenCalled();
    h.start();
    vi.advanceTimersByTime(2999);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('a repeated start does not fire twice', () => {
    const done = vi.fn();
    const h = createHold(1000, done);
    h.start();
    h.start();
    vi.advanceTimersByTime(5000);
    expect(done).toHaveBeenCalledTimes(1);
  });
});
