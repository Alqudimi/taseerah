import type { City, CommodityCategory, CommodityCode, Source } from '@taseerah/shared';
import { COMMODITIES } from '@taseerah/shared';
import { PriceRecord } from '../../../domain/entities/price-record';
import type { PriceRepository } from '../../../domain/repositories/price-repository';
import { Money } from '../../../domain/value-objects/money';
import type { SqliteConnection } from './sqlite-connection';

interface PriceRow {
  id: string;
  commodity: string;
  city: string;
  amount: number;
  source: string;
  recorded_at: string;
}

export class SqlitePriceRepository implements PriceRepository {
  private readonly insert;
  private readonly selectAllLatest;
  private readonly selectLatestByCity;
  private readonly selectHistory;
  private readonly countAll;

  constructor(private readonly connection: SqliteConnection) {
    this.insert = connection.prepare(
      `INSERT OR REPLACE INTO price_records (id, commodity, city, amount, source, recorded_at)
       VALUES (@id, @commodity, @city, @amount, @source, @recorded_at)`,
    );
    this.selectAllLatest = connection.prepare(`
      SELECT p.* FROM price_records p
      WHERE p.rowid = (
        SELECT p2.rowid FROM price_records p2
        WHERE p2.commodity = p.commodity AND p2.city = p.city
        ORDER BY p2.recorded_at DESC, p2.rowid DESC LIMIT 1
      )
      ORDER BY p.commodity, p.city`,
    );
    this.selectLatestByCity = connection.prepare(`
      SELECT p.* FROM price_records p
      WHERE p.city = ?
        AND p.rowid = (
          SELECT p2.rowid FROM price_records p2
          WHERE p2.commodity = p.commodity AND p2.city = p.city
          ORDER BY p2.recorded_at DESC, p2.rowid DESC LIMIT 1
        )
      ORDER BY p.commodity`,
    );
    this.selectHistory = connection.prepare(`
      SELECT * FROM price_records
      WHERE commodity = ? AND city = ? AND recorded_at >= ?
      ORDER BY recorded_at ASC`,
    );
    this.countAll = connection.prepare('SELECT COUNT(*) AS total FROM price_records');
  }

  async latest(city?: City, category?: CommodityCategory): Promise<readonly PriceRecord[]> {
    const rows = (city
      ? this.selectLatestByCity.all(city)
      : this.selectAllLatest.all()) as PriceRow[];
    const records = rows.map(toPriceRecord);
    if (!category) {
      return records;
    }
    return records.filter((record) => COMMODITIES[record.commodity].category === category);
  }

  async history(
    commodity: CommodityCode,
    city: City,
    since: Date,
  ): Promise<readonly PriceRecord[]> {
    const rows = this.selectHistory.all(commodity, city, since.toISOString()) as PriceRow[];
    return rows.map(toPriceRecord);
  }

  async save(record: PriceRecord): Promise<void> {
    this.insert.run(toRow(record));
  }

  async saveMany(records: readonly PriceRecord[]): Promise<void> {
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

function toRow(record: PriceRecord): Record<string, string | number> {
  return {
    id: record.id,
    commodity: record.commodity,
    city: record.city,
    amount: record.amount.amount,
    source: record.source,
    recorded_at: record.recordedAt.toISOString(),
  };
}

function toPriceRecord(row: PriceRow): PriceRecord {
  return PriceRecord.create({
    id: row.id,
    commodity: row.commodity as CommodityCode,
    city: row.city as City,
    amount: Money.create(row.amount, 'YER'),
    source: row.source as Source,
    recordedAt: new Date(row.recorded_at),
  });
}
