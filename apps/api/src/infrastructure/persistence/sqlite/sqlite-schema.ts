import type { SqliteConnection } from './sqlite-connection';

/** مخطط قاعدة البيانات — idempotent بحيث يُنشئ الجداول مرة واحدة فقط. */
const DDL = `
CREATE TABLE IF NOT EXISTS rate_records (
  id TEXT PRIMARY KEY,
  market TEXT NOT NULL,
  base TEXT NOT NULL,
  quote TEXT NOT NULL,
  buy REAL NOT NULL,
  sell REAL NOT NULL,
  source TEXT NOT NULL,
  recorded_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rate_pair_time
  ON rate_records (market, base, quote, recorded_at DESC);

CREATE TABLE IF NOT EXISTS price_records (
  id TEXT PRIMARY KEY,
  commodity TEXT NOT NULL,
  city TEXT NOT NULL,
  amount REAL NOT NULL,
  source TEXT NOT NULL,
  recorded_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_price_pair_time
  ON price_records (commodity, city, recorded_at DESC);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  payload TEXT NOT NULL,
  status TEXT NOT NULL,
  submitter_json TEXT,
  submitted_at TEXT NOT NULL,
  reviewed_at TEXT,
  review_note TEXT
);
CREATE INDEX IF NOT EXISTS idx_reports_status
  ON reports (status, submitted_at DESC);

CREATE TABLE IF NOT EXISTS api_clients (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  last_used_at TEXT
);
`;

export function ensureSchema(connection: SqliteConnection): void {
  connection.exec(DDL);
}
