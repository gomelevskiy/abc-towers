import d1 from '../../assets/bg/d1.jpg';
import d2 from '../../assets/bg/d2.jpg';
import d3 from '../../assets/bg/d3.jpg';
import d4 from '../../assets/bg/d4.jpg';
import d5 from '../../assets/bg/d5.jpg';
import d6 from '../../assets/bg/d6.jpg';
import d7 from '../../assets/bg/d7.jpg';
import d8 from '../../assets/bg/d8.jpg';
import d9 from '../../assets/bg/d9.jpg';
// Район 10 «Счётная поляна» — фон d12.jpg (замок из счётов и бусин, рисовался для «Чисел»).
import d12jpg from '../../assets/bg/d12.jpg';
// Район 12 «Волшебная коробка» — фон d10.jpg (башни из подарочных коробок).
import d10jpg from '../../assets/bg/d10.jpg';
// Район 13 «Если-поляна» — фон d11.jpg (речка с мостами, светофоры, цветы-кнопки на башнях).
import d11jpg from '../../assets/bg/d11.jpg';
// Район 11 «Шагомер» — фон d13.jpg (башни из камней-ступенек, лестница 1–5, рулетка, классики).
import d13jpg from '../../assets/bg/d13.jpg';
// Имена переменных совпадают с файлами (dNjpg), а не с номерами районов: номера файлов и районов с 10 не совпадают.

/** Фон района (рисунок с большим замком) по номеру района 1…13. */
const BACKGROUNDS = [d1, d2, d3, d4, d5, d6, d7, d8, d9, d12jpg, d13jpg, d10jpg, d11jpg];

/** Тёмные районы: поверх них нужен светлый текст/подложка. */
const DARK = new Set([5]);

export function backgroundOf(district: number): string {
  return BACKGROUNDS[(district - 1) % BACKGROUNDS.length];
}

export const isDarkDistrict = (district: number): boolean => DARK.has(district);

/** Значение для CSS `background`: картинка по центру сверху, на весь экран. */
export function backgroundCss(district: number): string {
  return `url("${backgroundOf(district)}") center top / cover no-repeat`;
}
