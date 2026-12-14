import { AuthenticationError } from '../../domain/errors';
import type { ApiClient } from '../../domain/entities/api-client';
import type { ApiClientRepository } from '../../domain/repositories/api-client-repository';
import type { Clock, KeyHasher } from '../ports';

/** توثيق مفتاح API — تُستدعى من حارس المسار (Guard) ثم يُمرر العميل الموثق لحالة الاستخدام. */
export class AuthenticateApiKeyUseCase {
  constructor(private readonly deps: { clients: ApiClientRepository; clock: Clock; hasher: KeyHasher }) {}

  async execute(plaintext: string): Promise<ApiClient> {
    if (!plaintext) {
      throw new AuthenticationError('رأس X-API-Key مفقود');
    }
    const client = await this.deps.clients.findByKeyHash(this.deps.hasher.hash(plaintext));
    if (!client) {
      throw new AuthenticationError('مفتاح API غير صالح');
    }
    const touched = client.touch(this.deps.clock.now());
    await this.deps.clients.save(touched);
    return touched;
  }
}
