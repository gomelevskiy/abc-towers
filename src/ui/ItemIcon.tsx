import type { Item } from '../core/types';
import { letterInfo, type PictureId } from '../content/alphabet';
import { PICTURES } from '../theme/pony/pictures';
import { PictureArt } from '../theme/pony/PictureArt';
import { FLOWER_FILL } from '../theme/pony/Things';
import { plateFill } from '../theme/pony/Plate';
import { Apple } from '../theme/pony/Scenery';
import { Arch, Berry, Key } from '../theme/pony/Things';
import type { ReactNode } from 'react';
import { AppleBasket, DigitBead } from '../theme/pony/Numbers';

/** Спрайт 100×100 как значок в клеточке. */
export function SpriteIcon({ children, className = 'slot__pic' }: { children: ReactNode; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      {children}
    </svg>
  );
}

export function PictureSvg({ id }: { id: PictureId }) {
  const Pic = PICTURES[id];
  return (
    <svg className="slot__pic" viewBox="0 0 100 100" aria-hidden="true">
      <PictureArt>
        <Pic />
      </PictureArt>
    </svg>
  );
}

export function PictureIcon({ letter }: { letter: string }) {
  return <PictureSvg id={letterInfo(letter).picture} />;
}

/** Плашка-склад в клеточке значка и в полёте. */
export function PlateIcon({ syllable }: { syllable: string }) {
  return (
    <span className="plate" style={{ background: plateFill(syllable) }}>
      {syllable}
    </span>
  );
}

export function Dot({ fill }: { fill: string }) {
  return <span className="slot__dot" style={{ background: fill }} />;
}

/** Предмет в клеточке значка и в полёте к ней. */
export function ItemIcon({ item }: { item: Item }) {
  switch (item.kind) {
    case 'apple':
      return (
        <SpriteIcon>
          <Apple size={100} />
        </SpriteIcon>
      );
    case 'flower':
      return <Dot fill={FLOWER_FILL[item.color]} />;
    case 'letter':
      return <span className="task__letter">{item.letter}</span>;
    case 'picture':
      return <PictureIcon letter={item.letter} />;
    case 'key':
      return (
        <SpriteIcon>
          <Key size={100} />
        </SpriteIcon>
      );
    case 'syllable':
      return <PlateIcon syllable={item.syllable} />;
    case 'berry':
      return (
        <SpriteIcon>
          <Berry size={100} dots={item.dots} />
        </SpriteIcon>
      );
    case 'arch':
      return (
        <SpriteIcon>
          <Arch size={100} passed />
        </SpriteIcon>
      );
    case 'digit':
      return (
        <SpriteIcon>
          <DigitBead size={100} n={item.n} />
        </SpriteIcon>
      );
    case 'basket':
      return (
        <SpriteIcon>
          <AppleBasket size={100} apples={item.apples} />
        </SpriteIcon>
      );
  }
}
