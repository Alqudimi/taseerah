import { describe, expect, it } from 'vitest';
import { RecordNotFoundError, ValidationError } from '../../domain/errors';
import type { IdGenerator } from '../ports';
import { InMemoryApiClientRepository } from '../../infrastructure/persistence/memory/memory-api-client.repository';
import { Sha256KeyHasher } from '../../infrastructure/security/sha256-key-hasher';
import { fixedClock } from '../../testing/stubs';
import { AuthenticateApiKeyUseCase } from './authenticate-api-key.use-case';
import { IssueApiKeyUseCase } from './issue-api-key.use-case';

interface ApiKeySut {
  issue: IssueApiKeyUseCase;
  authenticate: AuthenticateApiKeyUseCase;
  clients: InMemoryApiClientRepository;
}

function buildUseCases(): ApiKeySut {
  const clients = new InMemoryApiClientRepository();
  const hasher = new Sha256KeyHasher();
  const clock = fixedClock('2026-12-13T12:00:00Z');
  let counter = 0;
  const ids: IdGenerator = { next: () => `id-${(counter += 1)}` };

  const issue = new IssueApiKeyUseCase({ clients, clock, ids, hasher });
  const authenticate = new AuthenticateApiKeyUseCase({ clients, clock, hasher });
  return { issue, authenticate, clients };
}

describe('API keys lifecycle', () => {
  it('issues a key that authenticates successfully', async () => {
    const { issue, authenticate } = buildUseCases();
    const issued = await issue.execute({ label: 'صراف صنعاء' });

    expect(issued.key).toMatch(/^tsr_/);
    const client = await authenticate.execute(issued.key);
    expect(client.label).toBe('صراف صنعاء');
    expect(client.lastUsedAt).toEqual(new Date('2026-12-13T12:00:00Z'));
  });

  it('stores only the hash — the plaintext key never persists', async () => {
    const { issue, clients } = buildUseCases();
    const issued = await issue.execute({ label: 'شريك عدن' });
    const found = await clients.findByKeyHash(
      new Sha256KeyHasher().hash(issued.key),
    );
    expect(found?.keyHash).not.toContain(issued.key);
    expect(found?.keyHash).toHaveLength(64);
  });

  it('rejects an invalid or empty key', async () => {
    const { authenticate } = buildUseCases();
    await expect(authenticate.execute('tsr_not-a-real-key')).rejects.toThrow(
      'مفتاح API غير صالح',
    );
    await expect(authenticate.execute('')).rejects.toThrow('رأس X-API-Key مفقود');
  });

  it('rejects short labels when issuing', async () => {
    const { issue } = buildUseCases();
    await expect(issue.execute({ label: 'a' })).rejects.toThrow(ValidationError);
  });
});

describe('RecordNotFoundError', () => {
  it('carries the entity name in Arabic', () => {
    const error = new RecordNotFoundError('التقرير');
    expect(error.statusCode).toBe(404);
    expect(error.message).toContain('التقرير');
  });
});
