export const SESSION_START_KEY = 'pony-abc/session-start';

export function loadSessionStart(now: number): number {
  try {
    const start = Number(window.sessionStorage.getItem(SESSION_START_KEY));
    if (Number.isFinite(start) && start > 0 && start <= now) return start;
  } catch {
    // When storage is unavailable, the current page can still time the session.
  }
  return now;
}

export function storeSessionStart(startedAt: number): void {
  try {
    window.sessionStorage.setItem(SESSION_START_KEY, String(startedAt));
  } catch {
    // The timer continues to run in memory.
  }
}

export function remainingSessionMs(startedAt: number, timerMin: number, now: number): number | null {
  return timerMin > 0 ? Math.max(0, startedAt + timerMin * 60_000 - now) : null;
}

export function sessionExpired(startedAt: number, timerMin: number, now: number): boolean {
  return remainingSessionMs(startedAt, timerMin, now) === 0;
}
