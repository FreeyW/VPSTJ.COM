import type { Provider } from '../types';
const p: Provider = {
  slug: 'greencloud', name: 'greencloud 测试', short: 'greencloud', tier: 'premium', website: 'https://example.com', aff: 'https://example.com/aff.php?aff=1', affPid: 'https://example.com/aff.php?aff=1&pid={pid}',
  summary: '测试', intro: ['测试'], tags: ['测试'], bestFor: '测试', pros: ['a'], cons: ['b'],
  datacenters: [{ location: '洛杉矶', route: 'CN2 GIA' }], payment: ['支付宝'], refund: '30天', order: 1,
  coupons: [{ code: 'TEST', desc: '测试' }],
  draft: true,
  plans: [
    { id: 'a', line: 'L1', name: 'Plan A', cpu: 1, ram: 1024, disk: '20 GB SSD', bandwidth: '1 Gbps', traffic: '1 TB/月', prices: [{ cycle: 'quarterly', amount: 49.99 }, { cycle: 'annual', amount: 169.99 }], regions: ['usa'], locations: ['洛杉矶'], routes: ['CN2 GIA'], pid: '1', featured: true },
    { id: 'b', line: 'L2', name: 'Plan B', cpu: 2, ram: 2048, disk: '40 GB SSD', bandwidth: '1 Gbps', traffic: '2 TB/月', prices: [{ cycle: 'monthly', amount: 9.99 }], regions: ['hong-kong'], locations: ['香港'], routes: ['CMIN2', '9929'], promo: true },
  ],
};
export default p;
