import { describe, it, expect } from 'vitest';
import { WORD_PICTURES, wordPicture } from './words';
import { PICTURES } from '../theme/pony/pictures';

describe('words', () => {
  it('has a picture for every word read from plates', () => {
    expect(wordPicture('ЛУНА')).toBe('moon');
    expect(wordPicture('МАМА')).toBe('mama');
    expect(wordPicture('ЛИСА')).toBe('fox');
    for (const id of Object.values(WORD_PICTURES)) expect(PICTURES[id], id).toBeTypeOf('function');
  });

  it('has pictures for the words of district 7 (§4.6)', () => {
    expect(wordPicture('НОТА')).toBe('note');
    expect(wordPicture('РУКА')).toBe('hand');
    expect(wordPicture('МУХА')).toBe('fly');
    expect(wordPicture('ШАРЫ')).toBe('balloons');
    expect(wordPicture('МАЛИНА')).toBe('raspberry');
    expect(wordPicture('МАШИНА')).toBe('car');
    expect(wordPicture('СОРОКА')).toBe('magpie');
  });

  it('draws a separate picture for each word', () => {
    const ids = Object.values(WORD_PICTURES);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('throws on a word without a picture', () => {
    expect(() => wordPicture('КОТ')).toThrow();
  });
});
