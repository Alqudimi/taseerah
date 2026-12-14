import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { FastifyRequest } from 'fastify';
import { APP_CONFIG } from '../../application/tokens';
import { AuthenticationError } from '../../domain/errors';
import type { AppConfig } from '../../config/config.provider';

/**
 * حارس مسارات الإدارة — يقارن رمز Bearer برمز الإعداد بمقارنة
 * ثابتة الزمن على تجزئة SHA-256 لتفادي هجمات قياس التوقيت.
 */
@Injectable()
export class AdminGuard implements CanActivate {
  private readonly hashedExpectedToken: Buffer;

  constructor(@Inject(APP_CONFIG) config: AppConfig) {
    this.hashedExpectedToken = createHash('sha256').update(config.ADMIN_TOKEN, 'utf8').digest();
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const header = request.headers.authorization ?? '';
    const provided = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : '';

    if (provided.length === 0) {
      throw new AuthenticationError('رأس Authorization مفقود أو بصيغة خاطئة');
    }
    const hashedProvided = createHash('sha256').update(provided, 'utf8').digest();
    if (
      hashedProvided.length !== this.hashedExpectedToken.length ||
      !timingSafeEqual(hashedProvided, this.hashedExpectedToken)
    ) {
      throw new AuthenticationError('رمز الإدارة غير صالح');
    }
    return true;
  }
}
