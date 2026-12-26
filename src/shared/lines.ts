// Pure line-based text helpers shared by the host and the webview.
// All functions expect "\n" line endings.

import type { LineEdit } from './protocol';

export function normalizeEol(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}

export function getLines(source: string, start: number, end: number): string {
  return source.split('\n').slice(start, end).join('\n');
}

/** Number of lines `text` occupies when inserted as a block ("" occupies none). */
export function lineCount(text: string): number {
  return text === '' ? 0 : text.split('\n').length;
}

/** Replace lines [start, end) of `source` with `newText` ("" removes the lines). */
export function replaceLines(source: string, start: number, end: number, newText: string): string {
  const lines = source.split('\n');
  const middle = newText === '' ? [] : newText.split('\n');
  return [...lines.slice(0, start), ...middle, ...lines.slice(end)].join('\n');
}

/**
 * After a block was emptied at `line`, return an edit that removes the now
 * doubled blank line so deleted paragraphs don't leave growing gaps behind.
 */
export function collapseBlankLine(source: string, line: number): LineEdit | undefined {
  const lines = source.split('\n');
  const isBlank = (i: number) => i >= 0 && i < lines.length && lines[i].trim() === '';
  if (isBlank(line) && (isBlank(line - 1) || (line === 0 && line < lines.length - 1))) {
    return { start: line, end: line + 1, oldText: lines[line], newText: '' };
  }
  return undefined;
}

/** Apply a LineEdit, or return undefined when the source no longer matches `oldText`. */
export function applyLineEdit(source: string, edit: LineEdit): string | undefined {
  if (getLines(source, edit.start, edit.end) !== edit.oldText) {
    return undefined;
  }
  return replaceLines(source, edit.start, edit.end, edit.newText);
}

/**
 * The edit that adds `text` as a new block at the end of the document, separated
 * by one blank line, plus the line the block starts on. Existing text is kept as is.
 */
export function appendEdit(source: string, text: string): { edit: LineEdit; line: number } {
  const lines = source.split('\n');
  const total = lines.length;
  if (source.trim() === '') {
    return { edit: { start: 0, end: total, oldText: source, newText: `${text}\n` }, line: 0 };
  }
  const last = lines[total - 1];
  const edit = (newText: string): LineEdit => ({ start: total - 1, end: total, oldText: last, newText });
  if (last.trim() !== '') {
    return { edit: edit(`${last}\n\n${text}\n`), line: total + 1 };
  }
  if (lines[total - 2].trim() !== '') {
    return { edit: edit(`\n${text}\n`), line: total };
  }
  return { edit: edit(`${text}\n`), line: total - 1 };
}

const MAX_DIFF_CELLS = 4_000_000;

/** For each line of `a`, the index of the same line in `b`, or -1 (longest common subsequence). */
function matchLines(a: string[], b: string[]): number[] {
  const map = new Array<number>(a.length).fill(-1);
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) {
    map[head] = head;
    head++;
  }
  let endA = a.length;
  let endB = b.length;
  while (endA > head && endB > head && a[endA - 1] === b[endB - 1]) {
    map[--endA] = --endB;
  }
  const n = endA - head;
  const m = endB - head;
  if (n === 0 || m === 0 || n * m > MAX_DIFF_CELLS) {
    return map;
  }
  const width = m + 1;
  const common = new Uint32Array((n + 1) * width);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      common[i * width + j] =
        a[head + i] === b[head + j]
          ? common[(i + 1) * width + j + 1] + 1
          : Math.max(common[(i + 1) * width + j], common[i * width + j + 1]);
    }
  }
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (a[head + i] === b[head + j]) {
      map[head + i++] = head + j++;
    } else if (common[(i + 1) * width + j] >= common[i * width + j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  return map;
}

export interface BlockLocation {
  start: number;
  end: number;
  text: string;
}

/**
 * Find the block at lines [start, end) of `before` again in `after`, a version
 * changed by someone else. `known` lists texts the block had recently, newest
 * first. Returns undefined when the block is gone.
 */
export function relocateBlock(
  before: string,
  after: string,
  start: number,
  end: number,
  known: readonly string[],
): BlockLocation | undefined {
  const lines = after.split('\n');
  const map = matchLines(before.split('\n'), lines);
  // The block has to be between the nearest unchanged lines around it.
  let lo = 0;
  for (let i = start - 1; i >= 0; i--) {
    if (map[i] >= 0) {
      lo = map[i] + 1;
      break;
    }
  }
  let hi = lines.length;
  for (let i = end; i < map.length; i++) {
    if (map[i] >= 0) {
      hi = map[i];
      break;
    }
  }
  for (const text of known) {
    const size = lineCount(text);
    for (let i = lo; size > 0 && i + size <= hi; i++) {
      if (lines.slice(i, i + size).join('\n') === text) {
        return { start: i, end: i + size, text };
      }
    }
  }
  if (start === end) {
    return { start: lo, end: lo, text: '' };
  }
  while (lo < hi && lines[lo].trim() === '') {
    lo++;
  }
  while (hi > lo && lines[hi - 1].trim() === '') {
    hi--;
  }
  return lo < hi ? { start: lo, end: hi, text: lines.slice(lo, hi).join('\n') } : undefined;
}

/** Combine what the user typed with an outside change to the same block. The user's text wins a real conflict. */
export function mergeText(base: string, mine: string, theirs: string): string {
  const tidy = (text: string) => text.replace(/[ \t]+$/gm, '').trimEnd();
  if (mine === base) {
    return theirs;
  }
  if (tidy(base) === tidy(theirs)) {
    return mine; // Only trailing whitespace differs, e.g. "trim trailing whitespace" on save.
  }
  const a = minimalDiff(base, mine);
  const b = minimalDiff(base, theirs);
  if (!a || !b || (a.end > b.start && b.end > a.start)) {
    return mine;
  }
  const [first, second] = a.end <= b.start ? [a, b] : [b, a];
  return base.slice(0, first.start) + first.text + base.slice(first.end, second.start) + second.text + base.slice(second.end);
}

/** Smallest single replacement turning `a` into `b`, as [start, endInA, insertText]. */
export function minimalDiff(a: string, b: string): { start: number; end: number; text: string } | undefined {
  if (a === b) {
    return undefined;
  }
  let start = 0;
  const max = Math.min(a.length, b.length);
  while (start < max && a.charCodeAt(start) === b.charCodeAt(start)) {
    start++;
  }
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a.charCodeAt(endA - 1) === b.charCodeAt(endB - 1)) {
    endA--;
    endB--;
  }
  // Never split a surrogate pair (emoji etc.).
  if (start > 0 && isHighSurrogate(a.charCodeAt(start - 1))) {
    start--;
  }
  if (endA < a.length && isLowSurrogate(a.charCodeAt(endA))) {
    endA++;
    endB++;
  }
  return { start, end: endA, text: b.slice(start, endB) };
}

function isHighSurrogate(code: number): boolean {
  return code >= 0xd800 && code <= 0xdbff;
}

function isLowSurrogate(code: number): boolean {
  return code >= 0xdc00 && code <= 0xdfff;
}
