/**
 * ثوابت المنصة — المصدر الوحيد للحقيقة بين الواجهة الخلفية والواجهة الأمامية.
 * أي إضافة هنا تظهر تلقائيًا في الـ API والتطبيق عبر نقطة /v1/meta.
 */

export const API_PREFIX = 'v1' as const;
export const API_VERSION = '0.1.0' as const;

/** حد أعلى وقائي لأي سعر مُدخل (بالكوادريليون) لمنع الأخطاء والانفلات. */
export const MAX_QUOTED_AMOUNT = 1_000_000_000_000;

export const MARKET_CODES = ['SANAA', 'ADEN'] as const;
export type Market = (typeof MARKET_CODES)[number];
export const MARKET_NAMES_AR: Readonly<Record<Market, string>> = {
  SANAA: 'صنعاء',
  ADEN: 'عدن',
};

export const CURRENCY_CODES = [
  'YER',
  'USD',
  'SAR',
  'AED',
  'OMR',
  'KWD',
  'QAR',
  'BHD',
  'JOD',
  'EGP',
  'TRY',
  'EUR',
  'GBP',
  'CNY',
  'INR',
] as const;
export type CurrencyCode = (typeof CURRENCY_CODES)[number];
export const CURRENCY_NAMES_AR: Readonly<Record<CurrencyCode, string>> = {
  YER: 'ريال يمني',
  USD: 'دولار أمريكي',
  SAR: 'ريال سعودي',
  AED: 'درهم إماراتي',
  OMR: 'ريال عماني',
  KWD: 'دينار كويتي',
  QAR: 'ريال قطري',
  BHD: 'دينار بحريني',
  JOD: 'دينار أردني',
  EGP: 'جنيه مصري',
  TRY: 'ليرة تركية',
  EUR: 'يورو',
  GBP: 'جنيه إسترليني',
  CNY: 'يوان صيني',
  INR: 'روبية هندية',
};

export const CITY_CODES = [
  'SANAA',
  'ADEN',
  'TAIZ',
  'HODEIDAH',
  'IBB',
  'MUKALLA',
  'SEIYUN',
  'MARIB',
  'DHAMAR',
  'SAADAH',
  'HAJJAH',
  'LAHJ',
] as const;
export type City = (typeof CITY_CODES)[number];
export const CITY_NAMES_AR: Readonly<Record<City, string>> = {
  SANAA: 'صنعاء',
  ADEN: 'عدن',
  TAIZ: 'تعز',
  HODEIDAH: 'الحديدة',
  IBB: 'إب',
  MUKALLA: 'المكلا',
  SEIYUN: 'سيئون',
  MARIB: 'مأرب',
  DHAMAR: 'ذمار',
  SAADAH: 'صعدة',
  HAJJAH: 'حجة',
  LAHJ: 'لحج',
};

export const UNIT_CODES = ['GRAM', 'PIECE', 'LITER', 'CYLINDER'] as const;
export type Unit = (typeof UNIT_CODES)[number];
export const UNIT_NAMES_AR: Readonly<Record<Unit, string>> = {
  GRAM: 'غرام',
  PIECE: 'قطعة',
  LITER: 'لتر',
  CYLINDER: 'أسطوانة',
};

export const COMMODITY_CATEGORY_CODES = ['GOLD', 'FUEL'] as const;
export type CommodityCategory = (typeof COMMODITY_CATEGORY_CODES)[number];
export const COMMODITY_CATEGORY_NAMES_AR: Readonly<Record<CommodityCategory, string>> = {
  GOLD: 'ذهب',
  FUEL: 'وقود',
};

export interface CommodityInfo {
  readonly nameAr: string;
  readonly unit: Unit;
  readonly category: CommodityCategory;
}

export const COMMODITY_CODES = [
  'GOLD_24',
  'GOLD_22',
  'GOLD_21',
  'GOLD_18',
  'GOLD_POUND',
  'PETROL',
  'DIESEL',
  'MAZOUT',
  'GAS_CYLINDER',
] as const;
export type CommodityCode = (typeof COMMODITY_CODES)[number];
export const COMMODITIES: Readonly<Record<CommodityCode, CommodityInfo>> = {
  GOLD_24: { nameAr: 'ذهب عيار 24', unit: 'GRAM', category: 'GOLD' },
  GOLD_22: { nameAr: 'ذهب عيار 22', unit: 'GRAM', category: 'GOLD' },
  GOLD_21: { nameAr: 'ذهب عيار 21', unit: 'GRAM', category: 'GOLD' },
  GOLD_18: { nameAr: 'ذهب عيار 18', unit: 'GRAM', category: 'GOLD' },
  GOLD_POUND: { nameAr: 'جنيه ذهب', unit: 'PIECE', category: 'GOLD' },
  PETROL: { nameAr: 'بنزين أوكتان 80', unit: 'LITER', category: 'FUEL' },
  DIESEL: { nameAr: 'ديزل', unit: 'LITER', category: 'FUEL' },
  MAZOUT: { nameAr: 'مازوت', unit: 'LITER', category: 'FUEL' },
  GAS_CYLINDER: { nameAr: 'أسطوانة غاز منزلي (12.5 كجم)', unit: 'CYLINDER', category: 'FUEL' },
};

export const SOURCE_CODES = ['DEMO', 'COMMUNITY', 'PARTNER', 'ADMIN'] as const;
export type Source = (typeof SOURCE_CODES)[number];
export const SOURCE_NAMES_AR: Readonly<Record<Source, string>> = {
  DEMO: 'بيانات تجريبية',
  COMMUNITY: 'تقرير مجتمعي',
  PARTNER: 'شريك موثوق',
  ADMIN: 'تحديث إداري',
};

export const REPORT_TYPE_CODES = ['RATE', 'PRICE'] as const;
export type ReportType = (typeof REPORT_TYPE_CODES)[number];
export const REPORT_TYPE_NAMES_AR: Readonly<Record<ReportType, string>> = {
  RATE: 'سعر صرف',
  PRICE: 'سعر سلعة',
};

export const REPORT_STATUS_CODES = ['PENDING', 'APPROVED', 'REJECTED'] as const;
export type ReportStatus = (typeof REPORT_STATUS_CODES)[number];
export const REPORT_STATUS_NAMES_AR: Readonly<Record<ReportStatus, string>> = {
  PENDING: 'قيد المراجعة',
  APPROVED: 'تمت الموافقة',
  REJECTED: 'مرفوض',
};
