import { useCallback, useEffect, useRef, useState } from 'react';
import { readCache, writeCache } from './cache';

/** حالة المورد: بيانات فورية من الذاكرة عند فقد الاتصال، وتحديث صامت عند توفره. */
export interface ResourceState<T> {
  readonly data: T | null;
  readonly isLoading: boolean;
  readonly error: string | null;
  /** true تعني أن المعروض نسخة محفوظة (ربما دون اتصال). */
  readonly isStale: boolean;
}

export interface ApiResource<T> {
  readonly state: ResourceState<T>;
  readonly refresh: () => void;
}

/**
 * خطاف جلب الموارد بنمط Stale-While-Revalidate:
 * يعرض النسخة المحفوظة فورًا إن وجدت ثم يجلب الأحدث في الخلفية.
 */
export function useApiResource<T>(cacheKey: string, fetcher: () => Promise<T>): ApiResource<T> {
  const [state, setState] = useState<ResourceState<T>>({
    data: null,
    isLoading: true,
    error: null,
    isStale: false,
  });

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const load = useCallback(async () => {
    const cached = readCache<T>(cacheKey);
    if (cached !== null) {
      setState({ data: cached, isLoading: false, error: null, isStale: true });
    }
    try {
      const fresh = await fetcherRef.current();
      writeCache(cacheKey, fresh);
      setState({ data: fresh, isLoading: false, error: null, isStale: false });
    } catch (error) {
      if (cached === null) {
        setState({ data: null, isLoading: false, error: messageOf(error), isStale: false });
      }
    }
  }, [cacheKey]);

  useEffect(() => {
    void load();
  }, [load]);

  return { state, refresh: () => void load() };
}

function messageOf(error: unknown): string {
  return error instanceof Error && error.message.length > 0 ? error.message : 'حدث خطأ غير متوقع';
}
