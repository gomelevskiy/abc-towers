import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { LevelScreen } from './LevelScreen';
import { CardBasket } from './CardBasket';
import { TaskBadge } from './TaskBadge';
import { LEVELS } from '../content/levels';
import { newPet } from '../pet/pet';
import type { Item } from '../core/types';

/** Дымовой тест разметки района 9 (§4.8): без DOM, только первая отрисовка. */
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
/** Текст, видимый ребёнку: всё между тегами, кроме строки для взрослого. */
const childText = (html: string) =>
  html
    .replace(/<p class="level__hint"[^>]*>.*?<\/p>/, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

describe('district 9 screen', () => {
  it('a deck replaces the keypad with a basket of cards, grouped by direction', () => {
    const html = render('d9-2');
    expect(html).toContain('class="basket"');
    expect(html).not.toContain('controls__arrows');
    expect(count(html, 'class="basket__card"')).toBe(6);
    const labels = [...html.matchAll(/class="basket__card"[^>]*aria-label="([^"]+)"/g)].map((m) => m[1]);
    expect(labels).toEqual(['Вверх', 'Вниз', 'Вправо', 'Вправо', 'Вправо', 'Вправо']);
  });

  it('🔁 is a card, not a keypad button', () => {
    const html = render('d9-7');
    expect(html).toContain('aria-label="Повтори"');
    expect(count(html, 'aria-label="Повтори"')).toBe(1);
    expect(html).toMatch(/class="basket__card"[^>]*aria-label="Повтори"/);
  });

  it('no deck — the usual keypad', () => {
    expect(render('d9-3')).toContain('controls__arrows');
  });

  it('berries and the arch show no digits or letters to the child', () => {
    for (const id of ['d9-3', 'd9-4', 'd9-5', 'd9-6', 'd9-7']) expect(childText(render(id)), id).toBe('');
  });

  it('the badge shows empty berry cells and the arch; the castle is barred until the arch', () => {
    const html = render('d9-6');
    expect(html).toContain('data-target="arch"');
    expect(count(render('d9-4'), 'data-target="slot-')).toBe(3);
  });
});

describe('CardBasket', () => {
  it('a taken card leaves a dashed trace in its place', () => {
    const html = renderToStaticMarkup(
      <CardBasket deck={['right', 'up', 'right']} blocks={[{ kind: 'dir', dir: 'right' }]} taken={[2]} disabled={false} shakeKey={null} shakeId={0} onCard={() => {}} />,
    );
    expect(count(html, 'basket__card--used')).toBe(1);
    expect(count(html, '<button')).toBe(2);
    // Порядок корзинки ↑ → →; нажали последнюю → — пропала именно она.
    expect(html.lastIndexOf('basket__card--used')).toBeGreaterThan(html.lastIndexOf('<button'));
  });
});

describe('TaskBadge: berries in order', () => {
  it('fills cells with picked berries and marks the wrong one', () => {
    const at = { x: 0, y: 0 };
    const got: Item[] = [{ kind: 'berry', at, dots: 2 }];
    const html = renderToStaticMarkup(<TaskBadge task={{ type: 'collectInOrder', count: 2 }} locked={false} got={got} />);
    expect(html).toContain('slot--wrong');
    expect(count(html, 'slot--filled')).toBe(1);
  });
});
