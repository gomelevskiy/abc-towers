import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QuizScreen } from './QuizScreen';
import { LEVELS } from '../content/levels';
import { newPet } from '../pet/pet';

/** Дымовой тест разметки «угадай-поляны» (§4.7): без DOM, только первая отрисовка. */
const render = (id: string) =>
  renderToStaticMarkup(
    <QuizScreen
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

describe('QuizScreen', () => {
  it('predict: cells to mark, a disabled ▶, no keypad and no 💡', () => {
    const html = render('d8-2');
    // 4×3 = 12 клеток минус дерево и клетка героя.
    expect(count(html, 'class="quiz-cell"')).toBe(10);
    expect(html).toMatch(/<button class="btn btn--go" disabled=""/);
    expect(html).not.toContain('aria-label="Вверх"');
    expect(html).not.toContain('aria-label="Подсказка"');
    expect(html).toContain('Прочитай программу');
  });

  it('chooseProgram: one card per program, a dashed route, nothing to mark', () => {
    const html = render('d8-5');
    expect(count(html, 'class="quiz__card"')).toBe(3);
    expect(html).toContain('quiz-route');
    expect(html).not.toContain('quiz-cell');
  });

  it('names cells by coordinate and cards by number, without a duplicate strip label', () => {
    const cells = render('d8-2');
    expect(cells).toContain('aria-label="Клетка 2, 1"');
    expect(cells).toContain('aria-pressed="false"');
    expect(cells).toContain('role="group" aria-label="Задание"');
    const cards = render('d8-5');
    expect(['Программа 1', 'Программа 2', 'Программа 3'].every((l) => cards.includes(`aria-label="${l}"`))).toBe(true);
    expect(cards).not.toContain('aria-label="Программа"');
  });
});
