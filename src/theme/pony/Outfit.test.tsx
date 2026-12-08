import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { HeroSprite } from './Hero';
import { ItemArt, OutfitContext } from './Outfit';
import { PET_PALETTE } from './palette';
import { ITEMS, type Outfit } from '../../pet/outfit';
import type { PonyMood, PonyStage } from './Pony';
import { HEROES } from '../../pet/pet';

const STAGES: PonyStage[] = ['foal', 'horn', 'wings', 'super'];
const SLOT_CLASS = { hat: 'outfit--hat', jacket: 'outfit--jacket', boots: 'outfit--boot', glasses: 'outfit--glasses' } as const;
const count = (html: string, cls: string) => (html.match(new RegExp(`class="[^"]*\\b${cls}\\b`, 'g')) ?? []).length;

const draw = (hero: (typeof HEROES)[number], stage: PonyStage, outfit?: Outfit, mood: PonyMood = 'idle') =>
  renderToStaticMarkup(
    <svg>
      <HeroSprite hero={hero} size={100} colors={PET_PALETTE.sun} stage={stage} mood={mood} outfit={outfit} />
    </svg>,
  );

describe('Outfit: каждая вещь на каждом герое и этапе (§7.3)', () => {
  for (const hero of HEROES)
    for (const stage of STAGES)
      for (const item of ITEMS)
        it(`${hero} / ${stage} / ${item.id}`, () => {
          const html = draw(hero, stage, { [item.slot]: item.id });
          expect(html).not.toMatch(/NaN|undefined/);
          // Ботинки — на всех четырёх лапках (поднятая тоже), остальное — по одной детали.
          expect(count(html, SLOT_CLASS[item.slot])).toBe(item.slot === 'boots' ? 4 : 1);
        });

  it('без одежды деталей одежды нет', () => {
    for (const hero of HEROES) expect(count(draw(hero, 'horn'), 'outfit')).toBe(0);
  });

  it('ботинки и на стоящей лапке, и на поднятой', () => {
    for (const hero of HEROES)
      for (const mood of ['idle', 'sad'] as const) expect(count(draw(hero, 'horn', { boots: 'fur' }, mood), 'outfit--boot')).toBe(4);
  });

  it('надетое приходит из OutfitContext, явный outfit важнее', () => {
    const html = renderToStaticMarkup(
      <OutfitContext.Provider value={{ hat: 'crown', glasses: 'stars' }}>
        <svg>
          <HeroSprite hero="dragon" size={100} stage="wings" />
        </svg>
        <svg>
          <HeroSprite hero="pony" size={100} stage="wings" outfit={{}} />
        </svg>
      </OutfitContext.Provider>,
    );
    const [dragon, pony] = html.split('</svg>');
    expect(count(dragon, 'outfit--hat')).toBe(1);
    expect(count(dragon, 'outfit--glasses')).toBe(1);
    expect(count(pony, 'outfit')).toBe(0);
  });

  it('супер-единорог в шапке без диадемы, рог остаётся', () => {
    const bare = draw('pony', 'super');
    const capped = draw('pony', 'super', { hat: 'cap' });
    expect(bare).toContain('M63.5 15 L 62.6 9.6');
    expect(capped).not.toContain('M63.5 15 L 62.6 9.6');
    expect(capped).toContain('M66.4 14.6 C 69 8.5');
  });

  it('значок каждой вещи рисуется', () => {
    for (const item of ITEMS) {
      const html = renderToStaticMarkup(
        <svg>
          <ItemArt id={item.id} />
        </svg>,
      );
      expect(html, item.id).not.toMatch(/NaN|undefined/);
      expect(html.length, item.id).toBeGreaterThan(200);
    }
  });
});

describe('Супер-единорог в шапке остаётся узнаваемым (§7.3)', () => {
  const badges = (html: string) => count(html, 'outfit__badge');
  it('на шапке супер-этапа — звезда-брошь вместо закрытой диадемы', () => {
    for (const hat of ['beanie', 'cap', 'wreath'] as const) expect(badges(draw('pony', 'super', { hat })), hat).toBe(1);
  });
  it('на других этапах и с короной броши нет', () => {
    expect(badges(draw('pony', 'wings', { hat: 'beanie' }))).toBe(0);
    expect(badges(draw('pony', 'super', { hat: 'crown' }))).toBe(0);
    expect(badges(draw('pony', 'super'))).toBe(0);
  });
});
