import { describe, expect, it } from 'vitest';
import { InvalidTransitionError, ValidationError } from '../errors';
import { Report } from './report';

const baseProps = {
  id: 'report-1',
  type: 'RATE' as const,
  payload: {
    type: 'RATE' as const,
    market: 'SANAA' as const,
    base: 'USD' as const,
    quote: 'YER' as const,
    buy: 530,
    sell: 532,
  },
  submittedAt: new Date('2026-12-13T08:00:00Z'),
};

describe('Report', () => {
  it('creates a pending report without a decision trail', () => {
    const report = Report.create({ ...baseProps, status: 'PENDING' });
    expect(report.isPending()).toBe(true);
    expect(report.reviewedAt).toBeUndefined();
  });

  it('rejects a pending report that carries review data', () => {
    expect(() =>
      Report.create({
        ...baseProps,
        status: 'PENDING',
        reviewedAt: new Date('2026-12-13T09:00:00Z'),
      }),
    ).toThrow(InvalidTransitionError);
  });

  it('rejects mismatch between report type and payload type', () => {
    expect(() =>
      Report.create({ ...baseProps, type: 'PRICE', status: 'PENDING' }),
    ).toThrow(ValidationError);
  });

  it('approves a pending report and stamps the review time', () => {
    const reviewedAt = new Date('2026-12-13T09:00:00Z');
    const approved = Report.create({ ...baseProps, status: 'PENDING' }).approve(reviewedAt, 'تم');
    expect(approved.status).toBe('APPROVED');
    expect(approved.reviewedAt).toEqual(reviewedAt);
  });

  it('freezes the decision — a reviewed report cannot be reviewed again', () => {
    const approved = Report.create({ ...baseProps, status: 'PENDING' }).approve(
      new Date('2026-12-13T09:00:00Z'),
    );
    expect(() => approved.reject(new Date(), 'محاولة ثانية')).toThrow(InvalidTransitionError);
  });

  it('requires a reason note when rejecting', () => {
    const report = Report.create({ ...baseProps, status: 'PENDING' });
    expect(() =>
      Report.create({
        ...baseProps,
        status: 'REJECTED',
        reviewedAt: new Date(),
      }),
    ).toThrow(InvalidTransitionError);
    const rejected = report.reject(new Date('2026-12-13T09:00:00Z'), 'السعر غير دقيق');
    expect(rejected.status).toBe('REJECTED');
    expect(rejected.reviewNote).toBe('السعر غير دقيق');
  });
});
