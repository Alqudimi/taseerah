import { createHash } from 'node:crypto';
import type { KeyHasher } from '../../application/ports';

/**
 * تجزئة مفاتيح API بـ SHA-256 — كافية لأن المفاتيح مُولدة عشوائيًا عالية الإنتروبيا،
 * وليست كلمات مرور بشرية (التي تحتاج دوال مستهلكة للوقت مثل Argon2).
 */
export class Sha256KeyHasher implements KeyHasher {
  hash(plaintext: string): string {
    return createHash('sha256').update(plaintext, 'utf8').digest('hex');
  }
}
