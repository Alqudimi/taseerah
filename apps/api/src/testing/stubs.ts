import type { Clock, IdGenerator } from '../application/ports';

/** كعبات اختبار — ساعة ثابتة ومولد معرفات تسلسلي قابل للتوقع. */

export function fixedClock(iso: string): Clock {
  return {
    now: () => new Date(iso),
  };
}

export function sequenceIdGenerator(prefix = 'id'): {
  generator: IdGenerator;
  issued: string[];
} {
  const issued: string[] = [];
  const generator: IdGenerator = {
    next: () => {
      const id = `${prefix}-${issued.length + 1}`;
      issued.push(id);
      return id;
    },
  };
  return { generator, issued };
}
