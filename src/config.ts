/**
 * 全站配置。修改域名、站点名称、搜索引擎验证码等都在这里。
 */
export const SITE = {
  /** 站点主域名（不带结尾斜杠），需与 astro.config.mjs 中的 SITE_URL 保持一致 */
  url: 'https://vpstj.com',
  name: 'VPSTJ',
  /** 中文站名，用于标题后缀 */
  title: 'VPS推荐 - VPSTJ.COM',
  tagline: 'CN2 GIA 高端 VPS 与高性价比 VPS 推荐',
  description:
    'VPSTJ.COM 专注 VPS 推荐：整理搬瓦工、DMIT、V.PS、LightLayer、VMISS、GreenCloudVPS、GoMami 等 CN2 GIA / CMIN2 / 9929 高端线路 VPS，以及 RackNerd、CloudCone 便宜 VPS 的最新套餐、价格、机房与购买链接。',
  keywords:
    'VPS推荐,CN2 GIA VPS,便宜VPS,搬瓦工,DMIT,VMISS,GreenCloudVPS,GoMami,RackNerd,CloudCone,香港VPS,日本VPS,美国VPS',
  locale: 'zh_CN',
  lang: 'zh-CN',
  github: 'https://github.com/FreeyW/VPSTJ.COM',
  /** 数据整理日期：更新套餐数据后请同步修改 */
  dataUpdated: '2026-12-08',
  /** 网站上线日期（文章 published_time） */
  launched: '2026-12-08',
  /** 搜索引擎站长验证（留空则不输出） */
  verification: {
    google: '',
    bing: '',
    baidu: '',
    so360: '',
    sogou: '',
  },
} as const;

export const NAV = [
  { href: '/', label: '首页' },
  { href: '/cn2-gia/', label: 'CN2 GIA VPS' },
  { href: '/cheap/', label: '便宜VPS' },
  { href: '/plans/', label: '套餐对比' },
  { href: '/guide/', label: '选购指南' },
] as const;
