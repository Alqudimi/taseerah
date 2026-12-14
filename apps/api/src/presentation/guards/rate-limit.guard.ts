import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { RateLimitError } from '../../domain/errors';
import { RateLimiterService } from '../../infrastructure/rate-limit/rate-limiter.service';

/**
 * حارس حدود المعدل — يقيّد التقارير العامة لكل عنوان IP
 * لحماية جودة البيانات من الإغراق والسبام.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly limiter: RateLimiterService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const result = this.limiter.consume(`reports:${request.ip ?? 'unknown'}`);
    if (!result.allowed) {
      throw new RateLimitError(result.retryAfterSeconds);
    }
    return true;
  }
}
