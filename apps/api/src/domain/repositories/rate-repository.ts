import type { Market } from '@taseerah/shared';
import type { RateRecord } from '../entities/rate-record';
import type { RatePair } from '../value-objects/rate-pair';

/**
 * عقد مستودع سجلات الصرف — تعتمد عليه حالات الاستخدام،
 * وتوفره البنية التحتية بتطبيقات ملموسة (SQLite في الإنتاج، ذاكرة في الاختبارات).
 */
export interface RateRepository {
  /** أحدث سجل لكل زوج عملات في كل الأسواق أو في السوق المحددة فقط. */
  latest(market?: Market): Promise<readonly RateRecord[]>;
  latestForPair(market: Market, pair: RatePair): Promise<RateRecord | null>;
  /** سجلات الزوج منذ تاريخ محدد مرتبة تصاعديًا. */
  history(pair: RatePair, market: Market, since: Date): Promise<readonly RateRecord[]>;
  save(record: RateRecord): Promise<void>;
  saveMany(records: readonly RateRecord[]): Promise<void>;
  count(): Promise<number>;
}
