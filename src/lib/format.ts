import type { Cycle, Plan, Price, Provider, RegionSlug, RouteTag } from '../data/types';

export const CYCLE_LABEL: Record<Cycle, string> = {
  monthly: '月付',
  quarterly: '季付',
  semiannual: '半年付',
  annual: '年付',
  biennial: '两年付',
  triennial: '三年付',
};

export const CYCLE_MONTHS: Record<Cycle, number> = {
  monthly: 1,
  quarterly: 3,
  semiannual: 6,
  annual: 12,
  biennial: 24,
  triennial: 36,
};

export const REGION_LABEL: Record<RegionSlug, string> = {
  'hong-kong': '香港',
  japan: '日本',
  usa: '美国',
  singapore: '新加坡',
  taiwan: '台湾',
  korea: '韩国',
  europe: '欧洲',
  canada: '加拿大',
  dubai: '迪拜',
  other: '其他',
};

const CURRENCY_SYMBOL = { USD: '$', CNY: '¥', HKD: 'HK$', EUR: '€', CAD: 'C$' } as const;

export function money(p: Price): string {
  const sym = CURRENCY_SYMBOL[p.currency ?? 'USD'];
  const n = Number.isInteger(p.amount) ? String(p.amount) : p.amount.toFixed(2);
  return `${sym}${n}`;
}

/** 粗略汇率（2026-12，仅用于跨币种排序比较，展示仍用原币种） */
const USD_RATE = { USD: 1, EUR: 1.16, CNY: 0.14, HKD: 0.128, CAD: 0.72 } as const;

/** 月均价格（原币种） */
export function monthly(p: Price): number {
  return p.amount / CYCLE_MONTHS[p.cycle];
}

/** 月均价格（折算为美元，用于排序和比较） */
export function monthlyUsd(p: Price): number {
  return monthly(p) * USD_RATE[p.currency ?? 'USD'];
}

/** 套餐的最低月均价格对应的价格条目 */
export function bestPrice(plan: Plan): Price {
  return [...plan.prices].sort((a, b) => monthlyUsd(a) - monthlyUsd(b))[0];
}

export function monthlyLabel(plan: Plan): string {
  const p = bestPrice(plan);
  const sym = CURRENCY_SYMBOL[p.currency ?? 'USD'];
  const v = monthly(p);
  return `${sym}${v < 1 ? v.toFixed(2) : v.toFixed(2).replace(/\.00$/, '')}`;
}

export function ramLabel(mb: number): string {
  if (mb < 1024) return `${mb} MB`;
  const gb = mb / 1024;
  return `${Number.isInteger(gb) ? gb : +gb.toFixed(2)} GB`;
}

/** 生成套餐购买链接（带 AFF） */
export function planLink(provider: Provider, plan: Plan): string {
  if (plan.url) return plan.url;
  if (plan.pid && provider.affPid) return provider.affPid.replace('{pid}', plan.pid);
  return provider.aff;
}

/** 商家最低月均价格 */
export function providerFrom(provider: Provider): { plan: Plan; label: string } | undefined {
  const available = provider.plans.filter((p) => !p.soldOut);
  const sorted = [...(available.length ? available : provider.plans)].sort(
    (a, b) => monthlyUsd(bestPrice(a)) - monthlyUsd(bestPrice(b)),
  );
  const plan = sorted[0];
  if (!plan) return undefined;
  return { plan, label: monthlyLabel(plan) };
}

export function routeClass(tag: RouteTag): string {
  switch (tag) {
    case 'CN2 GIA':
      return 'tag-gia';
    case 'CMIN2':
    case 'CMI':
      return 'tag-cmi';
    case '9929':
    case '4837':
      return 'tag-cu';
    case 'CN2':
    case 'CN2 GT':
      return 'tag-gt';
    default:
      return 'tag-plain';
  }
}

/** 拉丁字母结尾的名称与中文之间补一个空格，例如 “CloudCone 优缺点” */
export function sp(name: string): string {
  return /[A-Za-z0-9)）.]$/.test(name) ? `${name} ` : name;
}

/** 商家名加上 “VPS”，名称本身以 VPS 结尾时不重复，例如 “DMIT VPS”“GreenCloudVPS” */
export function withVps(name: string): string {
  return /VPS$/i.test(name) ? sp(name) : `${sp(name)}VPS`;
}
