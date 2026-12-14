import { ConverterWidget } from '../components/ConverterWidget';
import { ErrorView, LoadingView } from '../components/StateViews';
import { taseerahApi } from '../lib/api';
import { useApiResource } from '../lib/hooks';

/** صفحة الحاسبة — نفس منطق العرض في الرئيسية مع شرح إضافي. */
export function ConverterPage(): JSX.Element {
  const { state, refresh } = useApiResource('rates:all', () => taseerahApi.latestRates());

  if (state.data === null && state.error) {
    return <ErrorView message={state.error} onRetry={refresh} />;
  }

  return (
    <div className="space-y-5">
      <section>
        <h1 className="text-xl font-bold">حاسبة التحويل</h1>
        <p className="mt-1 text-sm text-slate-400">
          حوّل بين العملات بالسعر الوسطي لأحدث أسعار السوق — الحساب يجري على جهازك من آخر بيانات
          محفوظة، لذا يستمر بالعمل حتى مع ضعف الاتصال.
        </p>
      </section>

      {state.isLoading ? (
        <LoadingView />
      ) : (
        <>
          <ConverterWidget rates={state.data?.rates ?? []} />
          <p className="text-[11px] leading-5 text-slate-500">
            الأسعار المعروضة استرشادية من السوق الموازية وتتغير باستمرار؛ تبقى أسعار الصرافين
            الفعلية هي المرجع عند إتمام أي معاملة. تعتمد الحاسبة السعر الوسطي بين الشراء والبيع
            في السوق المختارة، وتحاول التحويل المباشر ثم عبر جسور الريال اليمني والدولار والريال
            السعودي.
          </p>
        </>
      )}
    </div>
  );
}
