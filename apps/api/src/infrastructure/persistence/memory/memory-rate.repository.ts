import type { Market } from '@taseerah/shared';
import type { RateRecord } from '../../../domain/entities/rate-record';
import type { RateRepository } from '../../../domain/repositories/rate-repository';
import type { RatePair } from '../../../domain/value-objects/rate-pair';

/**
 * مستودع ذاكرتي — يُستخدم في الاختبارات وفي وضع PERSISTENCE=memory.
 * يثبت أن منطق الأعمال لا يعرف شيئًا عن SQLite.
 */
export class InMemoryRateRepository implements RateRepository {
  private readonly records: RateRecord[] = [];

  async latest(market?: Market): Promise<readonly RateRecord[]> {
    const latestByPair = new Map<string, RateRecord>();
    for (const record of this.records) {
      if (market && record.market !== market) {
        continue;
      }
      const key = `${record.market}:${record.pair.base}/${record.pair.quote}`;
      const current = latestByPair.get(key);
      if (!current || record.recordedAt > current.recordedAt) {
        latestByPair.set(key, record);
      }
    }
    return [...latestByPair.values()].sort(
      (a, b) => a.market.localeCompare(b.market) || a.pair.base.localeCompare(b.pair.base),
    );
  }

  async latestForPair(market: Market, pair: RatePair): Promise<RateRecord | null> {
    const matches = this.records.filter(
      (record) =>
        record.market === market && record.pair.base === pair.base && record.pair.quote === pair.quote,
    );
    if (matches.length === 0) {
      return null;
    }
    return matches.reduce((newest, record) =>
      record.recordedAt > newest.recordedAt ? record : newest,
    );
  }

  async history(pair: RatePair, market: Market, since: Date): Promise<readonly RateRecord[]> {
    return this.records
      .filter(
        (record) =>
          record.market === market &&
          record.pair.base === pair.base &&
          record.pair.quote === pair.quote &&
          record.recordedAt >= since,
      )
      .sort((a, b) => a.recordedAt.getTime() - b.recordedAt.getTime());
  }

  async save(record: RateRecord): Promise<void> {
    this.records.push(record);
  }

  async saveMany(records: readonly RateRecord[]): Promise<void> {
    this.records.push(...records);
  }

  async count(): Promise<number> {
    return this.records.length;
  }
}
