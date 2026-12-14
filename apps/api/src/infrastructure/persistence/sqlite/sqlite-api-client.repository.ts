import { ApiClient } from '../../../domain/entities/api-client';
import type { ApiClientRepository } from '../../../domain/repositories/api-client-repository';
import type { SqliteConnection } from './sqlite-connection';

interface ApiClientRow {
  id: string;
  label: string;
  key_hash: string;
  created_at: string;
  last_used_at: string | null;
}

export class SqliteApiClientRepository implements ApiClientRepository {
  private readonly insert;
  private readonly selectById;
  private readonly selectByHash;
  private readonly countAll;

  constructor(connection: SqliteConnection) {
    this.insert = connection.prepare(
      `INSERT OR REPLACE INTO api_clients (id, label, key_hash, created_at, last_used_at)
       VALUES (@id, @label, @key_hash, @created_at, @last_used_at)`,
    );
    this.selectById = connection.prepare('SELECT * FROM api_clients WHERE id = ?');
    this.selectByHash = connection.prepare('SELECT * FROM api_clients WHERE key_hash = ?');
    this.countAll = connection.prepare('SELECT COUNT(*) AS total FROM api_clients');
  }

  async findById(id: string): Promise<ApiClient | null> {
    const row = this.selectById.get(id) as ApiClientRow | undefined;
    return row ? toApiClient(row) : null;
  }

  async findByKeyHash(keyHash: string): Promise<ApiClient | null> {
    const row = this.selectByHash.get(keyHash) as ApiClientRow | undefined;
    return row ? toApiClient(row) : null;
  }

  async save(client: ApiClient): Promise<void> {
    this.insert.run({
      id: client.id,
      label: client.label,
      key_hash: client.keyHash,
      created_at: client.createdAt.toISOString(),
      last_used_at: client.lastUsedAt ? client.lastUsedAt.toISOString() : null,
    });
  }

  async count(): Promise<number> {
    const row = this.countAll.get() as { total: number };
    return row.total;
  }
}

function toApiClient(row: ApiClientRow): ApiClient {
  return ApiClient.create({
    id: row.id,
    label: row.label,
    keyHash: row.key_hash,
    createdAt: new Date(row.created_at),
    lastUsedAt: row.last_used_at ? new Date(row.last_used_at) : undefined,
  });
}
