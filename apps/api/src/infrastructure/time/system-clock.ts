import type { Clock } from '../../application/ports';

/** الساعة الحقيقية — تُستبدل بساعة مزيفة في الاختبارات. */
export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}
