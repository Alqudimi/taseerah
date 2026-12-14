/**
 * منافذ التطبيق (Ports) — عقود تعتمد عليها حالات الاستخدام،
 * وتوفرها البنية التحتية عبر تطبيقات ملموسة (Adapters).
 * هذه هي نقطة الانعكاس التي تجعل منطق الأعمال قابلاً للاختبار بلا قاعدة بيانات.
 */
import type { CurrencyCode } from '@taseerah/shared';

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  next(): string;
}

/** تجزئة مفاتيح API — نستخدم SHA-256 لأن المفتاح مُولد عشوائيًا ولي كلمة مرور بشرية. */
export interface KeyHasher {
  hash(plaintext: string): string;
}

/** زوج عملات المستخدمة في التبديل (تحويل بين عملتين عبر عملة وسيطة). */
export interface ConversionBridge {
  readonly currency: CurrencyCode;
}
