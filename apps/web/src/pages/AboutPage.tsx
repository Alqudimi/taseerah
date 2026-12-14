/** صفحة التعريف — الرسالة، طريقة عمل البيانات، والمصدر المفتوح. */
const REPOSITORY_URL = 'https://github.com/Alqudimi/taseerah';
const DEVELOPER_EMAIL = 'abodx1234freey@gmail.com';

const TECH_STACK = [
  'TypeScript',
  'NestJS',
  'Fastify',
  'Clean Architecture',
  'SQLite',
  'React',
  'Vite',
  'PWA',
  'Vitest',
  'Zod',
  'Tailwind CSS',
];

export function AboutPage(): JSX.Element {
  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-xl font-bold">عن تسعيرة</h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          «تسعيرة» منصة يمنية مفتوحة المصدر تهدف إلى مصدر واحد موثوق ومجاني لأسعار الصرف في صنعاء
          وعدن، وأسعار الذهب والوقود في المدن اليمنية — لأن هذه الأرقام تلمس حياة كل أسرة يوميًا،
          ومن حق الجميع الوصول إليها بسهولة، حتى مع إنترنت ضعيف أو متقطع.
        </p>
      </section>

      <section className="card">
        <h2 className="text-sm font-semibold text-slate-200">كيف تصل البيانات إلينا؟</h2>
        <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm leading-6 text-slate-300">
          <li>
            تقارير المجتمع: يرسل أي شخص سعرًا من السوق عبر صفحة «شارك»، ويخضع كل تقرير لمراجعة
            قبل النشر.
          </li>
          <li>
            الشركاء الموثوقون: صيارفة ومحلات ذات مفاتيح API تُدخل الأسعار مباشرة، مع مسار تدقيق
            كامل لكل عملية.
          </li>
          <li>الشفافية: كل سعر معروض يحمل مصدره ووقت تسجيله.</li>
        </ul>
      </section>

      <section className="card">
        <h2 className="text-sm font-semibold text-slate-200">مشروع مفتوح المصدر</h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          المشروع كله متاح على GitHub: الكود، المعمارية، والاختبارات — لبناء قدرات المطورين
          اليمنيين وتمكين أي فريق من تخصيص المنصة لمنطقته. نسعد بالنجوم والمساهمات والملاحظات.
        </p>
        <a
          href={REPOSITORY_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block rounded-lg bg-gold-500 px-4 py-2 text-sm font-bold text-night-900 hover:bg-gold-400"
        >
          المستودع على GitHub
        </a>
      </section>

      <section className="card">
        <h2 className="text-sm font-semibold text-slate-200">التقنيات</h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {TECH_STACK.map((item) => (
            <span key={item} className="chip">
              {item}
            </span>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-slate-200">المطور والاتصال</h2>
        <p className="mt-2 text-sm text-slate-300">
          عبدالعزيز محمد القديمي — مطور من اليمن.
          <br />
          البريد: <span dir="ltr">{DEVELOPER_EMAIL}</span>
          <br />
          الترخيص: MIT — استخدام وتعديل وإعادة نشر حرة مع الاحتفاظ بإشعار الترخيص.
        </p>
      </section>
    </div>
  );
}
