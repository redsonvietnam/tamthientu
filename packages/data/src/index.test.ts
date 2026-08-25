import { describe, it, expect } from 'vitest';
import { characters, blocks, lesson } from './index';

describe('Data', () => {
  it('has 40 characters', () => {
    expect(characters.length).toBe(40);
  });

  it('each character has required fields', () => {
    characters.forEach((char) => {
      expect(char.id).toBeDefined();
      expect(char.hanViet).toBeDefined();
      expect(char.hanzi).toBeDefined();
      expect(char.meaningVi).toBeDefined();
      expect(char.pinyin).toBeDefined();
      expect(char.english).toBeDefined();
      expect(char.emoji).toBeDefined();
    });
  });

  it('has 5 blocks', () => {
    expect(blocks.length).toBe(5);
  });

  it('each block has 8 characters (except possibly last)', () => {
    blocks.forEach((block, i) => {
      expect(block.characters.length).toBeLessThanOrEqual(8);
      expect(block.characters.length).toBeGreaterThan(0);
      expect(block.order).toBe(i);
      expect(block.id).toBe(`block-${i + 1}`);
    });
  });

  it('lesson has correct structure', () => {
    expect(lesson.id).toBe('tam-thien-tu');
    expect(lesson.title).toBe('Tam Thiên Tự');
    expect(lesson.totalCharacters).toBe(40);
    expect(lesson.charactersPerBlock).toBe(8);
    expect(lesson.totalBlocks).toBe(5);
    expect(lesson.blocks.length).toBe(5);
  });

  it('first character is Thiên', () => {
    expect(characters[0].hanViet).toBe('Thiên');
    expect(characters[0].hanzi).toBe('天');
    expect(characters[0].meaningVi).toBe('trời');
  });

  it('last character is Nan', () => {
    expect(characters[39].hanViet).toBe('Nan');
    expect(characters[39].hanzi).toBe('難');
    expect(characters[39].meaningVi).toBe('khó');
  });
});