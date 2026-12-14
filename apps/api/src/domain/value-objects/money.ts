import { MAX_QUOTED_AMOUNT, roundTo, type CurrencyCode } from '@taseerah/shared';
import { ValidationError } from '../errors';

/**
 * كائن قيمة Money — مبلغ مقترن بعملته.
 * غير قابل للتغيير (immutable) ويحمي النطاق من القيم غير الصالحة منذ الإنشاء.
 */
export class Money {
  private constructor(
    readonly amount: number,
    readonly currency: CurrencyCode,
  ) {}

  static create(amount: number, currency: CurrencyCode): Money {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ValidationError(`قيمة غير صالحة لعملة ${currency}: ${String(amount)}`);
    }
    if (amount > MAX_QUOTED_AMOUNT) {
      throw new ValidationError(`القيمة تتجاوز الحد الأعلى المسموح لعملة ${currency}`);
    }
    return new Money(roundTo(amount), currency);
  }

  equals(other: Money): boolean {
    return this.amount === other.amount && this.currency === other.currency;
  }

  toString(): string {
    return `${this.amount} ${this.currency}`;
  }
}
