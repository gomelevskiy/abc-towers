/** Таймер сессии: время вышло? Отсчёт хранится в памяти, не в сохранении; 0 — таймер выключен. */
export function sessionExpired(startedAt: number, timerMin: number, now: number): boolean {
  return timerMin > 0 && now - startedAt >= timerMin * 60_000;
}
