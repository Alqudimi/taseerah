import type { ReactNode } from 'react';

/** عروض الحالة الموحدة: تحميل، خطأ مع إعادة محاولة، وإطار مقطع رئيسي. */
export function LoadingView({ label = 'جارٍ التحميل...' }: { label?: string }): JSX.Element {
  return (
    <div aria-busy="true" aria-label={label} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="card animate-pulse">
          <div className="h-3 w-20 rounded bg-white/10" />
          <div className="mt-3 h-7 w-28 rounded bg-white/10" />
          <div className="mt-2 h-3 w-24 rounded bg-white/10" />
        </div>
      ))}
    </div>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }): JSX.Element {
  return (
    <div className="card mt-6 text-center">
      <p className="font-semibold text-red-300">تعذر تحميل البيانات</p>
      <p className="mt-1 text-sm text-slate-400">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 rounded-lg bg-gold-500 px-4 py-2 text-sm font-semibold text-night-900 hover:bg-gold-400"
      >
        إعادة المحاولة
      </button>
    </div>
  );
}

export function SectionTitle({ title, children }: { title: string; children?: ReactNode }): JSX.Element {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h2 className="text-sm font-semibold text-slate-300">{title}</h2>
      {children}
    </div>
  );
}
