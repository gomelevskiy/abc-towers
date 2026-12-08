import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { LevelScreen } from './LevelScreen';
import { ProgramStrip } from './ProgramStrip';
import { Controls } from './Controls';
import { LEVELS } from '../content/levels';
import { newPet } from '../pet/pet';
import type { Block } from '../core/program';

/** Дымовой тест разметки района 11 (§4.10): без DOM, только первая отрисовка. */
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
const childText = (html: string) =>
  html
    .replace(/<p class="level__hint"[^>]*>.*?<\/p>/, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const strip = (blocks: Block[], pending: 'right' | null = null, hinted: number | null = null) =>
  renderToStaticMarkup(
    <ProgramStrip blocks={blocks} active={null} open={false} selectable={false} selected={null} validLength={99} hinted={hinted} onSelect={() => {}} pending={pending} />,
  );

const controls = (open: boolean, pulse: number | null = null) =>
  renderToStaticMarkup(
    <Controls
      disabled={false}
      arrowsDisabled={false}
      shakeKey={null}
      shakeId={0}
      undoPulse={false}
      goPulse={false}
      repeatAllowed={false}
      repeatOpen={false}
      repeatPulse={false}
      onDir={() => {}}
      onUndo={() => {}}
      onClear={() => {}}
      onHint={() => {}}
      onGo={() => {}}
      onRepeat={() => {}}
      onTimes={() => {}}
      steps={{ open, pulse, onCount: () => {} }}
    />,
  );

describe('district 11 screen', () => {
  it('starts with the plain four arrows, no number panel and an empty strip', () => {
    const html = render('d11-1');
    expect(count(html, 'btn--arrow')).toBe(4);
    expect(html).not.toContain('btn--count');
    expect(html).toContain('controls--steps');
    expect(html).not.toContain('strip__chip');
  });

  it('the child sees only digits 1–5, no words', () => {
    for (const l of LEVELS.filter((x) => x.district === 11)) {
      expect(childText(render(l.id)), l.id).toMatch(/^[1-5 ]*$/);
    }
  });
});

describe('the number panel (§4.10)', () => {
  it('stands in place of the arrows: five beads 1–5', () => {
    const html = controls(true);
    expect(count(html, 'btn--count')).toBe(5);
    expect(html).not.toContain('btn--arrow');
    expect(childText(html)).toBe('1 2 3 4 5');
  });

  it('every bead carries as many dots as its digit', () => {
    const html = controls(true);
    // В бусине: обод, белая серединка и точки — 1 + 2 + 3 + 4 + 5 = 15 точек.
    expect(count(html, '<circle') - 2 * 5).toBe(15);
  });

  it('💡 makes one bead blink', () => {
    const html = controls(true, 3);
    expect(count(html, 'btn--pulse')).toBe(1);
    expect(html).toMatch(/btn--count btn--pulse[^>]*aria-label="Шагов: 3"/);
  });

  it('closed panel: the arrows are back', () => {
    expect(count(controls(false), 'btn--arrow')).toBe(4);
  });
});

describe('the strip on the step meter', () => {
  it('a card «→ 3» is an arrow and a bead with 3 dots, one chip', () => {
    const html = strip([{ kind: 'dir', dir: 'right', n: 3 }]);
    expect(count(html, 'strip__chip--card')).toBe(1);
    expect(count(html, 'strip__arrow')).toBe(1);
    expect(childText(html)).toBe('3');
    expect(count(html, '<circle') - 2).toBe(3);
  });

  it('a chosen arrow without a number is a dashed «→ ?» card at the end', () => {
    const html = strip([{ kind: 'dir', dir: 'up', n: 2 }], 'right');
    expect(count(html, 'strip__chip--pending')).toBe(1);
    expect(childText(html)).toBe('2 ?');
  });

  it('after a run with too many steps the card of the failing step blinks', () => {
    const blocks: Block[] = [{ kind: 'dir', dir: 'right', n: 2 }, { kind: 'dir', dir: 'up', n: 3 }];
    // Шаг 3 — второй шаг карточки «↑ 3».
    const hinted = strip(blocks, null, 3).split('strip__chip--card').find((part) => part.includes('strip__chip--hint'))!;
    expect(childText(`<x ${hinted}`)).toContain('3');
    expect(count(strip(blocks, null, 3), 'strip__chip--hint')).toBe(1);
    expect(count(strip(blocks, null, 1), 'strip__chip--hint')).toBe(1);
  });

  it('plain arrows of other districts stay plain chips', () => {
    const html = strip([{ kind: 'dir', dir: 'right' }]);
    expect(html).not.toContain('strip__chip--card');
    expect(childText(html)).toBe('');
  });
});
