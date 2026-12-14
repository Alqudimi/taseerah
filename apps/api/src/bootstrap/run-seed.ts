import { seedDemoData } from './demo-data';
import { CryptoIdGenerator } from '../infrastructure/id/crypto-id-generator';
import { SystemClock } from '../infrastructure/time/system-clock';
import { SqlitePriceRepository } from '../infrastructure/persistence/sqlite/sqlite-price.repository';
import { SqliteRateRepository } from '../infrastructure/persistence/sqlite/sqlite-rate.repository';
import { SqliteConnection } from '../infrastructure/persistence/sqlite/sqlite-connection';
import { ensureSchema } from '../infrastructure/persistence/sqlite/sqlite-schema';
import { provideConfig } from '../config/config.provider';

/**
 * أداة سطر أوامر لزرع البيانات التجريبية يدويًا.
 * تُبنى الكائنات مباشرة دون أي إطار — برهان عملي على فصل الطبقات:
 * npm run seed -w apps/api
 */
async function main(): Promise<void> {
  const config = provideConfig();
  if (config.PERSISTENCE !== 'sqlite') {
    console.error('الزرع اليدوي يدعم وضع sqlite فقط (PERSISTENCE=sqlite).');
    process.exitCode = 1;
    return;
  }
  const connection = new SqliteConnection(config.DB_PATH);
  ensureSchema(connection);
  try {
    const result = await seedDemoData({
      rates: new SqliteRateRepository(connection),
      prices: new SqlitePriceRepository(connection),
      clock: new SystemClock(),
      ids: new CryptoIdGenerator(),
    });
    console.log(
      `تم زرع ${result.rateRecords} سجل صرف و${result.priceRecords} سجل سعر سلعة — جميعها موسومة كمصدر DEMO.`,
    );
  } finally {
    connection.close();
  }
}

void main();
