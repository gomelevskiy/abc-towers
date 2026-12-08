import { describe, it, expect, afterEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { App } from './App';
import { SAVE_KEY, load, persist, type KV, type SaveData } from '../storage/save';
import { newPet } from '../pet/pet';
import { LEVELS } from '../content/levels';
import { finishLevel, giftShown, resetProgress } from '../storage/progress';

/**
 * App целиком (серверный рендер — DOM-окружения в проекте нет): какой экран после загрузки с данным сохранением.
 * Перехват кнопок после победы проверяется на чистой route (flow.test.ts), App вызывает её на каждую навигацию.
 */
function memory(): KV & { data: Record<string, string> } {
  const data: Record<string, string> = {};
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
}

const g = globalThis as { window?: unknown };
afterEach(() => delete g.window);

function boot(kv: KV): string {
  g.window = { localStorage: kv };
  return renderToStaticMarkup(<App />);
}

/** Район 1 пройден, кроме последнего уровня. */
const almost = (): SaveData => ({
  version: 5,
  levels: Object.fromEntries(LEVELS.filter((l) => l.district === 1).slice(0, -1).map((l) => [l.id, 2])),
  pet: newPet('pink'),
  settings: { timerMin: 0, unlockAll: false, parentHints: true, jingles: true },
});
const last = LEVELS.filter((l) => l.district === 1).at(-1)!.id;

describe('App: подарок переживает перезагрузку (§7.3)', () => {
  it('победа на последнем уровне района, перезагрузка до кнопки — после загрузки подарок', () => {
    const kv = memory();
    persist(finishLevel(LEVELS, almost(), last, 3, 0), kv);
    const html = boot(kv);
    expect(html).toContain('gift__box');
    // Повторная загрузка с тем же localStorage — подарок всё ещё ждёт (он убирается только после показа).
    expect(boot(kv)).toContain('gift__box');
    expect(load(kv).pet?.giftPending).toBe('beanie');
  });

  it('показанный подарок после перезагрузки не повторяется — карта', () => {
    const kv = memory();
    persist(giftShown(finishLevel(LEVELS, almost(), last, 3, 0)), kv);
    const html = boot(kv);
    expect(html).not.toContain('gift__box');
    expect(html).toContain('class="map"');
  });

  it('переигровка пройденного района и «все уровни» подарка не оставляют', () => {
    const kv = memory();
    const done = finishLevel(LEVELS, almost(), last, 1, 0);
    persist(finishLevel(LEVELS, giftShown(done), last, 3, 0), kv);
    expect(boot(kv)).not.toContain('gift__box');
    const all = almost();
    persist(finishLevel(LEVELS, { ...all, settings: { ...all.settings, unlockAll: true } }, last, 3, 0), kv);
    expect(boot(kv)).not.toContain('gift__box');
  });

  it('сброс прогресса убирает неполученный подарок — снова выбор яйца', () => {
    const kv = memory();
    persist(resetProgress(finishLevel(LEVELS, almost(), last, 3, 0)), kv);
    const html = boot(kv);
    expect(html).not.toContain('gift__box');
    expect(html).toContain('class="eggs"');
    expect(JSON.parse(kv.data[SAVE_KEY]).pet).toBeNull();
  });
});
