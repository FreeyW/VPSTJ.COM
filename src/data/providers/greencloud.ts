import type { Plan, Provider } from '../types';

/**
 * GreenCloudVPS 数据整理于 2026-12。官网在本项目的采集环境中无法直接访问，
 * CN Premium Optimized 月付价格来自搜索引擎收录的官网分类页，规格与年付价来自多篇第三方评测。
 * 只有 Windows 系列的 pid 在大量推广链接中一致，其余套餐回落到 AFF 首页链接。
 */
const BILLING = 'https://greencloudvps.com/billing';
const AFF = `${BILLING}/aff.php?aff=10915`;

/** CN Premium Optimized：东京与新加坡同价同配，但移动线路不同，分开列出以便按地区 / 线路筛选 */
const CN_PREMIUM_SITES = [
  {
    key: 'tyo',
    line: 'CN Premium Optimized 东京（CN2 GIA + 9929 + CMIN2）',
    region: 'japan',
    location: '日本东京',
    routes: ['CN2 GIA', '9929', 'CMIN2'],
    routeNote: '电信 CN2 GIA + 联通 9929 + 移动 CMIN2',
  },
  {
    key: 'sin',
    line: 'CN Premium Optimized 新加坡（CN2 GIA + 9929 + CMI）',
    region: 'singapore',
    location: '新加坡',
    routes: ['CN2 GIA', '9929', 'CMI'],
    routeNote: '电信 CN2 GIA + 联通 9929 + 移动 CMI',
  },
] as const satisfies readonly {
  key: string;
  line: string;
  region: Plan['regions'][number];
  location: string;
  routes: Plan['routes'];
  routeNote: string;
}[];

const CN_PREMIUM_TIERS: (Pick<Plan, 'name' | 'cpu' | 'ram' | 'disk' | 'bandwidth' | 'traffic' | 'prices'> & { key: string })[] = [
  {
    key: 'mini',
    name: 'CN Premium Plan Mini',
    cpu: 1,
    ram: 2048,
    disk: '20 GB NVMe',
    bandwidth: '500 Mbps',
    traffic: '500 GB/月',
    prices: [
      { cycle: 'monthly', amount: 25 },
      { cycle: 'annual', amount: 270 },
    ],
  },
  {
    key: '1',
    name: 'CN Premium Plan 1',
    cpu: 2,
    ram: 4096,
    disk: '40 GB NVMe',
    bandwidth: '1 Gbps',
    traffic: '1 TB/月',
    prices: [
      { cycle: 'monthly', amount: 45 },
      { cycle: 'annual', amount: 486 },
    ],
  },
  { key: '2', name: 'CN Premium Plan 2', cpu: 4, ram: 8192, disk: '80 GB NVMe', bandwidth: '1.5 Gbps', traffic: '2 TB/月', prices: [{ cycle: 'monthly', amount: 85 }] },
  { key: '3', name: 'CN Premium Plan 3', cpu: 8, ram: 16384, disk: '160 GB NVMe', bandwidth: '2 Gbps', traffic: '4 TB/月', prices: [{ cycle: 'monthly', amount: 165 }] },
  { key: '4', name: 'CN Premium Plan 4', cpu: 8, ram: 32768, disk: '320 GB NVMe', bandwidth: '3 Gbps', traffic: '8 TB/月', prices: [{ cycle: 'monthly', amount: 320 }] },
];

const cnPremiumPlans: Plan[] = CN_PREMIUM_SITES.flatMap((site) =>
  CN_PREMIUM_TIERS.map(({ key, ...tier }) => ({
    ...tier,
    id: `cn-premium-${key}-${site.key}`,
    line: site.line,
    ip: '1 IPv4 + /64 IPv6',
    regions: [site.region],
    locations: [site.location],
    routes: [...site.routes],
    routeNote: site.routeNote,
    featured: key === 'mini' && site.key === 'sin',
    note:
      key === 'mini'
        ? 'CN Premium 系列不退款；附 VirtFusion 面板与 3 次快照。Mini 在东京、新加坡都经常缺货，需蹲补货。'
        : key === '1'
          ? 'CN Premium 系列不退款；年付价格来自第三方，以下单页为准。'
          : undefined,
  })),
);

