import type { CurrencyCode } from '@taseerah/shared';
import { ValidationError } from '../errors';

/**
 * كائن قيمة يمثل زوج عملات (مثل USD/YER) — لا يمكن أن تكون العملتان متطابقتين.
 */
export class RatePair {
  private constructor(
    readonly base: CurrencyCode,
    readonly quote: CurrencyCode,
  ) {}

  static create(base: CurrencyCode, quote: CurrencyCode): RatePair {
    if (base === quote) {
      throw new ValidationError('لا يمكن أن تكون العملة الأساس والعملة المقتبسة نفس العملة');
    }
    return new RatePair(base, quote);
  }

  get symbol(): string {
    return `${this.base}/${this.quote}`;
  }

  equals(other: RatePair): boolean {
    return this.base === other.base && this.quote === other.quote;
  }

  inverted(): RatePair {
    return new RatePair(this.quote, this.base);
  }
}
