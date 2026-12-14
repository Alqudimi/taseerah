import type { ApiClient } from '../../../domain/entities/api-client';
import type { ApiClientRepository } from '../../../domain/repositories/api-client-repository';

/** مستودع ذاكرتي لعملاء الـ API — للاختبارات ووضع الذاكرة. */
export class InMemoryApiClientRepository implements ApiClientRepository {
  private readonly clients = new Map<string, ApiClient>();

  async findById(id: string): Promise<ApiClient | null> {
    for (const client of this.clients.values()) {
      if (client.id === id) {
        return client;
      }
    }
    return null;
  }

  async findByKeyHash(keyHash: string): Promise<ApiClient | null> {
    for (const client of this.clients.values()) {
      if (client.keyHash === keyHash) {
        return client;
      }
    }
    return null;
  }

  async save(client: ApiClient): Promise<void> {
    this.clients.set(client.id, client);
  }

  async count(): Promise<number> {
    return this.clients.size;
  }
}
