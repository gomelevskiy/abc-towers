import type { Block } from './program';

export type Dir = 'up' | 'down' | 'left' | 'right';

/** Карточка колоды «корзинки карточек» (§4.8): стрелка или 🔁. */
export type DeckCard = Dir | 'repeat';

export interface Cell {
  x: number;
  y: number;
}

/** Цвет цветочка для заданий «продолжи узор» (§4.4). */
export type Color = 'red' | 'blue' | 'yellow';

export type Item =
  | { kind: 'letter'; at: Cell; letter: string }
  | { kind: 'picture'; at: Cell; letter: string }
  | { kind: 'apple'; at: Cell }
  | { kind: 'flower'; at: Cell; color: Color }
  | { kind: 'key'; at: Cell }
  /** Плашка-склад со слогом «ЛУ» (§4.5). */
  | { kind: 'syllable'; at: Cell; syllable: string }
  /** Ягодка с 1–3 точками для «собери по порядку» (§4.8). */
  | { kind: 'berry'; at: Cell; dots: number }
  /** Туннель-арка: путь обязан пройти через неё, иначе замок не откроется (§4.8). Сама с поля не исчезает. */
  | { kind: 'arch'; at: Cell }
  /** Цифра 1–5 с таким же числом точек — «счётная поляна» (§4.9). */
  | { kind: 'digit'; at: Cell; n: number }
  /** Корзинка с 1–5 яблоками (без цифр) — «больше / меньше / столько же» (§4.9). */
  | { kind: 'basket'; at: Cell; apples: number };

/** Какую корзинку искать (§4.9): где яблок больше, меньше или столько же, сколько в образце. */
export type CompareMode = 'more' | 'less' | 'same';

export type Task =
  | { type: 'reach' }
  | { type: 'deliverLetter'; letter: string }
  | { type: 'firstSound'; letter: string }
  | { type: 'buildWord'; word: string }
  | { type: 'countApples'; count: number }
  /** colors — весь узор; последний цвет над замком показан «?», его надо догадаться взять. */
  | { type: 'pattern'; colors: Color[] }
  /** «Принеси слог»: согласная, потом гласная, без лишних букв (§4.5). */
  | { type: 'syllable'; syllable: string }
  /** «Прочитай слово»: плашки-склады по порядку; картинка слова — в контенте (§4.5). */
  | { type: 'readWord'; syllables: string[] }
  /** «Собери по порядку»: ягодки с 1, 2, … count точками, по возрастанию, без лишних (§4.8). */
  | { type: 'collectInOrder'; count: number }
  /**
   * «Цифры по порядку» (§4.9): собрать цифры ряда row ровно в его порядке (1-2-3, обратный счёт 3-2-1).
   * gap — пропущенная цифра ряда: собрать надо только её (на значке на её месте «?»).
   */
  | { type: 'digitOrder'; row: number[]; gap?: number }
  /**
   * «Больше / меньше / столько же» (§4.9): пройти ровно через одну корзинку — ту, где apples яблок.
   * Что это максимум / минимум / равная образцу корзинка на поле — правило контента (тест уровней).
   */
  | { type: 'compare'; mode: CompareMode; apples: number };

export interface Level {
  id: string;
  district: number;
  cols: number;
  rows: number;
  start: Cell;
  castle: Cell;
  obstacles: Cell[];
  items: Item[];
  task: Task;
  /** Ворота замка закрыты: без ключика 🔑 задание не засчитывается (§4.2). */
  locked?: boolean;
  /** На уровне доступен блок 🔁 (§3.4). */
  allowRepeat?: boolean;
  /** «Почини дорожку»: готовая дорожка с одной неверной стрелкой (§4.3). */
  preset?: Dir[];
  /** «Угадай-поляна»: программа дана, ребёнок её читает (§4.7). */
  quiz?: Quiz;
  /** «Корзинка карточек»: вместо пульта — ограниченный набор карточек (§4.8). */
  deck?: DeckCard[];
  /**
   * «Шагомер» (§4.10): стрелка пульта открывает панель чисел 1–5, в ленту ложится карточка «стрелка с числом»
   * (n шагов подряд), звёзды — за число карточек.
   */
  stepCounts?: boolean;
  /**
   * «Волшебная коробка» (§4.11): под главной лентой — коробка-подпрограмма; карточка 🎁 в ленте выполняет её стрелки.
   */
  box?: GiftBox;
  /**
   * «Если-поляна» (§4.12): речка, цветы-кнопки и мосты, камни и ямы или окрашенные клетки с правилами.
   * Задание района — только «дойти до замка».
   */
  meadow?: Meadow;
}

/** Цвет «Если-поляны» (§4.12): цветок-кнопка и её мост, окрашенная клетка и её правило. */
export type Paint = 'red' | 'blue';

export interface Painted {
  at: Cell;
  color: Paint;
}

/** «Если-поляна» (§4.12). */
export interface Meadow {
  /** Клетки речки. Они же лежат в `obstacles` (для редактора — стена), но рисуются водой. */
  water?: Cell[];
  /** Цветок-кнопка: герой наступил — мосты того же цвета опускаются. */
  flowers?: Painted[];
  /** Мост через речку: поднят, пока герой не наступил на цветок его цвета. */
  bridges?: Painted[];
  /** Камни: шаг на камень толкает его на клетку дальше. */
  stones?: Cell[];
  /** Ямы: пустая — как вода; камень в яме — мостик. */
  pits?: Cell[];
  /** Окрашенные клетки: уровень правил «если» вместо ленты стрелок. */
  paint?: Painted[];
}

/** Карточка главной ленты, заданная уровнем: стрелка или 🎁. */
export type MainCard = Dir | 'gift';

/** «Волшебная коробка» (§4.11). */
export interface GiftBox {
  /** Сколько стрелок помещается в коробку (2–4). */
  size: number;
  /** Коробка дана и закрыта: ребёнок кладёт 🎁 (и стрелки) в главную ленту. */
  fixed?: Dir[];
  /** Главная лента дана и закрыта: ребёнок наполняет коробку. */
  main?: MainCard[];
}

/**
 * «Угадай-поляна» (§4.7). predict — угадать клетку, где кончится программа (это `castle`, замок не рисуется);
 * chooseProgram — выбрать карточку, что ведёт по дорожке до замка (верная — единственная, что до него доходит).
 */
export type Quiz = { kind: 'predict'; program: Block[] } | { kind: 'chooseProgram'; cards: Block[][] };
