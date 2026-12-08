import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { LevelScreen } from './LevelScreen';
import { ProgramStrip } from './ProgramStrip';
import { GiftBoxStrip } from './GiftBoxStrip';
import { LEVELS } from '../content/levels';
import { newPet } from '../pet/pet';
import type { Block } from '../core/program';

/** Дымовой тест разметки района 12 (§4.11): без DOM, только первая отрисовка. */
const render = (id: string) =>
  renderToStaticMarkup(
    <LevelScreen
      level={LEVELS.find((l) => l.id === id)!}
      hasNext
      parentHints
      pet={newPet('pink')}
      xp={10}
      onComplete={() => {}}
      onNext={() => {}}
      onReplay={() => {}}
      onMap={() => {}}
      onHome={() => {}}
    />,
  );
const count = (html: string, s: string) => html.split(s).length - 1;
const gift: Block = { kind: 'gift' };

describe('district 12 screen (§4.11)', () => {
  it('a fixed box: arrows in a locked gift frame, 🎁 button on the keypad, the main strip is chosen', () => {
    const html = render('d12-1');
    expect(html).toContain('giftbox giftbox--locked');
    expect(count(html, 'giftbox__slot')).toBe(2);
    expect(html).not.toContain('giftbox__slot--empty');
    expect(html).toContain('aria-label="Подарок"');
    expect(html).toContain('controls controls--box');
    expect(html).not.toContain('strip--chosen');
  });

  it('a fixed main strip: three 🎁 cards, an empty chosen box with its slots, the 🎁 button off', () => {
    const html = render('d12-3');
    expect(count(html, 'strip__chip--gift')).toBe(3);
    expect(html).toContain('giftbox giftbox--chosen');
    expect(count(html, 'giftbox__slot--empty')).toBe(2);
    expect(html).toMatch(/btn--gift[^"]*" disabled=""/);
  });

  it('both free: the main strip and the box are buttons, the main strip is chosen first', () => {
    const html = render('d12-5');
    expect(html).toContain('strip strip--chosen');
    expect(html).toContain('role="button"');
    expect(html).toMatch(/<button class="giftbox giftbox--selectable"/);
  });

  it('no text for the child besides the adult line', () => {
    for (const l of LEVELS.filter((x) => x.district === 12)) {
      const text = render(l.id)
        .replace(/<p class="level__hint"[^>]*>.*?<\/p>/, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      expect(text, l.id).toBe('');
    }
  });

  it('a 🎁 card in the strip lights up while its box runs; the box lights the same arrow', () => {
    const strip = renderToStaticMarkup(
      <ProgramStrip blocks={[gift, gift]} box={['right', 'up']} active={3} open={false} selectable={false} selected={null} validLength={99} hinted={null} onSelect={() => {}} />,
    );
    expect(strip).toMatch(/strip__chip strip__chip--gift"/);
    expect(strip).toContain('strip__chip strip__chip--gift strip__chip--active');
    const box = renderToStaticMarkup(
      <GiftBoxStrip box={['right', 'up']} size={3} locked={false} chosen={false} selectable={false} active={1} hinted={0} disabled={false} onSelect={() => {}} />,
    );
    expect(box).toContain('strip__chip giftbox__slot strip__chip--hint');
    expect(box).toContain('strip__chip giftbox__slot strip__chip--active');
    expect(count(box, 'giftbox__slot--empty')).toBe(1);
  });
});

describe('district 12: a 🎁 with an empty box (§4.11)', () => {
  const stripOf = (box: ('right' | 'up')[], hinted: number | null) =>
    renderToStaticMarkup(
      <ProgramStrip blocks={[gift, { kind: 'dir', dir: 'up' }]} box={box} active={null} open={false} selectable={false} selected={null} validLength={99} hinted={hinted} onSelect={() => {}} />,
    );

  it('is drawn faded (it makes no steps), a filled one is not', () => {
    expect(stripOf([], null)).toContain('strip__chip--gift strip__chip--faded');
    expect(stripOf(['right'], null)).not.toContain('strip__chip--faded');
  });

  it('never blinks for the step of the next card: only one card blinks', () => {
    const html = stripOf([], 0);
    expect(count(html, 'strip__chip--hint')).toBe(1);
    expect(html).not.toMatch(/strip__chip--gift[^"]*strip__chip--hint/);
  });
});
