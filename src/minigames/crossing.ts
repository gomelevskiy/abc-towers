/**
 * «Переправа» (§7.1): волк, коза и капуста для 5 лет. Чистая логика без React.
 * Лодкой всегда правит герой; в лодке место для него и одного груза. Нельзя оставить на берегу без героя
 * того, кто тянется к другому (волк → коза, коза → капуста). Такой ход отменяется — никого не съедают.
 */

export const CHARACTERS = ['wolf', 'goat', 'cabbage', 'fox', 'chick', 'grain'] as const;
export type Character = (typeof CHARACTERS)[number];
export type Side = 'L' | 'R';

/** [кто тянется, к кому]. */
export type Rule = readonly [Character, Character];

export interface CrossLevel {
  id: string;
  /** Персонажи сверху вниз на берегу; место на берегу у каждого своё. */
  cast: readonly Character[];
  rules: readonly Rule[];
  /** Кто уже ждёт на правом берегу в начале задания. */
  startRight?: readonly Character[];
  /** Строка для взрослого (без имени героя). */
  hint: string;
}

export const CROSS_LEVELS: readonly CrossLevel[] = [
  { id: 'wolf-cabbage', cast: ['wolf', 'cabbage'], rules: [], hint: 'Перевези всех на правый берег. В лодке, кроме героя, помещается только один.' },
  { id: 'goat-cabbage', cast: ['goat', 'cabbage'], rules: [['goat', 'cabbage']], hint: 'Нельзя оставлять козу с капустой без присмотра.' },
  {
    id: 'classic',
    cast: ['wolf', 'goat', 'cabbage'],
    rules: [
      ['wolf', 'goat'],
      ['goat', 'cabbage'],
    ],
    hint: 'Нельзя оставлять волка с козой и козу с капустой без присмотра.',
  },
  {
    id: 'fox',
    cast: ['fox', 'chick', 'grain'],
    rules: [
      ['fox', 'chick'],
      ['chick', 'grain'],
    ],
    hint: 'Нельзя оставлять лису с цыплёнком и цыплёнка с зерном без присмотра.',
  },
  {
    id: 'fox-cabbage',
    cast: ['fox', 'chick', 'cabbage'],
    rules: [['fox', 'chick']],
    hint: 'Лису и цыплёнка нельзя оставлять вместе без присмотра. Капуста может ждать с любым из них.',
  },
  {
    id: 'wolf-across',
    cast: ['wolf', 'goat', 'cabbage'],
    rules: [['wolf', 'goat'], ['goat', 'cabbage']],
    startRight: ['wolf'],
    hint: 'Волк уже на другом берегу. Нельзя оставлять его с козой, а козу — с капустой без присмотра.',
  },
];

/** Первые два задания знакомят с лодкой, затем повторяются задания с тремя пассажирами. */
export function crossLevelOf(round: number): CrossLevel {
  if (round < CROSS_LEVELS.length) return CROSS_LEVELS[Math.max(0, round)];
  return CROSS_LEVELS[2 + (round - CROSS_LEVELS.length) % (CROSS_LEVELS.length - 2)];
}

export interface CrossState {
  /** Берег каждого персонажа уровня; груз в лодке числится на берегу лодки. */
  at: Partial<Record<Character, Side>>;
  /** Берег лодки (и героя). */
  boat: Side;
  /** Кто сидит в лодке. */
  cargo: Character | null;
}

export const other = (side: Side): Side => (side === 'L' ? 'R' : 'L');

export function initialState(level: CrossLevel): CrossState {
  return { at: Object.fromEntries(level.cast.map((c) => [c, level.startRight?.includes(c) ? 'R' : 'L'])), boat: 'L', cargo: null };
}

export const isGoal = (level: CrossLevel, state: CrossState): boolean => level.cast.every((c) => state.at[c] === 'R');

/**
 * Поле не нажимается: идёт анимация (лодка плывёт, конфликт, победа) или все уже на том берегу —
 * до карточки победы лодка не уплывает обратно и конфликт под карточкой не показывается.
 */
