/** 线路分级：高端线路（CN2 GIA / CMIN2 / 9929 等）与普通线路（高性价比） */
export type Tier = 'premium' | 'budget';

/** 付款周期 */
export type Cycle =
  | 'monthly'
  | 'quarterly'
  | 'semiannual'
  | 'annual'
  | 'biennial'
  | 'triennial';

export type Currency = 'USD' | 'CNY' | 'HKD' | 'EUR' | 'CAD';

/** 用于筛选的线路标签 */
export type RouteTag =
  | 'CN2 GIA'
  | 'CN2'
  | 'CN2 GT'
  | 'CMIN2'
  | '9929'
  | '4837'
  | 'CMI'
  | 'BGP'
  | '普通线路';

/** 地区（用于地区聚合页） */
export type RegionSlug =
  | 'hong-kong'
  | 'japan'
  | 'usa'
  | 'singapore'
  | 'taiwan'
  | 'korea'
  | 'europe'
  | 'canada'
  | 'dubai'
  | 'other';

export interface Price {
  cycle: Cycle;
  amount: number;
  currency?: Currency;
}

export interface Plan {
  /** provider 内唯一，用作锚点 */
  id: string;
  /** 产品线 / 系列 */
  line: string;
  name: string;
  /** vCPU 核数 */
  cpu: number;
  /** 内存（MB），用于排序与展示 */
  ram: number;
  /** 硬盘，例如 "20 GB SSD" */
  disk: string;
  /** 端口带宽，例如 "1 Gbps" */
  bandwidth: string;
  /** 月流量，例如 "1 TB/月" */
  traffic: string;
  /** IP 说明，例如 "1 IPv4 + IPv6" */
  ip?: string;
  prices: Price[];
  regions: RegionSlug[];
  /** 具体机房 */
  locations: string[];
  /** 线路标签（筛选用） */
  routes: RouteTag[];
  /** 线路说明（展示用），例如 "三网 CN2 GIA" */
  routeNote?: string;
  /** WHMCS 产品 ID，用于生成直达购买页的 AFF 链接 */
  pid?: string;
  /** 直接指定购买链接（需自带 AFF 参数），优先级高于 pid */
  url?: string;
  /** 限量 / 促销套餐 */
  promo?: boolean;
  /** 目前缺货（仍展示，供补货时参考） */
  soldOut?: boolean;
  /** 首页精选 */
  featured?: boolean;
  note?: string;
}

export interface Datacenter {
  location: string;
  route: string;
  note?: string;
}

export interface Coupon {
  code: string;
  desc: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface Provider {
  slug: string;
  /** 展示名，例如 "搬瓦工 BandwagonHost" */
  name: string;
  /** 短名，例如 "搬瓦工" */
  short: string;
  tier: Tier;
  website: string;
  /** AFF 推广链接（首页 / 官网入口） */
  aff: string;
  /** 套餐直达链接模板，{pid} 会被替换 */
  affPid?: string;
  company?: string;
  founded?: string;
  hq?: string;
  virtualization?: string;
  /** 一句话简介 */
  summary: string;
  /** 详细介绍（段落） */
  intro: string[];
  /** 核心卖点标签 */
  tags: string[];
  /** 适合人群 */
  bestFor: string;
  pros: string[];
  cons: string[];
  datacenters: Datacenter[];
  payment: string[];
  refund?: string;
  perks?: string[];
  coupons?: Coupon[];
  faq?: FaqItem[];
  plans: Plan[];
  /** 排序权重，越小越靠前 */
  order: number;
  /** 草稿：数据未整理完成，不生成页面、不出现在任何列表 */
  draft?: boolean;
}
