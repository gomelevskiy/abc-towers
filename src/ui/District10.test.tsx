import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { LevelScreen } from './LevelScreen';
import { TaskBadge } from './TaskBadge';
import { LEVELS } from '../content/levels';
import { newPet } from '../pet/pet';
import type { Item, Task } from '../core/types';

/** Дымовой тест разметки района 10 (§4.9): без DOM, только первая отрисовка. */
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
const badge = (task: Task, got: Item[] = []) => renderToStaticMarkup(<TaskBadge task={task} locked={false} got={got} />);
const at = { x: 0, y: 0 };

describe('district 10 screen', () => {
  it('the child sees only digits 1–5 (and «?» of a gap), no words', () => {
    for (const l of LEVELS.filter((x) => x.district === 10)) {
      expect(childText(render(l.id)), l.id).toMatch(/^[1-5? ]*$/);
    }
  });

  it('baskets show no digits at all', () => {
    for (const id of ['d10-3', 'd10-5', 'd10-7']) expect(childText(render(id)), id).toBe('');
  });

  it('every digit comes with as many dots', () => {
    const html = badge({ type: 'digitOrder', row: [1, 2, 3, 4] });
    // Кружков-точек в значке: 1 + 2 + 3 + 4.
    expect(count(html, '<circle') - count(html, 'stroke-dasharray')).toBe(10);
  });
});

describe('TaskBadge: the counting meadow', () => {
  it('countdown: empty cells 3, 2, 1 in this order', () => {
    const html = badge({ type: 'digitOrder', row: [3, 2, 1] });
    expect(count(html, 'data-target="slot-')).toBe(3);
    expect(childText(html)).toBe('3 2 1');
  });

  it('a gap: known digits shown, «?» instead of the missing one, a single cell', () => {
    const html = badge({ type: 'digitOrder', row: [1, 2, 3], gap: 2 });
    expect(childText(html)).toBe('1 ? 3');
    expect(count(html, 'data-target="slot-')).toBe(1);
    const wrong = badge({ type: 'digitOrder', row: [1, 2, 3], gap: 2 }, [{ kind: 'digit', at, n: 4 }]);
    expect(wrong).toContain('slot--wrong');
  });

  it('more / less: a sign and one basket cell; same: a sample basket', () => {
    expect(badge({ type: 'compare', mode: 'more', apples: 3 })).toContain('task__compare');
    expect(count(badge({ type: 'compare', mode: 'less', apples: 2 }), 'data-target="slot-')).toBe(1);
    const same = badge({ type: 'compare', mode: 'same', apples: 3 });
    expect(same).toContain('task__given');
    expect(same).not.toContain('task__compare');
    expect(badge({ type: 'compare', mode: 'more', apples: 3 }, [{ kind: 'basket', at, apples: 1 }])).toContain('slot--wrong');
  });
});
