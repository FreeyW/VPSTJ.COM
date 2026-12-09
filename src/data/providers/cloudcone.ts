import type { Plan, Provider } from '../types';

const REF = 'ref=12925';
/** VPS 促销 / 常规套餐下单链接（必须带 token，否则 404） */
const vpsUrl = (id: string, token: string) => `https://app.cloudcone.com/vps/${id}/create?token=${token}&${REF}`;

const ssd = (
  id: string,
  line: string,
  name: string,
  cpu: number,
  ram: number,
  disk: string,
  traffic: string,
  annual: number,
  url: string,
  extra: Partial<Plan> = {},
): Plan => ({
  id,
  line,
  name,
  cpu,
  ram,
  disk,
  bandwidth: '1 Gbps',
  traffic,
  ip: '1 IPv4 + 3 IPv6',
  prices: [{ cycle: 'annual', amount: annual }],
  regions: ['usa'],
  locations: ['洛杉矶'],
  routes: ['普通线路'],
  routeNote: '普通线路（洛杉矶）',
  url,
  promo: true,
  ...extra,
});

const cloudcone: Provider = {
  slug: 'cloudcone',
  name: 'CloudCone',
  short: 'CloudCone',
  tier: 'budget',
  website: 'https://cloudcone.com/',
  aff: 'https://app.cloudcone.com/?ref=12925',
  company: 'CloudCone, LLC',
  founded: '2017 年',
  hq: '美国',
  virtualization: 'KVM',
  summary:
    '洛杉矶机房的高性价比 VPS，节日促销年付 $14.89 起（圣路易斯 $13.89）且终身续费同价，另有按小时计费的 SC2 云服务器，支持支付宝。',
  intro: [
    'CloudCone（CloudCone, LLC）是 2017 年上线的美国云服务商，主营 KVM SSD VPS、按小时计费的 <strong>SC2 云服务器</strong>、Windows 云主机和独立服务器。主力机房位于<strong>洛杉矶</strong>，另有圣路易斯节点。',
    'CloudCone 以生日（7 月）、万圣节、黑五、圣诞等节日推出的<strong>年付促销</strong>闻名，促销套餐<strong>终身续费同价</strong>，1G 内存一年只要十几美元，每台 VPS 还免费附送 3 个 IPv6。账户采用先充值余额再扣费的方式，支持支付宝付款。',
    'CloudCone 到中国大陆为<strong>普通线路</strong>，晚高峰会有波动，国内用户建议选择<strong>洛杉矶</strong>机房（圣路易斯每年便宜 1–2 美元但延迟更高）。需要注意的是，VPS 和促销套餐不支持退款，也不能更换套餐。',
  ],
  tags: ['节日年付促销', '终身续费同价', '按小时计费 SC2', '免费 IPv6', '支付宝付款'],
  bestFor: '预算有限、建站与学习',
  pros: [
    '年付价格低，促销款续费同价',
    '洛杉矶机房离中国较近，在美西普通线路中延迟尚可',
    'SC2 云服务器按小时计费，支持备份与快照',
    '每台 VPS 免费 3 个 IPv6，IP 被封可付费更换',
    '支持支付宝，充值后即时部署',
  ],
  cons: [
    '到中国大陆为普通线路，晚高峰会有波动',
    'VPS 与促销款不退款，也不能升级或更换套餐',
    '只有美国机房，没有亚洲节点',
    '更换 IP 等操作收取少量管理费',
    'VPS 默认不含自动备份，重要数据需自行异地备份',
  ],
  datacenters: [
    { location: '洛杉矶 Los Angeles DC4', route: '普通线路', note: '促销款与常规 SSD VPS 默认机房，国内用户首选' },
    { location: '洛杉矶 Los Angeles DC1', route: '普通线路', note: 'SC2 云服务器所在机房（MultaCom）' },
    { location: '圣路易斯 St. Louis', route: '普通线路', note: '美国中部，价格略低但到中国延迟更高' },
  ],
  payment: ['支付宝', 'PayPal', '信用卡'],
  refund: 'VPS 和促销套餐一律不退款、不可更换套餐；SC2 云服务器提供 7 天退款保证。账户需先充值余额再扣费。',
  perks: ['促销套餐终身续费同价', '每台 VPS 免费 3 个 IPv6', 'SC2 按小时计费，支持自动备份、快照与一键应用', '免费网络层 DDoS 防护', '提供 REST API'],
  faq: [
    {
      q: 'CloudCone 的促销套餐在哪里购买？',
      a: '<p>CloudCone 的促销款需要通过带 token 的专属链接下单，本站表格中的“购买”按钮已经是对应套餐的直达链接。活动结束或售罄后链接会失效，届时请关注新的节日促销（通常每年 7 月生日、10 月万圣节、11 月黑五、12 月圣诞）。</p>',
    },
  ],
  order: 9,
  plans: [
    ssd('bf26-ssd-1', '2026 黑五 SSD VPS（终身续费同价）', 'BF-26-SSD-VPS-1', 1, 1024, '20 GB SSD', '3 TB/月', 14.89, vpsUrl('542', 'bf-26-ssd-vps-1'), {
      locations: ['洛杉矶', '圣路易斯'],
      featured: true,
      note: '洛杉矶 $14.89/年，圣路易斯 $13.89/年；每账户限购 5 台。',
    }),
    ssd('bf26-ssd-2', '2026 黑五 SSD VPS（终身续费同价）', 'BF-26-SSD-VPS-2', 2, 2048, '30 GB SSD', '6 TB/月', 24.98, vpsUrl('543', 'bf-26-ssd-vps-2'), {
      locations: ['洛杉矶', '圣路易斯'],
      featured: true,
      note: '洛杉矶 $24.98/年，圣路易斯 $23.98/年。',
    }),
    ssd('bf26-ssd-3', '2026 黑五 SSD VPS（终身续费同价）', 'BF-26-SSD-VPS-3', 5, 4096, '60 GB SSD', '10 TB/月', 44.5, vpsUrl('544', 'bf-26-ssd-vps-3'), {
      locations: ['洛杉矶', '圣路易斯'],
      note: '洛杉矶 $44.5/年，圣路易斯 $43.5/年。',
    }),
    ssd('bf26-sc2-1', '2026 黑五 SC2 云服务器', 'BF-26-SC2-1', 3, 2048, '60 GB SSD', '4 TB/月', 29.82, `https://app.cloudcone.com/compute/1498/create?token=bf-26-sc2-1&${REF}`, {
      note: 'SC2 高级云服务器，含监控、托管防火墙与一键应用，原价约 $144/年。',
    }),
    ssd('bday26-vps-1', '2026 生日 / 万圣节特价', 'BDAY26-VPS-1', 1, 1024, '25 GB SSD', '4 TB/月', 18.28, vpsUrl('522', 'bday26-vps-1'), {
      locations: ['洛杉矶', '圣路易斯'],
      note: '7 月九周年生日促销款，洛杉矶 $18.28/年，圣路易斯 $16.48/年。',
    }),
    ssd('halloween26-vps-1', '2026 生日 / 万圣节特价', 'Frankenstein-26-SSD-VPS-1', 2, 1280, '30 GB SSD', '4 TB/月', 20.25, vpsUrl('536', 'frankenstein-26-ssd-vps-1'), {
      note: '10 月万圣节“加内存”款。',
    }),
    ssd('ssd-vps-1', '常规 SSD VPS（年付）', 'SSD-VPS-1', 2, 1024, '30 GB SSD', '4 TB/月', 28, vpsUrl('516', 'ssd-vps-1'), {
      locations: ['洛杉矶', '圣路易斯'],
      promo: false,
      note: '官网常规款，长期在售；洛杉矶 $28/年，圣路易斯 $26/年。',
    }),
    ssd('ssd-vps-2', '常规 SSD VPS（年付）', 'SSD-VPS-2', 4, 2048, '60 GB SSD', '7 TB/月', 46, vpsUrl('517', 'ssd-vps-2'), {
      locations: ['洛杉矶', '圣路易斯'],
      promo: false,
      note: '洛杉矶 $46/年，圣路易斯 $44/年。',
    }),
    {
      id: 'sc2-starter',
      line: 'SC2 云服务器（按小时计费）',
      name: 'SC2 Starter',
      cpu: 1,
      ram: 1024,
      disk: '20 GB SSD',
      bandwidth: '1 Gbps',
      traffic: '3 TB/月',
      ip: '1 IPv4 + 3 IPv6',
      prices: [{ cycle: 'monthly', amount: 5.2 }],
      regions: ['usa'],
      locations: ['洛杉矶'],
      routes: ['普通线路'],
      routeNote: '普通线路（洛杉矶）',
      url: `https://app.cloudcone.com/compute/create?cpu=1&ram=1024&disk=20&${REF}`,
      note: '按小时计费（约 $0.007/小时），月底结算，可随时增减配置、删除，适合短期测试。',
    },
  ],
};

export default cloudcone;
