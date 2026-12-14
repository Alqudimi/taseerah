import type { City, CommodityCategory, CommodityCode } from '@taseerah/shared';
import type { PriceRecord } from '../../../domain/entities/price-record';
import { priceKey } from '../../../domain/entities/price-record';
import type { PriceRepository } from '../../../domain/repositories/price-repository';
import { COMMODITIES } from '@taseerah/shared';

/** مستودع ذاكرتي لأسعار السلع — للاختبارات ووضع الذاكرة. */
export class InMemoryPriceRepository implements PriceRepository {
  private readonly records: PriceRecord[] = [];

  async latest(city?: City, category?: CommodityCategory): Promise<readonly PriceRecord[]> {
    const latestByKey = new Map<string, PriceRecord>();
    for (const record of this.records) {
      if (city && record.city !== city) {
        continue;
      }
      if (category && COMMODITIES[record.commodity].category !== category) {
        continue;
      }
      const key = priceKey(record.commodity, record.city);
      const current = latestByKey.get(key);
      if (!current || record.recordedAt > current.recordedAt) {
        latestByKey.set(key, record);
      }
    }
    return [...latestByKey.values()].sort(
      (a, b) => a.commodity.localeCompare(b.commodity) || a.city.localeCompare(b.city),
    );
  }

  async history(
    commodity: CommodityCode,
    city: City,
    since: Date,
  ): Promise<readonly PriceRecord[]> {
    return this.records
      .filter(
        (record) => record.commodity === commodity && record.city === city && record.recordedAt >= since,
      )
      .sort((a, b) => a.recordedAt.getTime() - b.recordedAt.getTime());
  }

  async save(record: PriceRecord): Promise<void> {
    this.records.push(record);
  }

  async saveMany(records: readonly PriceRecord[]): Promise<void> {
    this.records.push(...records);
  }

  async count(): Promise<number> {
    return this.records.length;
  }
}
