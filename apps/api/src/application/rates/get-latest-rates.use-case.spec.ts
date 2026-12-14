import { describe, expect, it } from 'vitest';
import { GetLatestRatesUseCase } from './get-latest-rates.use-case';
import { InMemoryRateRepository } from '../../infrastructure/persistence/memory/memory-rate.repository';
import { RateRecord } from '../../domain/entities/rate-record';
import { Money } from '../../domain/value-objects/money';
import { RatePair } from '../../domain/value-objects/rate-pair';
import { fixedClock, sequenceIdGenerator } from '../../testing/stubs';

function buildRateRecord(
  minutesAgo: number,
  pair: { base: 'USD' | 'SAR'; quote: 'YER' },
  buy: number,
  sell: number,
  market: 'SANAA' | 'ADEN' = 'SANAA',
): RateRecord {
  const recordedAt = new Date(Date.now() - minutesAgo * 60_000);
  return RateRecord.create({
    id: `rate-${minutesAgo}-${pair.base}`,
    market,
    pair: RatePair.create(pair.base, pair.quote),
    buy: Money.create(buy, pair.quote),
    sell: Money.create(sell, pair.quote),
    source: 'DEMO',
    recordedAt,
  });
}

describe('GetLatestRatesUseCase', () => {
  it('returns only the newest record per currency pair', async () => {
    const repo = new InMemoryRateRepository();
    await repo.saveMany([
      buildRateRecord(120, { base: 'USD', quote: 'YER' }, 520, 522),
      buildRateRecord(30, { base: 'USD', quote: 'YER' }, 530, 532),
      buildRateRecord(10, { base: 'SAR', quote: 'YER' }, 141, 142),
    ]);

    const useCase = new GetLatestRatesUseCase({
      rates: repo,
      clock: fixedClock('2026-12-13T12:00:00Z'),
    });

    const response = await useCase.execute({});

    expect(response.rates).toHaveLength(2);
    const usd = response.rates.find((rate) => rate.base === 'USD');
    expect(usd?.buy).toBe(530);
    expect(usd?.sell).toBe(532);
  });

  it('filters by market when provided', async () => {
    const repo = new InMemoryRateRepository();
    const ids = sequenceIdGenerator().generator;
    const at = (minutesAgo: number): Date => new Date(Date.now() - minutesAgo * 60_000);
    await repo.saveMany([
      RateRecord.create({
        id: ids.next(),
        market: 'SANAA',
        pair: RatePair.create('USD', 'YER'),
        buy: Money.create(530, 'YER'),
        sell: Money.create(532, 'YER'),
        source: 'DEMO',
        recordedAt: at(5),
      }),
      RateRecord.create({
        id: ids.next(),
        market: 'ADEN',
        pair: RatePair.create('USD', 'YER'),
        buy: Money.create(2040, 'YER'),
        sell: Money.create(2050, 'YER'),
        source: 'DEMO',
        recordedAt: at(3),
      }),
    ]);

    const useCase = new GetLatestRatesUseCase({
      rates: repo,
      clock: fixedClock('2026-12-13T12:00:00Z'),
    });
    const response = await useCase.execute({ market: 'ADEN' });

    expect(response.rates).toHaveLength(1);
    expect(response.rates[0]?.market).toBe('ADEN');
    expect(response.rates[0]?.sell).toBe(2050);
  });

  it('returns an empty list when no records exist', async () => {
    const useCase = new GetLatestRatesUseCase({
      rates: new InMemoryRateRepository(),
      clock: fixedClock('2026-12-13T12:00:00Z'),
    });
    const response = await useCase.execute({});
    expect(response.rates).toEqual([]);
  });
});
