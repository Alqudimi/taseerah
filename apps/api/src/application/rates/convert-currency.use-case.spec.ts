import { describe, expect, it } from 'vitest';
import { ConvertCurrencyUseCase } from './convert-currency.use-case';
import { UnprocessableError } from '../../domain/errors';
import { InMemoryRateRepository } from '../../infrastructure/persistence/memory/memory-rate.repository';
import { RateRecord } from '../../domain/entities/rate-record';
import { Money } from '../../domain/value-objects/money';
import { RatePair } from '../../domain/value-objects/rate-pair';
import { fixedClock } from '../../testing/stubs';

function buildRate(buy: number, sell: number, minutesAgo = 10): RateRecord {
  return RateRecord.create({
    id: `rate-${buy}-${sell}-${minutesAgo}`,
    market: 'SANAA',
    pair: RatePair.create('USD', 'YER'),
    buy: Money.create(buy, 'YER'),
    sell: Money.create(sell, 'YER'),
    source: 'DEMO',
    recordedAt: new Date(Date.now() - minutesAgo * 60_000),
  });
}

describe('ConvertCurrencyUseCase', () => {
  it('converts using the direct pair mid rate', async () => {
    const repo = new InMemoryRateRepository();
    await repo.save(buildRate(530, 532)); // mid = 531

    const useCase = new ConvertCurrencyUseCase({
      rates: repo,
      clock: fixedClock('2026-12-13T12:00:00Z'),
    });

    const result = await useCase.execute({ amount: 100, from: 'USD', to: 'YER', market: 'SANAA' });
    expect(result.rate).toBe(531);
    expect(result.result).toBe(53_100);
    expect(result.market).toBe('SANAA');
  });

  it('converts in reverse using the inverse mid rate', async () => {
    const repo = new InMemoryRateRepository();
    await repo.save(buildRate(530, 532));

    const useCase = new ConvertCurrencyUseCase({
      rates: repo,
      clock: fixedClock('2026-12-13T12:00:00Z'),
    });

    const result = await useCase.execute({ amount: 1000, from: 'YER', to: 'USD', market: 'SANAA' });
    expect(result.rate).toBeCloseTo(1 / 531, 6);
    expect(result.result).toBeCloseTo(1000 / 531, 2);
  });

  it('bridges through YER when no direct pair exists', async () => {
    const repo = new InMemoryRateRepository();
    await repo.saveMany([
      buildRate(530, 532),
      RateRecord.create({
        id: 'sar-rate',
        market: 'SANAA',
        pair: RatePair.create('SAR', 'YER'),
        buy: Money.create(140.8, 'YER'),
        sell: Money.create(141.2, 'YER'),
        source: 'DEMO',
        recordedAt: new Date(Date.now() - 5 * 60_000),
      }),
    ]);

    const useCase = new ConvertCurrencyUseCase({
      rates: repo,
      clock: fixedClock('2026-12-13T12:00:00Z'),
    });

    const result = await useCase.execute({ amount: 100, from: 'SAR', to: 'USD' });
    // 100 SAR = 14100 YER تقريبًا → يقابلها ~26.55 USD بسعر وسطي 531
    expect(result.result).toBeCloseTo((100 * 141) / 531, 1);
  });

  it('falls back to the default market when none is provided', async () => {
    const repo = new InMemoryRateRepository();
    await repo.save(buildRate(530, 532));

    const useCase = new ConvertCurrencyUseCase({
      rates: repo,
      clock: fixedClock('2026-12-13T12:00:00Z'),
    });

    const result = await useCase.execute({ amount: 1, from: 'USD', to: 'YER' });
    expect(result.market).toBe('SANAA');
  });

  it('throws a descriptive error when no route can compose', async () => {
    const useCase = new ConvertCurrencyUseCase({
      rates: new InMemoryRateRepository(),
      clock: fixedClock('2026-12-13T12:00:00Z'),
    });

    await expect(
      useCase.execute({ amount: 10, from: 'USD', to: 'EUR', market: 'ADEN' }),
    ).rejects.toThrow(UnprocessableError);
  });
});
