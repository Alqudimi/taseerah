import type { City, CommodityCode, Source } from '@taseerah/shared';
import { ValidationError } from '../errors';
import type { Money } from '../value-objects/money';

export interface PriceRecordProps {
  readonly id: string;
  readonly commodity: CommodityCode;
  readonly city: City;
  /** السعر بالريال اليمني حسب وحدة السلعة (غرام، لتر، أسطوانة...). */
  readonly amount: Money;
  readonly source: Source;
  readonly recordedAt: Date;
}

/** كيان سجل سعر سلعة (ذهب أو وقود) في مدينة محددة. */
export class PriceRecord {
  private constructor(readonly props: PriceRecordProps) {}

  static create(props: PriceRecordProps): PriceRecord {
    if (props.amount.currency !== 'YER') {
      throw new ValidationError('أسعار السلع تُقتبس بالريال اليمني (YER) فقط');
    }
    return new PriceRecord(props);
  }

  get id(): string {
    return this.props.id;
  }

  get commodity(): CommodityCode {
    return this.props.commodity;
  }

  get city(): City {
    return this.props.city;
  }

  get amount(): Money {
    return this.props.amount;
  }

  get source(): Source {
    return this.props.source;
  }

  get recordedAt(): Date {
    return this.props.recordedAt;
  }
}

/** مفتاح التجميع لأحدث سعر لكل (سلعة، مدينة). */
export type PriceKey = `${CommodityCode}:${City}`;

export function priceKey(commodity: CommodityCode, city: City): PriceKey {
  return `${commodity}:${city}`;
}
