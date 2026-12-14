import { roundTo, type Market, type Source } from '@taseerah/shared';
import { ValidationError } from '../errors';
import type { Money } from '../value-objects/money';
import type { RatePair } from '../value-objects/rate-pair';

export interface RateRecordProps {
  readonly id: string;
  readonly market: Market;
  readonly pair: RatePair;
  /** كم يعادل الواحد من العملة الأساس بالعملة المقتبسة عند الشراء. */
  readonly buy: Money;
  /** كم يعادل الواحد من العملة الأساس بالعملة المقتبسة عند البيع. */
  readonly sell: Money;
  readonly source: Source;
  readonly recordedAt: Date;
}

/**
 * كيان سجل سعر صرف في سوق محددة.
 * يحمي ثوابت النطاق: ترتيب الشراء/البيع، وتطابق العملة المقتبسة.
 */
export class RateRecord {
  private constructor(readonly props: RateRecordProps) {}

  static create(props: RateRecordProps): RateRecord {
    const { buy, sell, pair } = props;
    if (buy.amount > sell.amount) {
      throw new ValidationError('سعر الشراء يجب أن يكون أقل من أو يساوي سعر البيع');
    }
    if (buy.currency !== pair.quote || sell.currency !== pair.quote) {
      throw new ValidationError('عملتا الشراء والبيع يجب أن تطابقا العملة المقتبسة للزوج');
    }
    if (buy.currency === pair.base || sell.currency === pair.base) {
      throw new ValidationError('عملة التقييم لا يمكن أن تطابق العملة الأساس');
    }
    return new RateRecord(props);
  }

  get id(): string {
    return this.props.id;
  }

  get market(): Market {
    return this.props.market;
  }

  get pair(): RatePair {
    return this.props.pair;
  }

  get buy(): Money {
    return this.props.buy;
  }

  get sell(): Money {
    return this.props.sell;
  }

  get source(): Source {
    return this.props.source;
  }

  get recordedAt(): Date {
    return this.props.recordedAt;
  }

  /** السعر الوسطي — أساس الحاسبة والتحويل بين العملات. */
  get midRate(): number {
    return roundTo((this.props.buy.amount + this.props.sell.amount) / 2);
  }
}