export const locked = (level: CrossLevel, state: CrossState, animating: boolean): boolean => animating || isGoal(level, state);

/** Кто на берегу (без того, кто сидит в лодке). */
export const onShore = (level: CrossLevel, state: CrossState, side: Side): Character[] =>
  level.cast.filter((c) => state.at[c] === side && c !== state.cargo);

/** Правило, нарушенное среди этих персонажей без героя, или null. */
export function conflictAmong(level: CrossLevel, group: readonly Character[]): Rule | null {
  return level.rules.find(([a, b]) => group.includes(a) && group.includes(b)) ?? null;
}

/** Посадить персонажа с берега лодки; если место занято — сидящий выходит. Нельзя — null. */
export function load(level: CrossLevel, state: CrossState, who: Character): CrossState | null {
  if (!level.cast.includes(who) || state.at[who] !== state.boat || state.cargo === who) return null;
  return { ...state, cargo: who };
}

export const unload = (state: CrossState): CrossState => ({ ...state, cargo: null });

export type SailResult =
  | { ok: true; state: CrossState }
  /** Отменено: на берегу, который лодка оставляет, rule[0] тянется к rule[1]. */
  | { ok: false; rule: Rule; side: Side };

/** Отплыть: груз по прибытии сходит на берег. Если оставляемый берег ссорится — ход отменяется. */
export function sail(level: CrossLevel, state: CrossState): SailResult {
  const rule = conflictAmong(level, onShore(level, state, state.boat));
  if (rule) return { ok: false, rule, side: state.boat };
  const boat = other(state.boat);
  const at = state.cargo ? { ...state.at, [state.cargo]: boat } : state.at;
  return { ok: true, state: { at, boat, cargo: null } };
}

/** Переправа солвера: кого везти (null — плыть одному). */
export type Crossing = Character | null;

const keyOf = (level: CrossLevel, state: CrossState) => state.boat + level.cast.map((c) => state.at[c]).join('');

/** Кратчайшее решение из положения (кто сидит в лодке, не важно); [] — уже решено, null — решения нет. */
export function solve(level: CrossLevel, from: CrossState): Crossing[] | null {
  const start: CrossState = { ...from, cargo: null };
  if (isGoal(level, start)) return [];
  const seen = new Set([keyOf(level, start)]);
  const queue: { state: CrossState; path: Crossing[] }[] = [{ state: start, path: [] }];
  for (let i = 0; i < queue.length; i++) {
    const { state, path } = queue[i];
    const options: Crossing[] = [null, ...level.cast.filter((c) => state.at[c] === state.boat)];
    for (const cargo of options) {
      const r = sail(level, { ...state, cargo });
      if (!r.ok) continue;
      const key = keyOf(level, r.state);
      if (seen.has(key)) continue;
      seen.add(key);
      const next = [...path, cargo];
      if (isGoal(level, r.state)) return next;
      queue.push({ state: r.state, path: next });
    }
  }
  return null;
}

/** Подсказка 💡: что сделать сейчас — посадить, высадить или плыть. null — уже решено. */
export type CrossHint = { kind: 'load'; who: Character } | { kind: 'unload' } | { kind: 'sail' };

export function hint(level: CrossLevel, state: CrossState): CrossHint | null {
  const plan = solve(level, state);
  if (!plan || plan.length === 0) return null;
  const want = plan[0];
  if (want === state.cargo) return { kind: 'sail' };
  if (want === null) return { kind: 'unload' };
  return { kind: 'load', who: want };
}

/** Применить подсказку (для тестов и проверки, что 💡 ведёт к цели). */
export function applyHint(level: CrossLevel, state: CrossState, h: CrossHint): CrossState {
  if (h.kind === 'unload') return unload(state);
  if (h.kind === 'load') return load(level, state, h.who) ?? state;
  const r = sail(level, state);
  return r.ok ? r.state : state;
}
