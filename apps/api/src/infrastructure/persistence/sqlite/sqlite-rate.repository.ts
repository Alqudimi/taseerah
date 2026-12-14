import type { CurrencyCode, Market, Source } from '@taseerah/shared';
import { RateRecord } from '../../../domain/entities/rate-record';
import type { RateRepository } from '../../../domain/repositories/rate-repository';
import { Money } from '../../../domain/value-objects/money';
import { RatePair } from '../../../domain/value-objects/rate-pair';
import type { SqliteConnection } from './sqlite-connection';

interface RateRow {
  id: string;
  market: string;
  base: string;
  quote: string;
  buy: number;
  sell: number;
  source: string;
  recorded_at: string;
}

/**
 * تنفيذ SQLite لمستودع سجلات الصرف.
 * استعلامات مُعدّة مسبقًا (Prepared Statements) تحمي من الحقن وتسرّع التنفيذ،
 * وتُنشأ مرة واحدة في المنشئ.
 */
export class SqliteRateRepository implements RateRepository {
  private readonly insert;
  private readonly selectAllLatest;
  private readonly selectLatestByMarket;
  private readonly selectLatestForPair;
  private readonly selectHistory;
  private readonly countAll;

  constructor(private readonly connection: SqliteConnection) {
    this.insert = connection.prepare(
      `INSERT OR REPLACE INTO rate_records (id, market, base, quote, buy, sell, source, recorded_at)
       VALUES (@id, @market, @base, @quote, @buy, @sell, @source, @recorded_at)`,
    );
    this.selectAllLatest = connection.prepare(`
      SELECT r.* FROM rate_records r
      WHERE r.rowid = (
        SELECT r2.rowid FROM rate_records r2
        WHERE r2.market = r.market AND r2.base = r.base AND r2.quote = r.quote
        ORDER BY r2.recorded_at DESC, r2.rowid DESC LIMIT 1
      )
      ORDER BY r.market, r.base, r.quote`,
    );
    this.selectLatestByMarket = connection.prepare(`
      SELECT r.* FROM rate_records r
      WHERE r.market = ?
        AND r.rowid = (
          SELECT r2.rowid FROM rate_records r2
          WHERE r2.market = r.market AND r2.base = r.base AND r2.quote = r.quote
          ORDER BY r2.recorded_at DESC, r2.rowid DESC LIMIT 1
        )
      ORDER BY r.base, r.quote`,
    );
    this.selectLatestForPair = connection.prepare(`
      SELECT * FROM rate_records
      WHERE market = ? AND base = ? AND quote = ?
      ORDER BY recorded_at DESC, rowid DESC LIMIT 1`,
    );
    this.selectHistory = connection.prepare(`
      SELECT * FROM rate_records
      WHERE market = ? AND base = ? AND quote = ? AND recorded_at >= ?
      ORDER BY recorded_at ASC`,
    );
    this.countAll = connection.prepare('SELECT COUNT(*) AS total FROM rate_records');
  }

  async latest(market?: Market): Promise<readonly RateRecord[]> {
    const rows = (market
      ? this.selectLatestByMarket.all(market)
      : this.selectAllLatest.all()) as RateRow[];
    return rows.map(toRateRecord);
  }

  async latestForPair(market: Market, pair: RatePair): Promise<RateRecord | null> {
    const row = this.selectLatestForPair.get(
      market,
      pair.base,
      pair.quote,
    ) as RateRow | undefined;
    return row ? toRateRecord(row) : null;
  }

  async history(pair: RatePair, market: Market, since: Date): Promise<readonly RateRecord[]> {
    const rows = this.selectHistory.all(
      market,
      pair.base,
      pair.quote,
      since.toISOString(),
    ) as RateRow[];
    return rows.map(toRateRecord);
  }

  async save(record: RateRecord): Promise<void> {
    this.insert.run(toRow(record));
  }

  async saveMany(records: readonly RateRecord[]): Promise<void> {
    if (records.length === 0) {
      return;
    }
    this.connection.transaction(() => {
      for (const record of records) {
        this.insert.run(toRow(record));
      }
    });
  }

  async count(): Promise<number> {
    const row = this.countAll.get() as { total: number };
    return row.total;
  }
}

function toRow(record: RateRecord): Record<string, string | number> {
  return {
    id: record.id,
    market: record.market,
    base: record.pair.base,
    quote: record.pair.quote,
    buy: record.buy.amount,
    sell: record.sell.amount,
    source: record.source,
    recorded_at: record.recordedAt.toISOString(),
  };
}

function toRateRecord(row: RateRow): RateRecord {
  const quote = row.quote as CurrencyCode;
  return RateRecord.create({
    id: row.id,
    market: row.market as Market,
    pair: RatePair.create(row.base as CurrencyCode, quote),
    buy: Money.create(row.buy, quote),
    sell: Money.create(row.sell, quote),
    source: row.source as Source,
    recordedAt: new Date(row.recorded_at),
  });
}
