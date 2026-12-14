<div dir="rtl" align="center">

# تسعيرة

**أسعار الصرف والذهب والوقود في اليمن — يوميًا، موثوقة، وتعمل دون اتصال**

[![CI](https://github.com/Alqudimi/taseerah/actions/workflows/ci.yml/badge.svg)](https://github.com/Alqudimi/taseerah/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-gold.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node.js-%E2%89%A522-3c873a)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](tsconfig.base.json)

منصة يمنية مفتوحة المصدر لمتابعة أسعار صرف صنعاء وعدن، والذهب، والوقود —
مع حاسبة تحويل فورية، ونظام تقارير مجتمعية تُراجع قبل النشر، وAPI عام للمطورين.

</div>

---

## لماذا «تسعيرة»؟

أسعار الصرف والذهب والوقود في اليمن تتغير يوميًا وتمس حياة كل أسرة: أسرة تستلم حوالة من
المغتربين، صراف في السوق، تاجر يسعّر بضاعته، وعريس يشتري ذهبًا. اليوم هذه الأرقام مبعثرة
بين مجموعات واتساب وقنوات تليجرام وصفحات فيسبوك، دون مصدر واحد موحد أو واجهة برمجية عامة.

«تسعيرة» تجمعها في منصة واحدة: عربية أولًا، خفيفة، تعمل دون اتصال (PWA)، ويمكن لأي مطور
بناء خدمات فوقها عبر الـ API المفتوح — وبكود مفتوح يمكن لأي مجتمع يمني تشغيله وتطويره.

## المميزات

- **أسعار الصرف**: أحدث أسعار العملات مقابل الريال اليمني في سوقي صنعاء وعدن، مع سجل تاريخي واتجاه.
- **الذهب والوقود**: عيارات الذهب، جنيه الذهب، البنزين، الديزل، المازوت، وأسطوانة الغاز المنزلي حسب المدينة.
- **حاسبة تحويل فورية** تعمل على الجهاز من آخر الأسعار المخزنة — حتى دون اتصال.
- **تقارير مجتمعية**: أي شخص يشارك سعرًا من السوق، وكل تقرير يمر بمراجعة قبل النشر.
- **شركاء موثوقون**: صيارفة ومحلات بمفاتيح API تُدخل الأسعار مباشرة مع مسار تدقيق كامل.
- **PWA كاملة**: تثبيت كتطبيق على الهاتف وتخزين مؤقت ذكي (Stale-While-Revalidate).
- **API عام**: نقاط REST موثقة بعقود Zod مشتركة بين الخادم والواجهة.

## التشغيل السريع

المتطلبات: Node.js 22 أو أحدث.

```bash
# 1) استنساخ المستودع وتثبيت الاعتماديات (بنية monorepo بمجالات عمل npm)
git clone https://github.com/Alqudimi/taseerah.git
cd taseerah
npm install

# 2) إعداد متغيرات البيئة
cp apps/api/.env.example apps/api/.env
# مهم: عدّل ADMIN_TOKEN إلى قيمة عشوائية طويلة

# 3) تشغيل الخادم (يزرع بيانات تجريبية موسومة DEMO تلقائيًا عند أول إقلاع)
npm run dev:api     # http://localhost:3001/v1

# 4) تشغيل الواجهة (في نافذة ثانية)
npm run dev:web     # http://localhost:5173
```

البيانات التجريبية حتمية وموسومة بمصدر `DEMO` وتظهر في الواجهة بعلامة «بيانات تجريبية»
بوضوح — أسعار حقيقية تُبنى من تقارير المجتمع والشركاء.

### تشغيل الإنتاج عبر Docker

```bash
cp .env.example .env   # وحدّد ADMIN_TOKEN
npm run docker:up      # الواجهة على http://localhost:3000
```

## واجهة API

| الطريقة | المسار | الوصف |
| --- | --- | --- |
| GET | `/v1/rates/latest?market=` | أحدث أسعار كل أزواج العملات |
| GET | `/v1/rates/history?market&base&quote&days` | سجل زوج عملات حتى 365 يومًا |
| GET | `/v1/prices/latest?city&category` | أحدث أسعار الذهب والوقود |
| GET | `/v1/convert?amount&from&to&market` | تحويل فوري بالسعر الوسطي |
| POST | `/v1/reports` | تقرير مجتمعي جديد (يُراجع قبل النشر) |
| POST | `/v1/reports/ingest` | استلام مباشر من شريك (رأس `X-API-Key`) |
| GET | `/v1/admin/reports` | لوحة المراجعة (رأس `Authorization: Bearer`) |
| POST | `/v1/admin/reports/:id/approve` · `.../reject` | اعتماد أو رفض تقرير |
| POST | `/v1/admin/api-keys` | إصدار مفتاح شريك موثوق |
| GET | `/v1/meta` | دليل الثوابت: الأسواق، المدن، السلع، العملات |
| GET | `/health` | فحص حيوية الخدمة |

أمثلة نداء جاهزة في ملف [docs/api.http](docs/api.http).

## هيكل المشروع

```text
taseerah/
├── apps/
│   ├── api/                 # خدمة REST — NestJS + Fastify
│   │   └── src/
│   │       ├── domain/          # النطاق: كيانات وكائنات قيمة وعقود مستودعات (بلا أطر)
│   │       ├── application/     # حالات الاستخدام والمنافذ (بلا أطر)
│   │       ├── infrastructure/  # SQLite، الذاكرة، حدود المعدل، التوقيت، التشفير
│   │       ├── presentation/    # المتحكمات، الحارسان، وفلتر الاستثناءات
│   │       └── bootstrap/       # زرع البيانات التجريبية
│   └── web/                 # واجهة PWA — React + Vite + Tailwind
│       └── src/
│           ├── lib/            # عميل API، التخزين المحلي، الخطافات، التحويل
│           ├── components/      # البطاقات، المخططات (SVG خالص)، الحاسبة
│           └── pages/          # الرئيسية، الصرف، السلع، الحاسبة، شارك، عن
├── packages/
│   └── shared/              # عقود Zod وثوابت وتنسيقات — مصدر الحقيقة الوحيد
└── .github/workflows/ci.yml # الفحص والاختبار والبناء تلقائيًا
```

## المعمارية

معمارية نظيفة (Clean Architecture) بأربع طبقات وقاعدة اعتماد صارمة: **النطاق لا يعرف
شيئًا عن أطر العمل أو قواعد البيانات**، وحالات الاستخدام تعتمد على منافذ (Ports) توفرها
محولات (Adapters) قابلة للتبديل — SQLite في الإنتاج، الذاكرة في الاختبارات، وPostgreSQL
غدًا دون تغيير سطر واحد في منطق الأعمال. التفاصيل الكاملة وقرارات التصميم في
[ARCHITECTURE.md](ARCHITECTURE.md).

```mermaid
flowchart TD
    W[واجهة الويب PWA] --> API[REST API]
    API --> U[حالات الاستخدام]
    U --> D[نطاق الأعمال]
    R[تقارير المجتمع والشركاء] --> API
    U -. منافذ .-> I[البنية التحتية: SQLite / ذاكرة]
```

## الاختبارات والجودة

```bash
npm test        # اختبارات الوحدة (Vitest) للنطاق وحالات الاستخدام وحدود المعدل
npm run typecheck # فحص صارم للأنواع عبر كل الحزم
npm run lint    # ESLint بقواعد محدقة للأنواع
npm run build   # بناء الحزم الثلاث
```

## خارطة الطريق

- [ ] بوت تليجرام لاستلام الأسعار وإرسال التنبيهات
- [ ] إشعارات تغير الأسعار (Web Push)
- [ ] محول PostgreSQL للنشر واسع النطاق
- [ ] تكاملات خارجية موثوقة لأسعار الصرف المرجعية
- [ ] واجهة إنجليزية
- [ ] تطبيق جوال عبر React Native

## المساهمة

مرحبًا بكل مساهمة — بالكود أو بمراجعة الأسعار أو بنقل التجربة لمدن أخرى. ابدأ من
[CONTRIBUTING.md](CONTRIBUTING.md) وافتح قضية (Issue) لمناقشة أي فكرة قبل الإرسال.

## الترخيص

مشروع مفتوح المصدر تحت رخصة [MIT](LICENSE).

## المطور

**عبدالعزيز محمد القديمي** — صنعاء، اليمن
- GitHub: [Alqudimi](https://github.com/Alqudimi)
- البريد: abodx1234freey@gmail.com

---

<div dir="ltr" align="center">

## Taseerah (English)

**Open-source daily exchange, gold & fuel prices platform for Yemen.**

Community-reviewed currency rates for the Sana'a and Aden parallel markets,
gold and fuel prices per city, an offline-first PWA that keeps working on weak
connections, a public REST API with shared Zod contracts, and a clean
architecture codebase (Domain / Application / Infrastructure / Presentation)
built to stay maintainable as it grows. MIT licensed.

</div>
