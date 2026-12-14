import type { ApiKeyResponse } from '@taseerah/shared';
import { ApiClient } from '../../domain/entities/api-client';
import { ValidationError } from '../../domain/errors';
import type { ApiClientRepository } from '../../domain/repositories/api-client-repository';
import type { Clock, IdGenerator, KeyHasher } from '../ports';

export interface IssueApiKeyRequest {
  readonly label: string;
}

/**
 * إصدار مفتاح API لشريك موثوق.
 * المفتاح الصريح يُعرض مرة واحدة فقط عند الإنشاء، ويُخزن مجزأً SHA-256.
 */
export class IssueApiKeyUseCase {
  constructor(private readonly deps: { clients: ApiClientRepository; clock: Clock; ids: IdGenerator; hasher: KeyHasher }) {}

  async execute(request: IssueApiKeyRequest): Promise<ApiKeyResponse> {
    const label = request.label.trim();
    if (label.length < 2) {
      throw new ValidationError('اسم مفتاح API يجب أن يكون حرفين على الأقل');
    }
    const plaintext = `tsr_${this.deps.ids.next().replaceAll('-', '')}`;
    const client = ApiClient.create({
      id: this.deps.ids.next(),
      label,
      keyHash: this.deps.hasher.hash(plaintext),
      createdAt: this.deps.clock.now(),
    });
    await this.deps.clients.save(client);
    return {
      key: plaintext,
      label: client.label,
      createdAt: client.createdAt.toISOString(),
    };
  }
}
