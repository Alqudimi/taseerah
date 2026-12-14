import { randomUUID } from 'node:crypto';
import type { IdGenerator } from '../../application/ports';

/** مولد معرفات UUID v4 — معتمد على مكتبة crypto الخاصة بالنظام. */
export class CryptoIdGenerator implements IdGenerator {
  next(): string {
    return randomUUID();
  }
}
