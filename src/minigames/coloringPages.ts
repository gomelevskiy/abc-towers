/**
 * Картинки-раскраски (§7.1): чистые данные без React. Поле 400×400.
 * Области — замкнутые пути SVG, рисуются по порядку: верхняя перекрывает нижнюю и принимает тап.
 * Детали (глаза, улыбки, верёвочки) — поверх, без касаний и без заливки цветом палитры.
 */

export const PAGE_IDS = ['castle', 'unicorn', 'dragon', 'rainbow', 'house', 'flower', 'gift', 'balloon', 'rocket', 'butterfly', 'fish', 'owl', 'sailboat', 'kite', 'snail', 'snowman'] as const;
export type PageId = (typeof PAGE_IDS)[number];

export interface Detail {
  d: string;
  /** true — залитая точка (глаз, ноздря), иначе — линия. */
  dot?: boolean;
}

export interface Page {
  id: PageId;
  regions: readonly string[];
  details: readonly Detail[];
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
const SKY = rect(10, 10, 380, 380, 36);
/** Трава внизу. */
const GROUND = 'M10 330 Q 200 290 390 330 V354 Q390 390 354 390 H46 Q10 390 10 354 Z';

const eye = (cx: number, cy: number, r = 7): Detail => ({ d: circle(cx, cy, r), dot: true });

export const PAGES: readonly Page[] = [
  {
    id: 'castle',
    regions: [
      SKY,
      GROUND,
      cloud(300, 60, 0.7),
      rect(165, 130, 70, 90, 4),
      poly(156, 134, 200, 58, 244, 134),
      rect(110, 190, 180, 145, 6),
      rect(66, 150, 74, 185, 6),
      rect(260, 150, 74, 185, 6),
      poly(58, 154, 103, 72, 148, 154),
      poly(252, 154, 297, 72, 342, 154),
      'M175 335 V285 A25 25 0 0 1 225 285 V335 Z',
      circle(103, 205, 16),
      circle(297, 205, 16),
      circle(200, 170, 14),
      poly(200, 22, 238, 32, 200, 44),
    ],
    details: [{ d: 'M200 58 V22' }],
  },
  {
    id: 'unicorn',
    regions: [
      SKY,
      'M10 335 H390 V354 Q390 390 354 390 H46 Q10 390 10 354 Z',
      'M104 222 C 48 196 38 276 72 306 C 80 276 96 258 112 252 Z',
      rect(113, 262, 32, 96, 15),
      rect(158, 268, 32, 92, 15),
      rect(214, 268, 32, 92, 15),
      rect(254, 262, 32, 96, 15),
      'M226 222 L 262 140 L 314 158 L 282 238 Z',
      ellipse(192, 240, 98, 58),
      ellipse(305, 150, 48, 37),
      ellipse(342, 166, 24, 20),
      poly(276, 122, 284, 90, 300, 118),
      'M298 118 L 318 58 L 328 124 Z',
      circle(270, 126, 19),
      circle(256, 158, 19),
      circle(246, 192, 19),
    ],
    details: [eye(318, 142), { d: 'M332 180 Q 342 186 354 178' }, eye(354, 162, 3)],
  },
  {
    id: 'dragon',
    regions: [
      SKY,
      GROUND,
      'M250 322 Q 340 344 352 262 L 368 236 L 336 250 Q 326 300 256 294 Z',
      'M140 232 L 66 166 L 88 230 L 58 252 L 132 272 Z',
      'M260 232 L 334 166 L 312 230 L 342 252 L 268 272 Z',
      ellipse(200, 276, 80, 76),
      ellipse(200, 292, 46, 54),
      ellipse(158, 352, 34, 16),
      ellipse(242, 352, 34, 16),
      ellipse(138, 266, 16, 28),
      ellipse(262, 266, 16, 28),
      poly(150, 102, 138, 54, 176, 90),
      poly(250, 102, 262, 54, 224, 90),
      circle(200, 140, 62),
      ellipse(200, 174, 38, 25),
    ],
    details: [
      eye(178, 128, 8),
      eye(222, 128, 8),
      eye(190, 168, 3),
      eye(210, 168, 3),
      { d: 'M184 184 Q 200 194 216 184' },
    ],
  },
  {
    id: 'rainbow',
    regions: [
      SKY,
      circle(330, 82, 40),
      arcBand(200, 320, 176, 148),
      arcBand(200, 320, 148, 120),
      arcBand(200, 320, 120, 92),
      arcBand(200, 320, 92, 64),
      arcBand(200, 320, 64, 36),
      'M10 340 H390 V354 Q390 390 354 390 H46 Q10 390 10 354 Z',
      cloud(66, 320, 0.9),
      cloud(334, 320, 0.9),
      cloud(110, 80, 0.6),
    ],
    details: [],
  },
  {
    id: 'house',
    regions: [
      SKY,
      GROUND,
      circle(70, 70, 32),
      rect(236, 112, 32, 70, 4),
      rect(108, 200, 184, 150, 4),
      poly(88, 208, 200, 108, 312, 208),
      rect(176, 268, 48, 82, 8),
      rect(124, 228, 42, 42, 6),
      rect(234, 228, 42, 42, 6),
      rect(334, 262, 20, 86, 6),
      circle(344, 236, 36),
      'M186 350 H214 L236 390 H164 Z',
    ],
    details: [eye(214, 312, 4)],
  },
  {
    id: 'flower',
    regions: [
      SKY,
      circle(62, 62, 28),
      rect(192, 196, 16, 132, 8),
      'M198 284 Q 140 238 112 284 Q 156 318 198 298 Z',
      'M202 264 Q 260 218 288 264 Q 244 298 202 278 Z',
      ...[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k * Math.PI) / 3 - Math.PI / 2;
        return circle(200 + 56 * Math.cos(a), 150 + 56 * Math.sin(a), 38);
      }),
      circle(200, 150, 36),
      poly(144, 334, 256, 334, 242, 386, 158, 386),
      rect(132, 314, 136, 28, 10),
    ],
    details: [eye(188, 144, 5), eye(212, 144, 5), { d: 'M188 160 Q 200 170 212 160' }],
  },
  {
    id: 'gift',
    regions: [
      SKY,
      circle(64, 84, 16),
      circle(336, 74, 14),
      circle(54, 300, 14),
      circle(346, 296, 16),
      rect(110, 200, 180, 164, 10),
      rect(94, 164, 212, 52, 10),
      rect(184, 164, 32, 200, 4),
      ellipse(162, 138, 40, 25),
      ellipse(238, 138, 40, 25),
      circle(200, 148, 17),
      circle(144, 252, 13),
      circle(256, 322, 13),
      circle(148, 326, 11),
      circle(254, 248, 11),
    ],
    details: [],
  },
  {
    id: 'balloon',
    regions: [
      SKY,
      cloud(76, 250, 0.8),
      cloud(326, 300, 0.8),
      'M200 40 C 262 40 302 88 302 144 C 302 200 244 230 216 252 H184 C 156 230 98 200 98 144 C 98 88 138 40 200 40 Z',
      'M200 40 C 150 70 140 200 190 252 H200 Z',
      'M200 40 C 250 70 260 200 210 252 H200 Z',
      'M200 40 C 180 80 178 200 196 252 H204 C 222 200 220 80 200 40 Z',
      rect(174, 292, 52, 42, 8),
    ],
    details: [{ d: 'M186 252 L 180 292' }, { d: 'M214 252 L 220 292' }],
  },
  {
    id: 'rocket',
    regions: [
      SKY, circle(77, 90, 35), circle(316, 224, 29),
      poly(320, 64, 328, 83, 348, 91, 328, 99, 320, 118, 312, 99, 292, 91, 312, 83),
      poly(68, 237, 76, 256, 95, 264, 76, 272, 68, 291, 60, 272, 41, 264, 60, 256),
      'M177 281 Q155 326 200 366 Q245 326 223 281 Z',
      'M190 294 Q179 320 200 342 Q221 320 210 294 Z',
      'M162 199 Q110 221 111 287 Q139 263 171 264 Z',
      'M238 199 Q290 221 289 287 Q261 263 229 264 Z',
      'M200 44 C149 92 139 170 160 264 H240 C261 170 251 92 200 44 Z',
      'M200 44 Q172 71 159 115 H241 Q228 71 200 44 Z',
      rect(160, 258, 80, 32, 8),
      circle(200, 171, 35), circle(200, 171, 23),
    ],
    details: [],
  },
  {
    id: 'butterfly',
    regions: [
      SKY, GROUND, circle(316, 66, 26),
      'M197 194 C160 109 48 55 44 147 C41 217 135 249 192 235 Z',
      'M203 194 C240 109 352 55 356 147 C359 217 265 249 208 235 Z',
      'M194 221 C129 197 65 225 83 284 C99 331 164 317 198 252 Z',
      'M206 221 C271 197 335 225 317 284 C301 331 236 317 202 252 Z',
      ellipse(103, 149, 31, 26), ellipse(297, 149, 31, 26),
      circle(131, 267, 21), circle(269, 267, 21),
      ellipse(200, 234, 16, 62),
      circle(200, 169, 23),
    ],
    details: [
      eye(193, 165, 3), eye(207, 165, 3),
      { d: 'M193 176 Q200 183 207 176' },
      { d: 'M190 149 Q184 125 171 127 M210 149 Q216 125 229 127' },
    ],
  },
  {
    id: 'fish',
    regions: [
      SKY,
      'M10 341 Q100 316 200 342 T390 341 V354 Q390 390 354 390 H46 Q10 390 10 354 Z',
      circle(75, 91, 23), circle(108, 48, 13), circle(56, 148, 12),
      'M269 195 Q329 179 351 144 Q363 189 340 214 Q362 242 351 282 Q321 254 269 236 Z',
      'M165 167 Q182 89 244 116 Q221 139 239 167 Z',
      'M204 250 Q239 276 221 298 Q188 284 170 255 Z',
      'M74 216 C102 146 230 129 292 215 C240 299 108 287 74 216 Z',
      'M122 167 Q153 213 125 265 Q89 247 74 216 Q90 185 122 167 Z',
      'M174 213 Q200 184 230 206 Q206 249 174 232 Z',
      circle(105, 200, 13),
      'M295 352 Q272 318 287 294 Q295 319 305 329 Q306 293 332 282 Q321 313 326 350 Z',
    ],
    details: [eye(101, 200, 5), { d: 'M84 227 Q95 234 103 227' }],
  },
  {
    id: 'owl',
    regions: [
      SKY, circle(313, 69, 31),
      'M51 329 Q200 301 349 310 L351 336 Q200 325 51 354 Z',
      ellipse(103, 298, 25, 14), ellipse(306, 289, 30, 15),
      ellipse(200, 220, 72, 84), ellipse(200, 242, 46, 49),
      'M143 195 Q108 219 134 272 Q153 256 151 213 Z',
      'M257 195 Q292 219 266 272 Q247 256 249 213 Z',
      'M132 141 L132 83 L168 110 Q200 96 232 110 L268 83 L268 141 C268 210 132 210 132 141 Z',
      circle(170, 147, 25), circle(230, 147, 25), poly(187, 157, 213, 157, 200, 179),
      ellipse(171, 303, 18, 10), ellipse(229, 303, 18, 10),
    ],
    details: [eye(173, 149, 8), eye(227, 149, 8), { d: 'M180 226 Q190 238 200 226 Q210 238 220 226 M190 247 Q200 259 210 247' }],
  },
  {
    id: 'sailboat',
    regions: [
      SKY, circle(315, 69, 34), cloud(74, 81, 0.65),
      'M10 294 Q68 274 126 294 T242 294 T390 294 V354 Q390 390 354 390 H46 Q10 390 10 354 Z',
      'M90 295 H310 L270 352 H130 Z',
      rect(82, 280, 236, 20, 7),
      rect(194, 89, 12, 193, 5),
      poly(208, 112, 208, 265, 322, 265),
      poly(190, 160, 190, 265, 103, 265),
      poly(204, 91, 254, 107, 204, 129),
      circle(200, 322, 15), circle(150, 324, 11), circle(250, 324, 11),
    ],
    details: [{ d: 'M33 337 Q53 324 73 337 M306 367 Q329 354 359 365' }],
  },
  {
    id: 'kite',
    regions: [
      SKY, GROUND, circle(308, 83, 33), cloud(78, 115, 0.65),
      poly(188, 58, 112, 146, 188, 146),
      poly(188, 58, 266, 146, 188, 146),
      poly(112, 146, 188, 146, 188, 241),
      poly(188, 146, 266, 146, 188, 241),
      poly(194, 273, 218, 278, 243, 264, 242, 292, 218, 285, 198, 300),
      poly(204, 326, 226, 324, 251, 308, 255, 337, 226, 332, 209, 353),
      ellipse(69, 342, 22, 12), circle(68, 332, 12),
    ],
    details: [{ d: 'M188 241 Q194 265 218 281 T226 328 Q244 353 235 375' }],
  },
  {
    id: 'snail',
    regions: [
      SKY, GROUND, circle(308, 75, 38), cloud(89, 88, 0.72),
      'M48 294 Q62 278 97 288 H218 Q247 287 260 263 L274 226 Q285 203 312 209 Q344 217 344 253 Q344 292 320 319 Q302 339 262 340 H86 Q52 340 48 294 Z',
      circle(160, 225, 77), circle(160, 225, 52), circle(160, 225, 26),
      circle(279, 196, 16), circle(326, 189, 16),
      ellipse(319, 266, 13, 9), ellipse(95, 360, 24, 9),
    ],
    details: [
      { d: 'M280 210 L287 220 M326 205 L319 216 M301 281 Q314 291 327 278' },
      eye(283, 198, 4), eye(330, 190, 4),
    ],
  },
  {
    id: 'snowman',
    regions: [
      SKY, GROUND, circle(74, 71, 27), cloud(308, 85, 0.66),
      poly(106, 256, 64, 224, 71, 215, 115, 244),
      poly(285, 249, 335, 219, 342, 229, 292, 263),
      ellipse(200, 266, 89, 79), circle(200, 162, 62),
      poly(200, 166, 242, 174, 200, 184),
      rect(146, 71, 108, 39, 7), rect(126, 104, 148, 18, 8),
      rect(143, 208, 114, 22, 10), rect(229, 229, 26, 50, 7),
      circle(200, 255, 9), circle(200, 286, 9), circle(200, 316, 9),
    ],
    details: [eye(179, 151, 6), eye(220, 151, 6), { d: 'M183 191 Q200 203 217 191' }],
  },
];

export const PAGE_NAMES: Record<PageId, string> = {
  castle: 'Замок', unicorn: 'Единорог', dragon: 'Дракончик', rainbow: 'Радуга',
  house: 'Домик', flower: 'Цветок', gift: 'Подарок', balloon: 'Воздушный шар',
  rocket: 'Ракета', butterfly: 'Бабочка', fish: 'Рыбка', owl: 'Сова',
  sailboat: 'Парусник', kite: 'Воздушный змей', snail: 'Улитка', snowman: 'Снеговик',
};

export const pageById = (id: PageId): Page => PAGES.find((p) => p.id === id)!;
