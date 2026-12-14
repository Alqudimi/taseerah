import { Inject, Module, type OnModuleDestroy } from '@nestjs/common';
import { provideConfig } from '../../config/config.provider';
import type { AppConfig } from '../../config/config.provider';
import {
  API_CLIENT_REPOSITORY,
  APP_CONFIG,
  PRICE_REPOSITORY,
  RATE_REPOSITORY,
  REPORT_REPOSITORY,
} from '../../application/tokens';
import { InMemoryApiClientRepository } from './memory/memory-api-client.repository';
import { InMemoryPriceRepository } from './memory/memory-price.repository';
import { InMemoryRateRepository } from './memory/memory-rate.repository';
import { InMemoryReportRepository } from './memory/memory-report.repository';
import { SqliteConnection } from './sqlite/sqlite-connection';
import { SqliteApiClientRepository } from './sqlite/sqlite-api-client.repository';
import { SqlitePriceRepository } from './sqlite/sqlite-price.repository';
import { SqliteRateRepository } from './sqlite/sqlite-rate.repository';
import { SqliteReportRepository } from './sqlite/sqlite-report.repository';
import { ensureSchema } from './sqlite/sqlite-schema';

/** رمز اتصال SQLite — لا يُستخدم خارج هذه الوحدة. */
export const SQLITE_CONNECTION = Symbol('SQLITE_CONNECTION');

/**
 * جذر التركيب للثبات (Persistence) — يختار المحرك من الإعدادات:
 * SQLite في الإنتاج والذاكرة في الاختبارات، دون تغيير سطر واحد في منطق الأعمال.
 */
@Module({
  providers: [
    {
      provide: APP_CONFIG,
      useFactory: provideConfig,
    },
    {
      provide: SQLITE_CONNECTION,
      useFactory: (config: AppConfig): SqliteConnection | null => {
        if (config.PERSISTENCE !== 'sqlite') {
          return null;
        }
        const connection = new SqliteConnection(config.DB_PATH);
        ensureSchema(connection);
        return connection;
      },
      inject: [APP_CONFIG],
    },
    {
      provide: RATE_REPOSITORY,
      useFactory: (connection: SqliteConnection | null) =>
        connection ? new SqliteRateRepository(connection) : new InMemoryRateRepository(),
      inject: [SQLITE_CONNECTION],
    },
    {
      provide: PRICE_REPOSITORY,
      useFactory: (connection: SqliteConnection | null) =>
        connection ? new SqlitePriceRepository(connection) : new InMemoryPriceRepository(),
      inject: [SQLITE_CONNECTION],
    },
    {
      provide: REPORT_REPOSITORY,
      useFactory: (connection: SqliteConnection | null) =>
        connection ? new SqliteReportRepository(connection) : new InMemoryReportRepository(),
      inject: [SQLITE_CONNECTION],
    },
    {
      provide: API_CLIENT_REPOSITORY,
      useFactory: (connection: SqliteConnection | null) =>
        connection
          ? new SqliteApiClientRepository(connection)
          : new InMemoryApiClientRepository(),
      inject: [SQLITE_CONNECTION],
    },
  ],
  exports: [
    APP_CONFIG,
    RATE_REPOSITORY,
    PRICE_REPOSITORY,
    REPORT_REPOSITORY,
    API_CLIENT_REPOSITORY,
  ],
})
export class PersistenceModule implements OnModuleDestroy {
  constructor(
    @Inject(SQLITE_CONNECTION)
    private readonly connection: SqliteConnection | null,
  ) {}

  onModuleDestroy(): void {
    this.connection?.close();
  }
}
