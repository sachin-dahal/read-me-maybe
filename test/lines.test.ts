import { describe, expect, it } from 'vitest';
import {
  appendEdit,
  applyLineEdit,
  collapseBlankLine,
  mergeText,
  minimalDiff,
  normalizeEol,
  relocateBlock,
  replaceLines,
} from '../src/shared/lines';

describe('replaceLines', () => {
  it('replaces a block in the middle', () => {
    expect(replaceLines('a\n\nb\n\nc\n', 2, 3, 'B')).toBe('a\n\nB\n\nc\n');
  });

  it('can grow a block', () => {
    expect(replaceLines('a\nb\n', 0, 1, 'x\ny')).toBe('x\ny\nb\n');
  });

  it('handles files without a trailing newline', () => {
    expect(replaceLines('a\n\nb', 2, 3, 'c')).toBe('a\n\nc');
  });

  it('keeps separators while a block is emptied, then collapses them', () => {
    const emptied = replaceLines('a\n\nb\n\nc\n', 2, 3, '');
    expect(emptied).toBe('a\n\n\nc\n');
    // Typing again lands in its own paragraph instead of merging into "c".
    expect(replaceLines(emptied, 2, 2, 'x')).toBe('a\n\nx\n\nc\n');
    const cleanup = collapseBlankLine(emptied, 2)!;
    expect(applyLineEdit(emptied, cleanup)).toBe('a\n\nc\n');
    expect(collapseBlankLine('a\n\nb', 1)).toBeUndefined();
  });
});

describe('applyLineEdit', () => {
  it('rejects edits against stale text', () => {
    expect(applyLineEdit('a\nb\n', { start: 0, end: 1, oldText: 'zzz', newText: 'q' })).toBeUndefined();
    expect(applyLineEdit('a\nb\n', { start: 1, end: 2, oldText: 'b', newText: 'q' })).toBe('a\nq\n');
  });

  it('leaves no blank line behind when the last block is removed', () => {
    const emptied = replaceLines('a\n\nb\n', 2, 3, '');
    expect(applyLineEdit(emptied, collapseBlankLine(emptied, 2)!)).toBe('a\n');
  });
});

describe('appendEdit', () => {
  const append = (source: string) => {
    const { edit, line } = appendEdit(source, 'New');
    const next = applyLineEdit(source, edit)!;
    expect(next.split('\n')[line]).toBe('New');
    return next;
  };

  it('separates the new block with exactly one blank line', () => {
    expect(append('# Hi')).toBe('# Hi\n\nNew\n');
    expect(append('# Hi\n')).toBe('# Hi\n\nNew\n');
    expect(append('# Hi\n\n')).toBe('# Hi\n\nNew\n');
  });

  it('starts empty documents', () => {
    expect(append('')).toBe('New\n');
    expect(append('  \n')).toBe('New\n');
  });

  it('keeps trailing spaces on existing lines', () => {
    expect(append('a  \n')).toBe('a  \n\nNew\n');
  });
});

describe('relocateBlock', () => {
  const doc = '# T\n\nFirst\n\nSecond\n\nThird\n';
  const find = (after: string, known = ['Second']) => relocateBlock(doc, after, 4, 5, known);

  it('follows a block when lines are added or removed around it', () => {
    expect(find('# T\n\nNew\n\nFirst\n\nSecond\n\nThird\n')).toEqual({ start: 6, end: 7, text: 'Second' });
    expect(find('# T\n\nSecond\n\nThird\n')).toEqual({ start: 2, end: 3, text: 'Second' });
    expect(find('New\n\n# T\n\nFirst\n\nSecond\n\nThird!\n\nMore\n')).toEqual({ start: 6, end: 7, text: 'Second' });
    expect(find('# T\n\nFirst\n\nNew\n\nSecond\n\nThird\n')).toEqual({ start: 6, end: 7, text: 'Second' });
  });

  it('reports the new text when the block itself changed', () => {
    expect(find('# T\n\nFirst\n\nSecond, edited\n\nThird\n')).toEqual({ start: 4, end: 5, text: 'Second, edited' });
  });

  it('recognises text from an edit that has not arrived yet', () => {
    expect(find('# T\n\nNew\n\nFirst\n\nSec\n\nThird\n', ['Second', 'Sec'])).toEqual({ start: 6, end: 7, text: 'Sec' });
  });

  it('gives up when the block was deleted', () => {
    expect(find('# T\n\nFirst\n\nThird\n')).toBeUndefined();
  });

  it('keeps an emptied block in its place', () => {
    expect(relocateBlock('a\n\n\nb\n', 'new\n\na\n\n\nb\n', 2, 2, [''])).toMatchObject({ start: 4, end: 4, text: '' });
  });
});

describe('mergeText', () => {
  it('takes outside changes when nothing was typed', () => {
    expect(mergeText('a', 'a', 'b')).toBe('b');
  });

  it('keeps typing when only trailing whitespace was cleaned up', () => {
    expect(mergeText('Hello ab ', 'Hello ab cd', 'Hello ab')).toBe('Hello ab cd');
    expect(mergeText('Hello', 'Hello!', 'Hello\n')).toBe('Hello!');
  });

  it('merges separate changes and prefers the user on a clash', () => {
    expect(mergeText('one two three', 'one two three four', 'ONE two three')).toBe('ONE two three four');
    expect(mergeText('one two', 'one 2', 'one deux')).toBe('one 2');
  });
});

describe('minimalDiff', () => {
  it('finds the smallest replacement', () => {
    expect(minimalDiff('hello world', 'hello brave world')).toEqual({ start: 6, end: 6, text: 'brave ' });
    expect(minimalDiff('same', 'same')).toBeUndefined();
  });

  it('never splits surrogate pairs', () => {
    const diff = minimalDiff('a😀b', 'a😁b')!;
    expect(diff.start).toBe(1);
    expect(diff.text).toBe('😁');
  });

  it('normalizes CRLF', () => {
    expect(normalizeEol('a\r\nb\rc')).toBe('a\nb\nc');
  });
});
