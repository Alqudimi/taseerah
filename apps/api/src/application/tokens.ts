/**
 * رموز حقن الاعتماديات — يملكها جذر التركيب (Composition Root)
 * حتى تبقى طبقتا النطاق والتطبيق نظيفتين تمامًا من أي أطر عمل.
 */
export const APP_CONFIG = Symbol('APP_CONFIG');
export const CLOCK = Symbol('CLOCK');
export const ID_GENERATOR = Symbol('ID_GENERATOR');
export const KEY_HASHER = Symbol('KEY_HASHER');

export const RATE_REPOSITORY = Symbol('RATE_REPOSITORY');
export const PRICE_REPOSITORY = Symbol('PRICE_REPOSITORY');
export const REPORT_REPOSITORY = Symbol('REPORT_REPOSITORY');
export const API_CLIENT_REPOSITORY = Symbol('API_CLIENT_REPOSITORY');
