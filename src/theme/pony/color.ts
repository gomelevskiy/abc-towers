/** Оттенки для мягкой мультяшной заливки: обводка — тёмный тон того же цвета, блики — светлый (не чёрный). */

type Hsl = { h: number; s: number; l: number };

function toHsl(hex: string): Hsl {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s, l };
}

function toHex({ h, s, l }: Hsl): string {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return `#${[f(0), f(8), f(4)]
    .map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0'))
    .join('')}`;
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Тот же цвет с другой светлотой (0..1) и, по желанию, насыщенностью. */
export function tone(hex: string, l: number, s?: number): string {
  const c = toHsl(hex);
  return toHex({ h: c.h, s: clamp(s ?? c.s), l: clamp(l) });
}

/** Сдвиг оттенка по кругу — соседние цвета радужной гривы. */
export function shiftHue(hex: string, deg: number, l?: number): string {
  const c = toHsl(hex);
  return toHex({ h: (c.h + deg + 360) % 360, s: c.s, l: clamp(l ?? c.l) });
}

/** Смешивание двух цветов: t = 0 — первый, 1 — второй. */
export function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) => {
    const va = (pa >> shift) & 255;
    const vb = (pb >> shift) & 255;
    return Math.round(va + (vb - va) * t)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

/** Мягкая обводка: тёмный насыщенный тон цвета вместо чёрной линии. */
export const outlineOf = (hex: string): string => {
  const c = toHsl(hex);
  // Жёлтый в тени уходит в янтарь, а не в оливковый.
  const h = c.h >= 40 && c.h <= 80 ? c.h - 20 : c.h;
  return toHex({ h, s: clamp(Math.max(c.s, 0.45) * 0.75), l: 0.42 });
};

/** Оттенок цвета в градусах (0..360) — чтобы подбирать непохожие пряди радужной гривы. */
export const hueOf = (hex: string): number => toHsl(hex).h;

/** Светлота цвета (0..1) — для проверок контраста частей дракончика. */
export const lightOf = (hex: string): number => toHsl(hex).l;
