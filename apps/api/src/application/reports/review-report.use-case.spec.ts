import { describe, expect, it } from 'vitest';
import {
  InvalidTransitionError,
  RecordNotFoundError,
  ValidationError,
} from '../../domain/errors';
import { InMemoryPriceRepository } from '../../infrastructure/persistence/memory/memory-price.repository';
import { InMemoryRateRepository } from '../../infrastructure/persistence/memory/memory-rate.repository';
import { InMemoryReportRepository } from '../../infrastructure/persistence/memory/memory-report.repository';
import { fixedClock, sequenceIdGenerator } from '../../testing/stubs';
import { ReviewReportUseCase } from './review-report.use-case';
import { SubmitReportUseCase } from './submit-report.use-case';

interface ReviewSut {
  submit: SubmitReportUseCase;
  review: ReviewReportUseCase;
  reports: InMemoryReportRepository;
  rates: InMemoryRateRepository;
  prices: InMemoryPriceRepository;
}

function buildSut(): ReviewSut {
  const reports = new InMemoryReportRepository();
  const rates = new InMemoryRateRepository();
  const prices = new InMemoryPriceRepository();
  const clock = fixedClock('2026-12-13T12:00:00Z');
  const ids = sequenceIdGenerator().generator;

  const submit = new SubmitReportUseCase({ reports, clock, ids });
  const review = new ReviewReportUseCase({ reports, rates, prices, clock, ids });

  return { submit, review, reports, rates, prices };
}

describe('Report review flow', () => {
  it('publishes a rate to the market upon approval', async () => {
    const sut = buildSut();
    const { id } = await sut.submit.execute({
      type: 'RATE',
      payload: { market: 'SANAA', base: 'USD', quote: 'YER', buy: 530, sell: 532 },
    });

    const reviewed = await sut.review.execute({ reportId: id, decision: 'APPROVE', note: 'تم' });

    expect(reviewed.status).toBe('APPROVED');
    expect(await sut.rates.count()).toBe(1);
    const [published] = await sut.rates.latest('SANAA');
    expect(published?.buy.amount).toBe(530);
    expect(published?.source).toBe('COMMUNITY');
  });

  it('publishes a commodity price upon approval', async () => {
    const sut = buildSut();
    const { id } = await sut.submit.execute({
      type: 'PRICE',
      payload: { commodity: 'GOLD_21', city: 'ADEN', amount: 214_000 },
    });

    await sut.review.execute({ reportId: id, decision: 'APPROVE' });

    expect(await sut.prices.count()).toBe(1);
    const [published] = await sut.prices.latest('ADEN');
    expect(published?.amount.amount).toBe(214_000);
  });

  it('requires a reason note to reject a report', async () => {
    const sut = buildSut();
    const { id } = await sut.submit.execute({
      type: 'PRICE',
      payload: { commodity: 'DIESEL', city: 'TAIZ', amount: 2_200 },
    });

    await expect(
      sut.review.execute({ reportId: id, decision: 'REJECT' }),
    ).rejects.toThrow(ValidationError);
    expect(await sut.prices.count()).toBe(0);
  });

  it('rejects a report without publishing anything', async () => {
    const sut = buildSut();
    const { id } = await sut.submit.execute({
      type: 'PRICE',
      payload: { commodity: 'DIESEL', city: 'TAIZ', amount: 2_200 },
    });

    const reviewed = await sut.review.execute({
      reportId: id,
      decision: 'REJECT',
      note: 'السعر غير واقعي',
    });

    expect(reviewed.status).toBe('REJECTED');
    expect(reviewed.reviewNote).toBe('السعر غير واقعي');
    expect(await sut.prices.count()).toBe(0);
  });

  it('fails on unknown report id', async () => {
    const sut = buildSut();
    await expect(
      sut.review.execute({ reportId: 'missing', decision: 'APPROVE' }),
    ).rejects.toThrow(RecordNotFoundError);
  });

  it('never allows reviewing the same report twice', async () => {
    const sut = buildSut();
    const { id } = await sut.submit.execute({
      type: 'RATE',
      payload: { market: 'SANAA', base: 'USD', quote: 'YER', buy: 530, sell: 532 },
    });
    await sut.review.execute({ reportId: id, decision: 'APPROVE' });

    await expect(
      sut.review.execute({ reportId: id, decision: 'REJECT', note: 'تغيير الرأي' }),
    ).rejects.toThrow(InvalidTransitionError);
  });
});