const greencloud: Provider = {
  slug: 'greencloud',
  name: '绿云 GreenCloudVPS',
  short: 'GreenCloudVPS',
  tier: 'premium',
  website: 'https://greencloudvps.com/',
  aff: AFF,
  affPid: `${AFF}&pid={pid}`,
  company: 'GreenCloud（美国特拉华州注册，团队在越南）',
  founded: '2013 年',
  hq: '美国特拉华州',
  virtualization: 'KVM（VirtFusion / SolusVM）/ Windows 为 Hyper-V',
  summary:
    '2013 年起运营的老牌商家，CN Premium Optimized 系列东京走 CN2 GIA + 9929 + CMIN2、新加坡走 CN2 GIA + 9929 + CMI 三网精品回程，月付 $25 起；另有全球约 30 个机房的低价 KVM，$6/月起，支持支付宝。',
  intro: [
    '绿云 GreenCloudVPS 是 2013 年起运营的 VPS 商家，公司注册在美国特拉华州，运维团队在越南，使用自有硬件，在美国、欧洲、加拿大、日本、新加坡、香港、越南等约 30 个地点提供 KVM 和 Windows VPS。',
    '面向国内用户的是 <strong>CN Premium Optimized</strong> 系列：东京机房走电信 CN2 GIA、联通 9929、移动 CMIN2，新加坡机房走 CN2 GIA、9929 和移动 CMI，AMD EPYC Milan 处理器 + NVMe，月付 $25 起（2G 内存 / 500 GB 流量），两地同价同配。这个系列不退款，最低配 Mini 两地都常缺货，新加坡的 Plan 2–4 相对好买。',
    '其余常规 KVM（Budget / Ryzen / Storage）走普通国际线路，不针对大陆优化，特点是 10 Gbps 端口、大流量和低价，$6/月起，促销年付款 $15/年起，适合海外业务、做备份或跑程序；Windows VPS 则适合需要远程桌面的用户。',
  ],
  tags: ['CN Premium 三网精品', '东京 / 新加坡', '2013 年老牌商家', '10 Gbps 低价 KVM', '支付宝付款'],
  bestFor: '要东京 / 新加坡三网精品线路，或要便宜大流量 KVM',
  pros: [
    'CN Premium 系列东京 / 新加坡三网精品回程（CN2 GIA + 9929 + CMIN2 / CMI）',
    '老牌商家（2013 年至今），自有硬件，机房多',
    '常规 KVM 10 Gbps 端口、大流量，$6/月起，续费同价',
    '支持支付宝、PayPal、信用卡、银联、加密货币',
  ],
  cons: [
    'CN Premium 价格偏高，而且明确不退款',
    '常规 KVM 走普通线路，晚高峰到国内质量一般',
    'CN Premium 低配和促销款常缺货',
    '亚太机房流量通常只有美欧的一半甚至更少',
  ],
  datacenters: [
    { location: '日本东京', route: 'CN Premium：CN2 GIA + 9929 + CMIN2；常规：IIJ / 软银', note: 'CN Premium 主力机房，低配常缺货' },
    { location: '新加坡', route: 'CN Premium：CN2 GIA + 9929 + CMI；常规：国际 BGP' },
    { location: '中国香港', route: '常规国际线路', note: '无官方 CN2 GIA 标注' },
    { location: '越南河内', route: '越南本地上游', note: '到大陆延迟较高' },
    { location: '美国多地：洛杉矶、圣何塞、达拉斯、芝加哥、纽约等', route: '普通国际 BGP', note: '10 Gbps 端口，大流量' },
    { location: '欧洲 / 加拿大：阿姆斯特丹、法兰克福、多伦多等', route: '普通国际 BGP' },
  ],
  payment: ['支付宝', 'PayPal', '信用卡', '银联', '加密货币'],
  refund:
    '官方条款：新客户的首台 VPS 在账户注册后 7 天内可申请退款（不含 cPanel 等附加服务，取消服务不等于退款）；CN Premium Optimized 与促销 / 特价套餐不退款。第三方另称加密货币付款、东京多数套餐不退。',
  perks: ['常规 KVM 续费同价', '多数套餐附免费备份 / 快照，CN Premium 附 3 次', '全球约 30 个地点可选', '三年付活动常见内存 / 流量翻倍'],
  faq: [
    {
      q: 'GreenCloudVPS 哪些套餐是大陆优化线路？',
      a: '<p>只有 <strong>CN Premium Optimized</strong> 系列（东京、新加坡）走三网精品回程。Budget KVM、Ryzen KVM、Storage KVM、促销款和 Windows VPS 都是普通国际线路，即使机房在香港、东京也不针对大陆优化，购买前注意区分。</p>',
    },
    {
      q: 'GreenCloudVPS CN Premium 东京和新加坡怎么选？',
      a: '<p>两地同价同配，电信、联通都走 CN2 GIA / 9929。区别在移动：东京走 <strong>CMIN2</strong>，新加坡走 <strong>CMI</strong>。移动宽带优先选东京；东京缺货时可以选新加坡。</p>',
    },
    {
      q: 'GreenCloudVPS CN Premium 可以退款吗？',
      a: '<p>不可以。CN Premium Optimized 在商品页注明不退款，建议先买最低配的 Plan Mini 月付测试。常规套餐新客户首台在账户注册后 7 天内可申请退款。</p>',
    },
  ],
  order: 6,
  plans: [
    ...cnPremiumPlans,
    {
      id: 'ssdkvm-1',
      line: 'Budget KVM（普通线路）',
      name: 'SSDKVM-1',
      cpu: 1,
      ram: 1024,
      disk: '15 GB SSD',
      bandwidth: '10 Gbps 共享',
      traffic: '1.5 TB/月（亚太减半）',
      ip: '1 IPv4 + IPv6',
      prices: [{ cycle: 'monthly', amount: 6 }],
      regions: ['usa', 'europe', 'canada'],
      locations: ['美国多地', '欧洲', '加拿大'],
      routes: ['普通线路'],
      routeNote: '普通国际线路（无大陆优化）',
      note: '亚太机房（新加坡 / 东京 / 香港 / 越南）也可选，流量减半。同系列 SSDKVM-2 1 核 / 2G / 2 TB $10/月。',
    },
    {
      id: 'ryzenkvm-1',
      line: 'Ryzen KVM（普通线路）',
      name: 'RyzenKVM-1',
      cpu: 1,
      ram: 1024,
      disk: '15 GB NVMe',
      bandwidth: '1–10 Gbps',
      traffic: '亚太 750 GB/月，美欧 1.5 TB/月',
      ip: '1 IPv4 + IPv6',
      prices: [{ cycle: 'monthly', amount: 6 }],
      regions: ['singapore', 'japan', 'hong-kong', 'usa', 'europe'],
      locations: ['新加坡', '日本东京', '中国香港', '越南河内', '美欧多地'],
      routes: ['普通线路'],
      routeNote: '普通国际线路；东京为 IIJ / 软银',
      note: '同系列 RyzenKVM-3 2 核 / 4G / 50G NVMe $20/月。',
    },
    {
      id: 'budget-kvm-sale-2',
      line: 'Budget KVM Sale（年付特价）',
      name: 'Budget KVM Sale 2',
      cpu: 2,
      ram: 4096,
      disk: '35 GB NVMe / SSD',
      bandwidth: '10 Gbps',
      traffic: '4 TB/月',
      ip: '1 IPv4 + IPv6',
      prices: [{ cycle: 'annual', amount: 25 }],
      regions: ['usa'],
      locations: ['美国（库存轮换）'],
      routes: ['普通线路'],
      routeNote: '普通国际线路',
      promo: true,
      soldOut: true,
      note: '促销款不退款，库存按机房轮换，多数时候售罄；同系列 Sale 1（约 $15/年）、Sale 3（约 $45/年）。',
    },
    {
      id: 'storage-0-5tb',
      line: 'Storage KVM（大硬盘）',
      name: 'Storage-0.5TB',
      cpu: 1,
      ram: 2048,
      disk: '500 GB SATA',
      bandwidth: '10 Gbps',
      traffic: '3 TB/月',
      ip: '1 IPv4 + IPv6',
      prices: [{ cycle: 'annual', amount: 25 }],
      regions: ['usa', 'europe'],
      locations: ['美国凤凰城', '美国 Ogden', '荷兰阿姆斯特丹'],
      routes: ['普通线路'],
      routeNote: '普通国际线路',
      note: '适合备份 / 网盘，SATA 盘不适合数据库；Storage-1（1 TB）$45/年。',
    },
    {
      id: 'windows-us1',
      line: 'Windows VPS（美国）',
      name: 'Windows US1',
      cpu: 1,
      ram: 1024,
      disk: '25 GB SSD',
      bandwidth: '1 Gbps',
      traffic: '不限流量',
      ip: '1 IPv4',
      prices: [{ cycle: 'monthly', amount: 8 }],
      regions: ['usa'],
      locations: ['美国'],
      routes: ['普通线路'],
      routeNote: '普通国际线路',
      pid: '335',
      note: 'Windows Server（Hyper-V），适合远程桌面。',
    },
    {
      id: 'windows-us2',
      line: 'Windows VPS（美国）',
      name: 'Windows US2',
      cpu: 2,
      ram: 2048,
      disk: '40 GB SSD',
      bandwidth: '1 Gbps',
      traffic: '不限流量',
      ip: '1 IPv4',
      prices: [{ cycle: 'monthly', amount: 16 }],
      regions: ['usa'],
      locations: ['美国'],
      routes: ['普通线路'],
      routeNote: '普通国际线路',
      pid: '340',
    },
  ],
};

export default greencloud;
