import { hueOf, lightOf, mix, outlineOf, shiftHue, tone } from './color';
import type { PonyColors } from './Pony';

/** Краски дракончика (§7.2): чешуя — цвет питомца, брюшко кремовое, рожки персиковые. */
export interface DragonPaint {
  /** Основной тон чешуи. */
  scale: string;
  light: string;
  shade: string;
  /** Дальние лапки и крыло — чуть темнее. */
  far: string;
  /** Гребешки по спине и хвосту. */
  crest: string;
  line: string;
  belly: string;
  bellyShade: string;
  bellyLine: string;
  horn: string;
  hornLight: string;
  hornDeep: string;
  hornLine: string;
  /** Перепонка крыла. */
  wing: string;
}

/** Кремовое брюшко и персиковые рожки — как на референсе. */
const CREAM = '#ffeec8';
const PEACH = '#fdbb85';

const gap = (a: string, b: string) => {
  const d = Math.abs(hueOf(a) - hueOf(b)) % 360;
  return Math.min(d, 360 - d);
};
const readable = (part: string, scale: string) => gap(part, scale) >= 25 || Math.abs(lightOf(part) - lightOf(scale)) >= 0.12;

export function dragonColors(colors: PonyColors): DragonPaint {
  const h = hueOf(colors.body);
  // Тёплые пастели (солнечный, персиковый) в среднем тоне блёклые — им насыщенности больше.
  const warm = h >= 15 && h <= 75;
  const scale = tone(colors.body, warm ? 0.7 : 0.72, warm ? 0.78 : 0.5);
  // Тень уходит в холодный соседний оттенок, как на референсе (мятный → голубоватый низ).
  const shade = shiftHue(tone(scale, lightOf(scale) - 0.1), warm ? -8 : 14);
  // Персиковые рожки на персиковой чешуе не видны — тогда рожки цвета гривы.
  const horn = readable(PEACH, scale) ? PEACH : tone(colors.mane, 0.76, 0.85);
  const belly = readable(CREAM, scale) ? CREAM : mix(CREAM, '#ffffff', 0.5);
  return {
    scale,
    light: mix(scale, '#ffffff', 0.5),
    shade,
    far: mix(shade, outlineOf(scale), 0.15),
    crest: tone(scale, lightOf(scale) - 0.06),
    line: mix(outlineOf(scale), '#2f3f5f', 0.25),
    belly,
    bellyShade: mix(belly, '#f2b77a', 0.45),
    bellyLine: mix(belly, '#c9804a', 0.6),
    horn,
    hornLight: mix(horn, '#ffffff', 0.55),
    hornDeep: mix(horn, '#d9773f', 0.35),
    hornLine: mix(horn, '#9a4f2a', 0.6),
    wing: mix(scale, '#ffffff', 0.4),
  };
}
