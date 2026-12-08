import { describe, it, expect } from 'vitest';
import { ALPHABET } from '../../content/alphabet';
import { PICTURES } from './pictures';

describe('pictures', () => {
  it('has a picture for every letter of the alphabet', () => {
    for (const l of ALPHABET) expect(PICTURES[l.picture], l.letter).toBeTypeOf('function');
  });
});
