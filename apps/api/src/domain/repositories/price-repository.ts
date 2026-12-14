import type { City, CommodityCategory } from '@taseerah/shared';
import type { PriceRecord } from '../entities/price-record';

/** عقد مستودع سجلات أسعار السلع (ذهب ووقود). */
export interface PriceRepository {
  /** أحدث سجل لكل (سلعة، مدينة) مع إمكانية التصفية بالمدينة أو الفئة. */
  latest(city?: City, category?: CommodityCategory): Promise<readonly PriceRecord[]>;
  history(commodity: PriceRecord['commodity'], city: City, since: Date): Promise<readonly PriceRecord[]>;
  save(record: PriceRecord): Promise<void>;
  saveMany(records: readonly PriceRecord[]): Promise<void>;
  count(): Promise<number>;
}
