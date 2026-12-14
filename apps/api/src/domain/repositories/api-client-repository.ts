import type { ApiClient } from '../entities/api-client';

/** عقد مستودع عملاء الـ API (الشركاء الموثوقين). */
export interface ApiClientRepository {
  findById(id: string): Promise<ApiClient | null>;
  findByKeyHash(keyHash: string): Promise<ApiClient | null>;
  save(client: ApiClient): Promise<void>;
  count(): Promise<number>;
}
