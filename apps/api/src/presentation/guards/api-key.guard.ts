import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { ApiClient } from '../../domain/entities/api-client';
import { AuthenticateApiKeyUseCase } from '../../application/api-keys/authenticate-api-key.use-case';

declare module 'fastify' {
  interface FastifyRequest {
    client?: ApiClient;
  }
}

/**
 * حارس نقطة الاستلام المباشر — يوثق مفتاح X-API-Key
 * ويعلق عميل الـ API الموثق على الطلب لاستخدام حالة الاستخدام.
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly authenticate: AuthenticateApiKeyUseCase) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const rawHeader = request.headers['x-api-key'];
    const key = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
    const client = await this.authenticate.execute(key ?? '');
    request.client = client;
    return true;
  }
}
