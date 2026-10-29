// site.config.js — SINGLE place for brand/domain (回填点:老板购域名后改这里)
// 2026-10-08 回填: tattooletter.site (购于 Spaceship, 老板确认)。原占位 tattooletteringgenerator.com 作废。
export const SITE = {
  brand: 'Tattoo Lettering Generator',      // wordmark text — 品牌名≠域名，不因域名变短而改
  brandEm: 'Generator',                     // red-accent part of wordmark
  domain: 'tattooletter.site',
  baseUrl: 'https://tattooletter.site',
  gaMeasurementId: 'G-KCZ3SLM5Q3',                      // GA4 G-XXXXXXX — set via env GA_MEASUREMENT_ID at build, empty = no gtag
  contactEmail: 'support@tattooletter.site', // P0 单一 support 口径（墨帅 2026-10-08 拍板）；上线前须在 CF Email Routing 实开此地址，否则 mailto 死信
  operatorLine: 'an independent developer (sole proprietor)', // no personal name/address on public pages
};
export const absUrl = p => SITE.baseUrl + (p === '/' ? '/' : p.startsWith('/') ? p : '/' + p);
