import { Inject, Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import {
  APP_CONFIG,
  CLOCK,
  ID_GENERATOR,
  PRICE_REPOSITORY,
  RATE_REPOSITORY,
} from '../application/tokens';
import type { Clock, IdGenerator } from '../application/ports';
import type { AppConfig } from '../config/config.provider';
import type { PriceRepository } from '../domain/repositories/price-repository';
import type { RateRepository } from '../domain/repositories/rate-repository';
import { seedDemoData } from './demo-data';

/**
 * بذر البيانات التجريبية عند أول إقلاع فقط (قاعدة البيانات فارغة)
 * حتى يعمل التطبيق كاملًا فورًا في بيئة التطوير دون أي إعداد إضافي.
 */
@Injectable()
export class DemoSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(DemoSeeder.name);

  constructor(
    @Inject(APP_CONFIG)
    private readonly config: AppConfig,
    @Inject(RATE_REPOSITORY)
    private readonly rates: RateRepository,
    @Inject(PRICE_REPOSITORY)
    private readonly prices: PriceRepository,
    @Inject(CLOCK)
    private readonly clock: Clock,
    @Inject(ID_GENERATOR)
    private readonly ids: IdGenerator,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (!this.config.SEED_DEMO) {
      return;
    }
    const [rateCount, priceCount] = await Promise.all([
      this.rates.count(),
      this.prices.count(),
    ]);
    if (rateCount > 0 || priceCount > 0) {
      return;
    }
    const result = await seedDemoData({
      rates: this.rates,
      prices: this.prices,
      clock: this.clock,
      ids: this.ids,
    });
    this.logger.log(
      `زُرعت بيانات تجريبية (موسومة DEMO): ${result.rateRecords} سجل صرف و${result.priceRecords} سجل سعر سلعة`,
    );
  }
}
