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

export const providers: Provider[] = [
  bandwagonhost,
  dmit,
  vpshosting,
  lightlayer,
  vmiss,
  greencloud,
  gomami,
  racknerd,
  cloudcone,
].sort((a, b) => a.order - b.order);

export const premium = providers.filter((p) => p.tier === 'premium');
export const budget = providers.filter((p) => p.tier === 'budget');

export function getProvider(slug: string): Provider | undefined {
  return providers.find((p) => p.slug === slug);
}

export interface PlanWithProvider extends Plan {
  provider: Provider;
}

export const allPlans: PlanWithProvider[] = providers.flatMap((provider) =>
  provider.plans.map((plan) => ({ ...plan, provider })),
);

export const sortByMonthly = (a: Plan, b: Plan) => monthlyUsd(bestPrice(a)) - monthlyUsd(bestPrice(b));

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

/** 至少有 2 个套餐的地区才生成地区页 */
export const regionsWithPlans: RegionSlug[] = REGION_ORDER.filter(
  (r) => r !== 'other' && allPlans.filter((p) => p.regions.includes(r)).length >= 2,
);

export const ROUTE_ORDER: RouteTag[] = ['CN2 GIA', 'CMIN2', '9929', 'CN2 GT', '4837', 'CMI', 'BGP', '普通线路'];

export const routesInUse: RouteTag[] = ROUTE_ORDER.filter((r) => allPlans.some((p) => p.routes.includes(r)));
