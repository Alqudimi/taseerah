import type {
  City,
  CurrencyCode,
  Market,
  CommodityCode,
} from '@taseerah/shared';
import { roundTo } from '@taseerah/shared';
import type { Clock, IdGenerator } from '../application/ports';
import { PriceRecord } from '../domain/entities/price-record';
import { RateRecord } from '../domain/entities/rate-record';
import type { PriceRepository } from '../domain/repositories/price-repository';
import type { RateRepository } from '../domain/repositories/rate-repository';
import { Money } from '../domain/value-objects/money';
import { RatePair } from '../domain/value-objects/rate-pair';

/**
 * بذر بيانات تجريبية حتمية (Deterministic) — نفس البذرة تعطي نفس البيانات دائمًا.
 * البيانات موسومة بمصدر DEMO وتظهر في الواجهة بعلامة «بيانات تجريبية» بوضوح.
 */

export interface SeedDemoDataDeps {
  readonly rates: RateRepository;
  readonly prices: PriceRepository;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

export interface SeedDemoDataResult {
  readonly rateRecords: number;
  readonly priceRecords: number;
}

const SEED_RANDOM_START = 2026_12_13;
const HISTORY_DAYS = 90;

interface RateWalkConfig {
  readonly market: Market;
  readonly base: CurrencyCode;
  readonly start: number;
  readonly spread: number;
  readonly volatility: number;
}

const RATE_WALKS: readonly RateWalkConfig[] = [
  { market: 'SANAA', base: 'USD', start: 532, spread: 2, volatility: 3 },
  { market: 'SANAA', base: 'SAR', start: 141.5, spread: 0.5, volatility: 0.4 },
  { market: 'SANAA', base: 'AED', start: 144.8, spread: 0.5, volatility: 0.5 },
  { market: 'ADEN', base: 'USD', start: 2_040, spread: 10, volatility: 25 },
  { market: 'ADEN', base: 'SAR', start: 542, spread: 2, volatility: 7 },
  { market: 'ADEN', base: 'AED', start: 555, spread: 2, volatility: 7 },
];

/** عيار 21 (مرجع) لكل مدينة على أساس سعر صرف السوق المحلي. */
const GOLD_21K_ANCHOR_BY_CITY: Readonly<Record<string, number>> = {
  SANAA: 55_800,
  ADEN: 214_000,
  TAIZ: 208_000,
};

const GOLD_CITIES: readonly City[] = ['SANAA', 'ADEN', 'TAIZ'];
const GOLD_KARAT_MULTIPLIERS: Readonly<Record<string, number>> = {
  GOLD_24: 24 / 21,
  GOLD_22: 22 / 21,
  GOLD_21: 1,
  GOLD_18: 18 / 21,
};

interface FuelWalkConfig {
  readonly commodity: CommodityCode;
  readonly city: City;
  readonly start: number;
  readonly volatility: number;
}

const FUEL_WALKS: readonly FuelWalkConfig[] = [
  { commodity: 'PETROL', city: 'SANAA', start: 1_600, volatility: 30 },
  { commodity: 'DIESEL', city: 'SANAA', start: 1_450, volatility: 25 },
  { commodity: 'MAZOUT', city: 'SANAA', start: 1_150, volatility: 20 },
  { commodity: 'GAS_CYLINDER', city: 'SANAA', start: 9_200, volatility: 150 },
  { commodity: 'PETROL', city: 'ADEN', start: 2_950, volatility: 60 },
  { commodity: 'DIESEL', city: 'ADEN', start: 2_700, volatility: 55 },
  { commodity: 'MAZOUT', city: 'ADEN', start: 2_150, volatility: 45 },
  { commodity: 'GAS_CYLINDER', city: 'ADEN', start: 14_800, volatility: 250 },
  { commodity: 'PETROL', city: 'TAIZ', start: 2_400, volatility: 50 },
  { commodity: 'DIESEL', city: 'TAIZ', start: 2_200, volatility: 45 },
  { commodity: 'MAZOUT', city: 'TAIZ', start: 1_800, volatility: 40 },
  { commodity: 'GAS_CYLINDER', city: 'TAIZ', start: 12_400, volatility: 200 },
];

/** مولد عشوائي حتمي Mulberry32 — مُستخدم في بيانات العرض فقط. */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function nextWalkValue(previous: number, config: { start: number; volatility: number }, random: () => number): number {
  const lowerBound = config.start * 0.85;
  const upperBound = config.start * 1.15;
  const drift = (random() - 0.5) * 2 * config.volatility;
  return Math.min(Math.max(previous + drift, lowerBound), upperBound);
}

export async function seedDemoData(deps: SeedDemoDataDeps): Promise<SeedDemoDataResult> {
  const random = createSeededRandom(SEED_RANDOM_START);
  const today = deps.clock.now();
  const dayMs = 86_400_000;

  const rateRecords: RateRecord[] = [];
  const priceRecords: PriceRecord[] = [];

  for (const walk of RATE_WALKS) {
    let value = walk.start;
    for (let day = HISTORY_DAYS - 1; day >= 0; day -= 1) {
      value = nextWalkValue(value, walk, random);
      const recordedAt = new Date(today.getTime() - day * dayMs);
      recordedAt.setUTCHours(7, Math.floor(random() * 59), 0, 0);
      const mid = roundTo(value, 2);
      rateRecords.push(
        RateRecord.create({
          id: deps.ids.next(),
          market: walk.market,
          pair: RatePair.create(walk.base, 'YER'),
          buy: Money.create(roundTo(mid - walk.spread / 2, 2), 'YER'),
          sell: Money.create(roundTo(mid + walk.spread / 2, 2), 'YER'),
          source: 'DEMO',
          recordedAt,
        }),
      );
    }
  }

  for (const city of GOLD_CITIES) {
    const anchor = GOLD_21K_ANCHOR_BY_CITY[city];
    if (anchor === undefined) {
      continue;
    }
    let gold21 = anchor;
    for (let day = HISTORY_DAYS - 1; day >= 0; day -= 1) {
      gold21 = nextWalkValue(gold21, { start: anchor, volatility: anchor * 0.004 }, random);
      const recordedAt = new Date(today.getTime() - day * dayMs);
      recordedAt.setUTCHours(8, Math.floor(random() * 59), 0, 0);
      for (const [karat, multiplier] of Object.entries(GOLD_KARAT_MULTIPLIERS)) {
        priceRecords.push(
          PriceRecord.create({
            id: deps.ids.next(),
            commodity: karat as CommodityCode,
            city,
            amount: Money.create(roundTo(gold21 * multiplier, 0), 'YER'),
            source: 'DEMO',
            recordedAt,
          }),
        );
      }
    }
  }

  for (const walk of FUEL_WALKS) {
    let value = walk.start;
    for (let day = HISTORY_DAYS - 1; day >= 0; day -= 1) {
      value = nextWalkValue(value, walk, random);
      const recordedAt = new Date(today.getTime() - day * dayMs);
      recordedAt.setUTCHours(9, Math.floor(random() * 59), 0, 0);
      priceRecords.push(
        PriceRecord.create({
          id: deps.ids.next(),
          commodity: walk.commodity,
          city: walk.city,
          amount: Money.create(roundTo(value, 0), 'YER'),
          source: 'DEMO',
          recordedAt,
        }),
      );
    }
  }

  await deps.rates.saveMany(rateRecords);
  await deps.prices.saveMany(priceRecords);

  return { rateRecords: rateRecords.length, priceRecords: priceRecords.length };
}
