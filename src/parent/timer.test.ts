import { describe, expect, it, vi } from 'vitest';
import { sessionExpired } from './timer';

describe('sessionExpired', () => {
  it('is never expired when the timer is off', () => {
    expect(sessionExpired(0, 0, 1e12)).toBe(false);
  });

  it('expires exactly at the limit', () => {
    expect(sessionExpired(1000, 10, 1000 + 10 * 60_000 - 1)).toBe(false);
    expect(sessionExpired(1000, 10, 1000 + 10 * 60_000)).toBe(true);
    expect(sessionExpired(0, 20, 15 * 60_000)).toBe(false);
  });

  it('works with a faked clock', () => {
    vi.useFakeTimers();
    const started = Date.now();
    vi.advanceTimersByTime(14 * 60_000);
    expect(sessionExpired(started, 15, Date.now())).toBe(false);
    vi.advanceTimersByTime(60_000);
    expect(sessionExpired(started, 15, Date.now())).toBe(true);
    vi.useRealTimers();
  });
});
