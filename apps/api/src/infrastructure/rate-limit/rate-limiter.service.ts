import { Inject, Injectable } from '@nestjs/common';
import { APP_CONFIG } from '../../application/tokens';
import type { AppConfig } from '../../config/config.provider';
import { TokenBucket, type ConsumeResult } from './token-bucket';

/**
 * حماية بسيطة من ذاكرة الدلاء: عند بلوغ الحد نبدأ من جديد.
 * كافٍ لحماية عملية خفيفة على خادم واحد، وموثقة كقرار معروف.
 */
const MAX_TRACKED_KEYS = 10_000;

/** سجل دلوه لكل مفتاح (IP عادة) — يحمي نقاط الاستقبال العامة من الإغراق. */
@Injectable()
export class RateLimiterService {
  private readonly buckets = new Map<string, TokenBucket>();

  constructor(
    @Inject(APP_CONFIG)
    private readonly config: AppConfig,
  ) {}

  consume(key: string): ConsumeResult {
    let bucket = this.buckets.get(key);
    if (!bucket) {
      if (this.buckets.size >= MAX_TRACKED_KEYS) {
        this.buckets.clear();
      }
      bucket = new TokenBucket(
        this.config.RATE_LIMIT_CAPACITY,
        this.config.RATE_LIMIT_REFILL_PER_MINUTE,
      );
      this.buckets.set(key, bucket);
    }
    return bucket.tryConsume();
  }
}
