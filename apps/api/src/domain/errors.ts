/**
 * أخطاء النطاق — كل خطأ يحمل رمزًا وحالة HTTP مناسبة،
 * وفلتر الاستثناءات في طبقة العرض هو وحده المسؤول عن تحويلها إلى استجابة HTTP.
 */
export abstract class DomainError extends Error {
  protected constructor(
    readonly code: string,
    message: string,
    readonly statusCode: number,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

/** بيانات غير صالحة (400). */
export class ValidationError extends DomainError {
  constructor(message: string, override readonly details?: unknown) {
    super('VALIDATION_ERROR', message, 400, details);
  }
}

/** الكيان المطلوب غير موجود (404). */
export class RecordNotFoundError extends DomainError {
  constructor(entityName: string) {
    super('NOT_FOUND', `${entityName} غير موجود`, 404);
  }
}

/** تعارض حالة — مثلًا مراجعة تقرير تمت مراجعته مسبقًا (409). */
export class InvalidTransitionError extends DomainError {
  constructor(message: string) {
    super('INVALID_TRANSITION', message, 409);
  }
}

/** عملية ممكنة منطقيًا لكن بياناتها غير متوفرة (422). */
export class UnprocessableError extends DomainError {
  constructor(message: string, override readonly details?: unknown) {
    super('UNPROCESSABLE', message, 422, details);
  }
}

/** فشل توثيق الهوية (401). */
export class AuthenticationError extends DomainError {
  constructor(message: string) {
    super('AUTHENTICATION_ERROR', message, 401);
  }
}

/** تجاوز حد الطلبات المسموح (429). */
export class RateLimitError extends DomainError {
  constructor(readonly retryAfterSeconds: number) {
    super('RATE_LIMITED', `طلبات كثيرة جدًا، أعد المحاولة بعد ${retryAfterSeconds} ثانية`, 429, {
      retryAfterSeconds,
    });
  }
}

/** خطأ في إعداد التشغيل — يستدعي تدخل المشغّل (500). */
export class ConfigurationError extends DomainError {
  constructor(message: string, override readonly details?: unknown) {
    super('CONFIGURATION_ERROR', message, 500, details);
  }
}
