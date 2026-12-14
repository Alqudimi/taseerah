import { describe, expect, it } from 'vitest';
import { formatAmount, formatRelativeTime, roundTo, summarizeChange } from './format';

describe('formatAmount', () => {
  it('formats large numbers with grouping separators', () => {
    expect(formatAmount(1234567.5)).toBe('1,234,567.5');
  });

  it('drops trailing zero decimals', () => {
    expect(formatAmount(500)).toBe('500');
  });
});

describe('roundTo', () => {
  it('rounds to the given decimals', () => {
    expect(roundTo(3.14159265, 2)).toBe(3.14);
    expect(roundTo(2.00005, 4)).toBe(2.0001);
  });

  it('keeps integers unchanged', () => {
    expect(roundTo(531)).toBe(531);
  });
});

describe('formatRelativeTime', () => {
  const now = new Date('2026-12-13T12:00:00Z');

  it('returns minutes for recent timestamps', () => {
    const iso = new Date('2026-12-13T11:30:00Z').toISOString();
    expect(formatRelativeTime(iso, now)).toMatch(/قبل.*(30|٣٠).*دقيقة|دقيقة.*(30|٣٠)/u);
  });

  it('returns days for three-day-old timestamps', () => {
    const iso = new Date('2026-12-10T12:00:00Z').toISOString();
    expect(formatRelativeTime(iso, now)).toMatch(/(3|٣)/u);
    expect(formatRelativeTime(iso, now)).toContain('أيام');
  });
});

describe('summarizeChange', () => {
  it('detects upward movement', () => {
    const change = summarizeChange(535, 530);
    expect(change.direction).toBe('up');
    expect(change.value).toBe(5);
    expect(change.percent).toBeCloseTo(0.94, 2);
  });

  it('detects downward movement', () => {
    expect(summarizeChange(520, 530).direction).toBe('down');
  });

  it('detects flat movement and avoids division by zero', () => {
    const flat = summarizeChange(500, 500);
    expect(flat.direction).toBe('flat');
    expect(summarizeChange(10, 0).percent).toBe(0);
  });
});
