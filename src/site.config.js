// site.config.js — SINGLE place for brand/domain + analytics tags (回填点:老板购域名后改这里)
// 2026-10-08 回填: tattooletter.site (购于 Spaceship, 老板确认)。原占位 tattooletteringgenerator.com 作废。
export const SITE = {
  brand: 'Tattoo Lettering Generator',      // wordmark text — 品牌名≠域名，不因域名变短而改
  brandEm: 'Generator',                     // red-accent part of wordmark
  domain: 'tattooletter.site',
  baseUrl: 'https://tattooletter.site',
  gaMeasurementId: 'G-KCZ3SLM5Q3',                      // GA4 G-XXXXXXX — set via env GA_MEASUREMENT_ID at build, empty = no gtag
  // 统计收尾（Clarity/GTM 上线）：生产构建 scripts/build.mjs 只注入白名单校验过的这两个 id；
  // 可用环境变量 CLARITY_PROJECT_ID / GTM_CONTAINER_ID 在构建时覆盖，留空 = 不注入对应标签。
  clarityProjectId: 'zm54q263kj',                        // Microsoft Clarity project id — clarity.ms/tag/<id>
  gtmContainerId: 'GTM-KZDHS3K9',                        // Google Tag Manager container id — googletagmanager.com/gtm.js?id=
  // analyticsTags — 统计标签唯一配置处（统计标签收尾）：components/AnalyticsTags.tsx 只从这里
  // 读取 SITE.analyticsTags，仅生产构建注入；留空/缺省的 key 不加载对应标签。
  analyticsTags: {
    ga4: 'G-KCZ3SLM5Q3',                                // GA4 — www.googletagmanager.com/gtag/js?id=
    clarity: 'zm54q263kj',                              // Microsoft Clarity — clarity.ms/tag/
    gtm: 'GTM-KZDHS3K9',                                // Google Tag Manager — googletagmanager.com/gtm.js?id=
    cloudflare: 'fadbdceee84a4c308c80ef20fdd43e0d',     // Cloudflare Web Analytics token — data-cf-beacon
    plausible: {                                        // Plausible: src 与 data-domain 都在这里
      src: 'https://plausible.shipsolo.io/js/script.js',
      domain: 'tattooletter.site',
    },
  },
  contactEmail: 'support@tattooletter.site', // P0 单一 support 口径（墨帅 2026-10-08 拍板）；上线前须在 CF Email Routing 实开此地址，否则 mailto 死信
  operatorLine: 'an independent developer (sole proprietor)', // no personal name/address on public pages
};
// relatedTools — 站点导航/相关工具推荐唯一配置处（strat-2026-12-15-41438e46）：
// 页面可从这里读取推荐入口，避免逐页散改。锚文本按策划落位。
export const RELATED_TOOLS = [
  {
    href: '/fine-line-tattoo-lettering',
    anchorText: 'Fine Line Tattoo Lettering',
    context: 'Fine line lettering style guide: delicate single-needle script and minimalist wording.',
  },
];

export const absUrl = p => SITE.baseUrl + (p === '/' ? '/' : p.startsWith('/') ? p : '/' + p);
