import type { PictureId } from '../content/alphabet';

type Picture = PictureId | null;
export const DIFFERENCE_SCENES: readonly { left: readonly Picture[]; right: readonly Picture[] }[] = [
  { left: ['sun', 'cloud', 'duck', 'fish', 'ball', 'cat'], right: ['sun', 'cloud', 'duck', 'fish', 'balloon', 'fox'] },
  { left: ['moon', 'balloons', 'car', 'hand', 'raspberry', 'cake'], right: ['sun', 'balloons', 'car', 'hand', 'raspberry', 'cheese'] },
  { left: ['sun', 'cloud', 'balloon', 'fox', 'hamster', 'raspberry'], right: ['sun', null, 'balloons', 'fox', 'hamster', 'watermelon'] },
  { left: ['cloud', 'sun', 'magpie', 'cat', 'mama', 'cake', 'raspberry', 'ball'], right: ['cloud', 'moon', 'magpie', 'fox', 'mama', 'cake', 'raspberry', 'balloon'] },
  { left: ['moon', 'cloud', 'fox', 'duck', 'car', 'hand', 'cake', 'raspberry'], right: ['moon', 'cloud', 'duck', 'fox', 'car', 'hand', 'cake', 'raspberry'] },
  { left: ['sun', null, 'hamster', 'magpie', 'ball', 'balloon', 'cheese', 'watermelon'], right: ['sun', 'cloud', 'hamster', 'magpie', 'ball', null, 'cheese', 'cake'] },
  { left: ['cloud', 'balloons', 'fish', 'fly', 'cat', 'car', 'cheese', 'eskimo'], right: ['cloud', 'balloon', 'fish', 'fly', 'hamster', 'car', 'watermelon', 'eskimo'] },
  { left: ['sun', 'cloud', 'magpie', 'duck', 'cat', 'fox', 'raspberry', 'cake'], right: ['moon', 'cloud', 'magpie', null, 'cat', 'hamster', 'raspberry', 'cheese'] },
];
