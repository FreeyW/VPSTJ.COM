import type { Plan, Provider, RegionSlug, RouteTag } from './types';
import { bestPrice, monthlyUsd } from '../lib/format.ts';

import bandwagonhost from './providers/bandwagonhost.ts';
import dmit from './providers/dmit.ts';
import vpshosting from './providers/vpshosting.ts';
import lightlayer from './providers/lightlayer.ts';
import vmiss from './providers/vmiss.ts';
import greencloud from './providers/greencloud.ts';
import gomami from './providers/gomami.ts';
import racknerd from './providers/racknerd.ts';
import cloudcone from './providers/cloudcone.ts';

const ALL: Provider[] = [bandwagonhost, dmit, vpshosting, lightlayer, vmiss, greencloud, gomami, racknerd, cloudcone];

/** 构建期数据校验：防止占位数据或错误链接被发布 */
function validate(list: Provider[]): void {
  const errors: string[] = [];
  const orders = new Set<number>();
  for (const p of list) {
    const links = [p.aff, p.affPid ?? '', ...p.plans.map((x) => x.url ?? '')].filter(Boolean);
    if (links.some((l) => /example\.com/.test(l))) errors.push(`${p.slug}: 链接仍为 example.com 占位`);
    if (/测试/.test(p.name + p.summary)) errors.push(`${p.slug}: 名称或简介仍为“测试”`);
    if (orders.has(p.order)) errors.push(`${p.slug}: order ${p.order} 重复`);
    orders.add(p.order);
    const ids = new Set<string>();
    for (const plan of p.plans) {
      if (ids.has(plan.id)) errors.push(`${p.slug}: 套餐 id ${plan.id} 重复`);
      ids.add(plan.id);
      if (!plan.prices.length) errors.push(`${p.slug}/${plan.id}: 缺少价格`);
      if (!plan.pid && !plan.url) continue;
      if (plan.pid && !p.affPid) errors.push(`${p.slug}/${plan.id}: 有 pid 但商家没有 affPid 模板`);
    }
  }
  if (errors.length) throw new Error(`商家数据校验失败：\n${errors.join('\n')}`);
}

export const providers: Provider[] = ALL.filter((p) => !p.draft).sort((a, b) => a.order - b.order);
validate(providers);

export const premium = providers.filter((p) => p.tier === 'premium');
export const budget = providers.filter((p) => p.tier === 'budget');

export interface PlanWithProvider extends Plan {
  provider: Provider;
}

export const allPlans: PlanWithProvider[] = providers.flatMap((provider) =>
  provider.plans.map((plan) => ({ ...plan, provider })),
);

/** 按折合月价（美元）升序；缺货套餐排在最后 */
export const sortByMonthly = (a: Plan, b: Plan) =>
  Number(Boolean(a.soldOut)) - Number(Boolean(b.soldOut)) || monthlyUsd(bestPrice(a)) - monthlyUsd(bestPrice(b));

const REGION_ORDER: RegionSlug[] = [
  'hong-kong',
  'japan',
  'usa',
  'singapore',
  'taiwan',
  'korea',
  'europe',
  'canada',
  'dubai',
  'other',
];

const plansIn = (r: RegionSlug) => allPlans.filter((p) => p.regions.includes(r));

/** 有套餐的地区（用于筛选项） */
export const regionsInUse: RegionSlug[] = REGION_ORDER.filter((r) => r !== 'other' && plansIn(r).length > 0);

/** 至少 2 家商家、3 款套餐的地区才生成独立的地区页，避免内容过薄 */
export const regionsWithPlans: RegionSlug[] = regionsInUse.filter((r) => {
  const list = plansIn(r);
  return list.length >= 3 && new Set(list.map((p) => p.provider.slug)).size >= 2;
});

export const ROUTE_ORDER: RouteTag[] = ['CN2 GIA', 'CMIN2', '9929', 'CN2', 'CN2 GT', '4837', 'CMI', 'BGP', '普通线路'];

export const routesInUse: RouteTag[] = ROUTE_ORDER.filter((r) => allPlans.some((p) => p.routes.includes(r)));
