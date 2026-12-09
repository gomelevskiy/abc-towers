import { describe, expect, it, vi } from 'vitest';
import { remainingSessionMs, sessionExpired } from './timer';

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

it('reports remaining time for a 20-minute session and stops at zero', () => {
  const started = 1000;
  expect(remainingSessionMs(started, 20, started)).toBe(1_200_000);
  expect(remainingSessionMs(started, 20, started + 1_199_999)).toBe(1);
  expect(remainingSessionMs(started, 20, started + 1_200_000)).toBe(0);
  expect(remainingSessionMs(started, 20, started + 1_200_001)).toBe(0);
  expect(remainingSessionMs(started, 0, started + 1_200_001)).toBeNull();
});
