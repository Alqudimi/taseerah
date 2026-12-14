import { describe, expect, it } from 'vitest';
import { Money } from './money';
import { ValidationError } from '../errors';

describe('Money', () => {
  it('creates a valid amount and rounds to four decimals', () => {
    const money = Money.create(530.123456, 'YER');
    expect(money.amount).toBe(530.1235);
    expect(money.currency).toBe('YER');
  });

  it('keeps integers untouched', () => {
    expect(Money.create(2040, 'YER').amount).toBe(2040);
  });

  it.each([
    ['zero', 0],
    ['negative', -5],
    ['not a number', Number.NaN],
    ['infinite', Number.POSITIVE_INFINITY],
  ])('rejects %s values', (_label, value) => {
    expect(() => Money.create(value, 'YER')).toThrow(ValidationError);
  });

  it('rejects values above the protective ceiling', () => {
    expect(() => Money.create(1_000_000_000_001, 'YER')).toThrow(ValidationError);
  });

  it('compares by amount and currency', () => {
    expect(Money.create(100, 'YER').equals(Money.create(100, 'YER'))).toBe(true);
    expect(Money.create(100, 'YER').equals(Money.create(100, 'USD'))).toBe(false);
  });
});
