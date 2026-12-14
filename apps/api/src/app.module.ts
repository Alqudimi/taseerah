import { Module, type Provider } from '@nestjs/common';
import {
  API_CLIENT_REPOSITORY,
  CLOCK,
  ID_GENERATOR,
  KEY_HASHER,
  PRICE_REPOSITORY,
  RATE_REPOSITORY,
  REPORT_REPOSITORY,
} from './application/tokens';
import type { Clock, IdGenerator } from './application/ports';
import { AuthenticateApiKeyUseCase } from './application/api-keys/authenticate-api-key.use-case';
import { IssueApiKeyUseCase } from './application/api-keys/issue-api-key.use-case';
import { IngestVerifiedReportUseCase } from './application/ingest/ingest-verified-report.use-case';
import { GetLatestPricesUseCase } from './application/prices/get-latest-prices.use-case';
import { ConvertCurrencyUseCase } from './application/rates/convert-currency.use-case';
import { GetLatestRatesUseCase } from './application/rates/get-latest-rates.use-case';
import { GetRateHistoryUseCase } from './application/rates/get-rate-history.use-case';
import { ListReportsUseCase } from './application/reports/list-reports.use-case';
import { ReviewReportUseCase } from './application/reports/review-report.use-case';
import { SubmitReportUseCase } from './application/reports/submit-report.use-case';
import type { PriceRepository } from './domain/repositories/price-repository';
import type { RateRepository } from './domain/repositories/rate-repository';
import type { ReportRepository } from './domain/repositories/report-repository';
import type { ApiClientRepository } from './domain/repositories/api-client-repository';
import { CryptoIdGenerator } from './infrastructure/id/crypto-id-generator';
import { PersistenceModule } from './infrastructure/persistence/persistence.module';
import { RateLimiterService } from './infrastructure/rate-limit/rate-limiter.service';
import { Sha256KeyHasher } from './infrastructure/security/sha256-key-hasher';
import { SystemClock } from './infrastructure/time/system-clock';
import { AdminController } from './presentation/controllers/admin.controller';
import { ConvertController } from './presentation/controllers/convert.controller';
import { HealthController } from './presentation/controllers/health.controller';
import { MetaController } from './presentation/controllers/meta.controller';
import { PricesController } from './presentation/controllers/prices.controller';
import { RatesController } from './presentation/controllers/rates.controller';
import { ReportsController } from './presentation/controllers/reports.controller';
import { AdminGuard } from './presentation/guards/admin.guard';
import { ApiKeyGuard } from './presentation/guards/api-key.guard';
import { RateLimitGuard } from './presentation/guards/rate-limit.guard';
import { DemoSeeder } from './bootstrap/demo-seeder';

/**
 * جذر التركيب — المكان الوحيد الذي يجمع فيه كل شيء.
 * حالات الاستخدام تُصنع بمصانع صريحة (لا تعرف أبدًا اسم NestJS)،
 * والمستودعات تأتي من وحدة الثبات حسب المحرك المختار في الإعدادات.
 */
const useCaseProviders: Provider[] = [
  {
    provide: GetLatestRatesUseCase,
    useFactory: (rates: RateRepository, clock: Clock) =>
      new GetLatestRatesUseCase({ rates, clock }),
    inject: [RATE_REPOSITORY, CLOCK],
  },
  {
    provide: GetRateHistoryUseCase,
    useFactory: (rates: RateRepository, clock: Clock) =>
      new GetRateHistoryUseCase({ rates, clock }),
    inject: [RATE_REPOSITORY, CLOCK],
  },
  {
    provide: ConvertCurrencyUseCase,
    useFactory: (rates: RateRepository, clock: Clock) =>
      new ConvertCurrencyUseCase({ rates, clock }),
    inject: [RATE_REPOSITORY, CLOCK],
  },
  {
    provide: GetLatestPricesUseCase,
    useFactory: (prices: PriceRepository, clock: Clock) =>
      new GetLatestPricesUseCase({ prices, clock }),
    inject: [PRICE_REPOSITORY, CLOCK],
  },
  {
    provide: SubmitReportUseCase,
    useFactory: (reports: ReportRepository, clock: Clock, ids: IdGenerator) =>
      new SubmitReportUseCase({ reports, clock, ids }),
    inject: [REPORT_REPOSITORY, CLOCK, ID_GENERATOR],
  },
  {
    provide: ReviewReportUseCase,
    useFactory: (
      reports: ReportRepository,
      rates: RateRepository,
      prices: PriceRepository,
      clock: Clock,
      ids: IdGenerator,
    ) => new ReviewReportUseCase({ reports, rates, prices, clock, ids }),
    inject: [REPORT_REPOSITORY, RATE_REPOSITORY, PRICE_REPOSITORY, CLOCK, ID_GENERATOR],
  },
  {
    provide: ListReportsUseCase,
    useFactory: (reports: ReportRepository) => new ListReportsUseCase({ reports }),
    inject: [REPORT_REPOSITORY],
  },
  {
    provide: IngestVerifiedReportUseCase,
    useFactory: (
      reports: ReportRepository,
      rates: RateRepository,
      prices: PriceRepository,
      clock: Clock,
      ids: IdGenerator,
    ) => new IngestVerifiedReportUseCase({ reports, rates, prices, clock, ids }),
    inject: [REPORT_REPOSITORY, RATE_REPOSITORY, PRICE_REPOSITORY, CLOCK, ID_GENERATOR],
  },
  {
    provide: IssueApiKeyUseCase,
    useFactory: (
      clients: ApiClientRepository,
      clock: Clock,
      ids: IdGenerator,
      hasher: Sha256KeyHasher,
    ) => new IssueApiKeyUseCase({ clients, clock, ids, hasher }),
    inject: [API_CLIENT_REPOSITORY, CLOCK, ID_GENERATOR, KEY_HASHER],
  },
  {
    provide: AuthenticateApiKeyUseCase,
    useFactory: (clients: ApiClientRepository, clock: Clock, hasher: Sha256KeyHasher) =>
      new AuthenticateApiKeyUseCase({ clients, clock, hasher }),
    inject: [API_CLIENT_REPOSITORY, CLOCK, KEY_HASHER],
  },
];

@Module({
  imports: [PersistenceModule],
  controllers: [
    HealthController,
    MetaController,
    RatesController,
    PricesController,
    ConvertController,
    ReportsController,
    AdminController,
  ],
  providers: [
    { provide: CLOCK, useClass: SystemClock },
    { provide: ID_GENERATOR, useClass: CryptoIdGenerator },
    { provide: KEY_HASHER, useClass: Sha256KeyHasher },
    RateLimiterService,
    AdminGuard,
    ApiKeyGuard,
    RateLimitGuard,
    DemoSeeder,
    ...useCaseProviders,
  ],
})
export class AppModule {}
