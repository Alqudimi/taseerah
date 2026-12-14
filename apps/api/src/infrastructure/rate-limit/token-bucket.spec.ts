import { describe, expect, it } from 'vitest';
import { TokenBucket } from './token-bucket';

describe('TokenBucket', () => {
  it('allows consumption until capacity is exhausted', () => {
    const now = 1_000_000;
    const bucket = new TokenBucket(2, 3, () => now);

    expect(bucket.tryConsume().allowed).toBe(true);
    expect(bucket.tryConsume().allowed).toBe(true);
    const third = bucket.tryConsume();
    expect(third.allowed).toBe(false);
    expect(third.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('refills tokens as time passes', () => {
    let now = 1_000_000;
    const bucket = new TokenBucket(1, 60, () => now);

    expect(bucket.tryConsume().allowed).toBe(true);
    expect(bucket.tryConsume().allowed).toBe(false);

    now += 61_000; // دقيقة كاملة → رمز واحد مستعاد
    expect(bucket.tryConsume().allowed).toBe(true);
  });

  it('never exceeds capacity when a long time passes', () => {
    let now = 0;
    const bucket = new TokenBucket(3, 1000, () => now);

    now += 10 * 60_000;
    expect(bucket.tryConsume().allowed).toBe(true);
    expect(bucket.tryConsume().allowed).toBe(true);
    expect(bucket.tryConsume().allowed).toBe(true);
    expect(bucket.tryConsume().allowed).toBe(false);
  });

  it('suggests a sensible retry window while refilling', () => {
    let now = 0;
    const bucket = new TokenBucket(1, 30, () => now); // رمز كل ثانيتين

    bucket.tryConsume();
    now += 1_000;
    const result = bucket.tryConsume();
    expect(result.allowed).toBe(false);
    expect(result.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(result.retryAfterSeconds).toBeLessThanOrEqual(2);
  });
});
