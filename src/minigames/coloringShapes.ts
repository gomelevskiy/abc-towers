export interface Detail {
  d: string;
  /** true — залитая точка (глаз, ноздря), иначе — линия. */
  dot?: boolean;
}

const n = (v: number) => Math.round(v * 10) / 10;

/** Эллипс как замкнутый путь из двух дуг. */
export function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  return `M${n(cx - rx)} ${n(cy)} A${rx} ${ry} 0 1 0 ${n(cx + rx)} ${n(cy)} A${rx} ${ry} 0 1 0 ${n(cx - rx)} ${n(cy)} Z`;
}

export const circle = (cx: number, cy: number, r: number): string => ellipse(cx, cy, r, r);

/** Скруглённый прямоугольник. */
export function rect(x: number, y: number, w: number, h: number, r = 0): string {
  const q = Math.min(r, w / 2, h / 2);
  if (q === 0) return `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
  return (
    `M${x + q} ${y} H${x + w - q} Q${x + w} ${y} ${x + w} ${y + q} V${y + h - q} Q${x + w} ${y + h} ${x + w - q} ${y + h} ` +
    `H${x + q} Q${x} ${y + h} ${x} ${y + h - q} V${y + q} Q${x} ${y} ${x + q} ${y} Z`
  );
}

/** Многоугольник по точкам [x, y, x, y, …]. */
export function poly(...xy: number[]): string {
  const pts: string[] = [];
  for (let i = 0; i < xy.length; i += 2) pts.push(`${xy[i]} ${xy[i + 1]}`);
  return `M${pts.join(' L')} Z`;
}

/** Верхняя половина кольца (полоса радуги) с центром (cx, cy). */
export function arcBand(cx: number, cy: number, outer: number, inner: number): string {
  return `M${cx - outer} ${cy} A${outer} ${outer} 0 0 1 ${cx + outer} ${cy} L${cx + inner} ${cy} A${inner} ${inner} 0 0 0 ${cx - inner} ${cy} Z`;
}

/** Один силуэт: внутри облачка нет линий, похожих на отдельные области. */
export function cloud(cx: number, cy: number, s = 1): string {
  const point = (x: number, y: number) => `${n(cx + x * s)} ${n(cy + y * s)}`;
  return `M${point(-37, 26)} C${point(-66, 26)} ${point(-67, -14)} ${point(-42, -20)}
    Q${point(-34, -22)} ${point(-26, -18)}
    C${point(-26, -52)} ${point(24, -60)} ${point(31, -21)}
    C${point(67, -28)} ${point(72, 26)} ${point(42, 26)} Z`;
}

/** Фон с рамкой — первая область каждой картинки. */
export const SKY = rect(10, 10, 380, 380, 36);
/** Трава внизу. */
export const GROUND = 'M10 330 Q 200 290 390 330 V354 Q390 390 354 390 H46 Q10 390 10 354 Z';

export const eye = (cx: number, cy: number, r = 7): Detail => ({ d: circle(cx, cy, r), dot: true });
