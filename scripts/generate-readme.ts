/**
 * 根据 src/data 中的套餐数据生成 README.md
 * 用法：npm run readme（需要 Node.js >= 22.23，原生支持运行 TypeScript）
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { providers, premium, budget, allPlans, regionsWithPlans, sortByMonthly } from '../src/data/index.ts';
import { SITE } from '../src/config.ts';
import {
  CYCLE_LABEL,
  REGION_LABEL,
  bestPrice,
  money,
  monthlyLabel,
  planLink,
  providerFrom,
  ramLabel,
  withVps,
  fromTitle,
  usdHint,
} from '../src/lib/format.ts';
import type { Provider, RegionSlug, RouteTag } from '../src/data/types.ts';

const url = SITE.url;
const year = SITE.dataUpdated.slice(0, 4);
const esc = (s: string) => s.replace(/\|/g, '\\|');
const routesOf = (p: Provider) => [...new Set(p.plans.flatMap((x) => x.routes))] as RouteTag[];
const regionsOf = (p: Provider) =>
  ([...new Set(p.plans.flatMap((x) => x.regions))] as RegionSlug[]).filter((r) => r !== 'other');

function providerSection(p: Provider, n: number): string {
  const from = providerFrom(p);
  const out: string[] = [];
  out.push(`### ${n}. ${p.name}`);
  out.push('');
  out.push(`> ${p.summary}`);
  out.push('');
  out.push(
    `- **官网（AFF）**：${p.aff}`,
    `- **线路**：${routesOf(p).join(' / ')}`,
    `- **机房**：${regionsOf(p).map((r) => REGION_LABEL[r]).join('、')}`,
    `- **付款方式**：${p.payment.join('、')}`,
  );
  if (p.refund) out.push(`- **退款政策**：${p.refund}`);
  if (from) out.push(`- **${fromTitle(p)}**：${from.label}/月起${usdHint(bestPrice(from.plan))}`);
  out.push(`- **详细介绍**：[${withVps(p.short).trim()} 套餐详情](${url}/vps/${p.slug}/)`);
  out.push('');
  out.push('| 套餐 | CPU | 内存 | 硬盘 | 流量 | 带宽 | 线路 | 机房 | 价格 | 购买 |');
  out.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const plan of p.plans) {
    const prices = plan.prices.map((x) => `${money(x)}/${CYCLE_LABEL[x.cycle]}`).join('<br>');
    out.push(
      `| ${esc(plan.name)}${plan.soldOut ? '（缺货）' : plan.promo ? ' 🔥' : ''} | ${plan.cpu} 核 | ${ramLabel(plan.ram)} | ${esc(plan.disk)} | ${esc(plan.traffic)} | ${esc(plan.bandwidth)} | ${esc(plan.routeNote ?? plan.routes.join('/'))} | ${esc(plan.locations.join('、'))} | ${prices} | [购买](${planLink(p, plan)}) |`,
    );
  }
  out.push('');
  out.push(`**优点**：${p.pros.join('；')}。`);
  out.push('');
  out.push(`**不足**：${p.cons.join('；')}。`);
  out.push('');
  return out.join('\n');
}

const overview = [
  '| 商家 | 类型 | 线路 | 机房 | 起价 | 支付宝 | 官网 |',
  '| --- | --- | --- | --- | --- | --- | --- |',
  ...providers.map((p) => {
    const from = providerFrom(p);
    return `| [${p.short}](${url}/vps/${p.slug}/) | ${p.tier === 'premium' ? 'CN2 高端' : '普通线路'} | ${routesOf(p).join(' / ')} | ${regionsOf(p)
      .map((r) => REGION_LABEL[r])
      .join('、')} | ${from ? `${from.label}/月起` : '—'} | ${p.payment.some((x) => x.includes('支付宝')) ? '✅' : '—'} | [访问官网](${p.aff}) |`;
  }),
].join('\n');

const overviewNote = '> 起价：CN2 高端商家按大陆优化线路（非促销）套餐计算，普通线路商家按全部在售套餐计算；非美元价格括号内为约合美元。';

const cheapest = [...allPlans].sort(sortByMonthly).slice(0, 8);
const cheapestTable = [
  '| 商家 | 套餐 | 配置 | 线路 | 价格 | 折合月价 | 购买 |',
  '| --- | --- | --- | --- | --- | --- | --- |',
  ...cheapest.map((plan) => {
    const bp = bestPrice(plan);
    return `| ${plan.provider.short} | ${esc(plan.name)} | ${plan.cpu}核 / ${ramLabel(plan.ram)} / ${esc(plan.disk)} | ${esc(plan.routes.join('/'))} | ${money(bp)}/${CYCLE_LABEL[bp.cycle]} | ${monthlyLabel(plan)}${usdHint(bp)} | [购买](${planLink(plan.provider, plan)}) |`;
  }),
].join('\n');

const link = (p: Provider) => `[${p.short}](${url}/vps/${p.slug}/)`;
const names = (list: Provider[]) => list.map((p) => p.short).join('、');
const hasRegion = (r: RegionSlug) => regionsWithPlans.includes(r);
const giaProviders = premium.filter((p) => p.plans.some((x) => x.routes.includes('CN2 GIA')));
const cmiProviders = premium.filter((p) => p.plans.some((x) => x.routes.includes('CMIN2') || x.routes.includes('CMI')));

const howToChoose = [
  `1. **建站（面向国内访客）**：香港 / 日本 / 美西 CN2 GIA，推荐 ${giaProviders.slice(0, 3).map(link).join('、')}。`,
  `2. **移动宽带用户**：选 CMIN2 / CMI 线路，可以看看 ${cmiProviders.slice(0, 3).map(link).join('、')}。`,
  `3. **低延迟业务**：香港 CN2 GIA / CMIN2${hasRegion('hong-kong') ? `，见 [香港 VPS 推荐](${url}/region/hong-kong/)` : ''}。`,
  `4. **学习 Linux、开发测试**：${budget.map(link).join('、')} 年付特价套餐，见 [便宜 VPS 推荐](${url}/cheap/)。`,
  `5. **大流量、备份**：美国普通线路大流量套餐${hasRegion('usa') ? `，见 [美国 VPS 推荐](${url}/region/usa/)` : ''}。`,
].join('\n');

const readme = `<!-- 本文件由 scripts/generate-readme.ts 根据 src/data 自动生成，请修改数据后运行 npm run readme -->

# VPSTJ.COM - VPS推荐 | CN2 GIA VPS推荐与便宜VPS推荐（${year}）

**[VPSTJ.COM](${url})**（VPS推荐）专注为大家推荐高性价比、CN2 GIA 高品质 VPS。本项目整理了 **${providers.length} 家** 口碑 VPS 商家、**${allPlans.length} 款** 在售套餐的配置、价格、机房与线路，包括 ${names(premium)} 等 **CN2 GIA / CMIN2 / 9929 高端线路 VPS**，以及 ${names(budget)} 等 **便宜 VPS**，并附带官网购买链接。

🌐 网站地址：**${url}** ｜ 📅 数据更新：**${SITE.dataUpdated}** ｜ 价格以商家官网为准

## 目录

- [VPS 商家一览](#vps-商家一览)
- [最便宜的 VPS 套餐](#最便宜的-vps-套餐)
- [CN2 GIA 高端 VPS 推荐](#cn2-gia-高端-vps-推荐)
- [普通线路便宜 VPS 推荐](#普通线路便宜-vps-推荐)
- [VPS 线路说明：CN2 GIA / CMIN2 / 9929](#vps-线路说明cn2-gia--cmin2--9929)
- [VPS 怎么选](#vps-怎么选)
- [常见问题](#常见问题)
- [本地开发与部署](#本地开发与部署)

## VPS 商家一览

${overview}

${overviewNote}

## 最便宜的 VPS 套餐

按折合月价从低到高，更多筛选请访问 [VPS 套餐对比](${url}/plans/)。

${cheapestTable}

## CN2 GIA 高端 VPS 推荐

CN2 GIA（AS4809）是中国电信的高端国际线路，去回程全程走 CN2 精品网，晚高峰依然低延迟、低丢包，适合建站、远程办公等对国内访问速度要求高的场景。完整对比见 [CN2 GIA VPS 推荐](${url}/cn2-gia/)。

${premium.map((p, i) => providerSection(p, i + 1)).join('\n')}
## 普通线路便宜 VPS 推荐

普通线路 VPS 没有针对大陆做特别优化，但价格便宜、内存和流量大，适合学习 Linux、开发测试、外贸站和海外业务。完整对比见 [便宜 VPS 推荐](${url}/cheap/)。

${budget.map((p, i) => providerSection(p, i + 1)).join('\n')}
## VPS 线路说明：CN2 GIA / CMIN2 / 9929

| 线路 | 运营商 / AS 号 | 特点 | 适合 |
| --- | --- | --- | --- |
| CN2 GIA | 中国电信 AS4809 | 去回程全程 CN2，晚高峰稳定，价格高 | 电信用户、建站 |
| CN2 GT | 中国电信 AS4134 + AS4809 | 仅出国段走 CN2，晚高峰一般 | 预算有限的电信用户 |
| CMIN2 | 中国移动 AS58807 | 移动国际精品网 | 移动用户 |
| CMI | 中国移动 AS58453 | 移动国际普通线路，亚太方向不错 | 移动用户 |
| 9929 / CUII | 中国联通 AS9929 / AS10099 | 联通精品网（A 网） | 联通用户 |
| 4837 | 中国联通 AS4837 | 联通普通骨干，质量中上 | 联通用户 |
| 普通线路 | 163 / 4837 / CMI | 未专门优化，便宜、流量大 | 学习测试、海外业务 |

简单记：**电信选 CN2 GIA，联通选 9929，移动选 CMIN2**；多人使用选“三网优化”。详见 [VPS 选购指南](${url}/guide/)。

## VPS 怎么选

${howToChoose}

## 常见问题

**VPS 推荐哪家好？**

追求国内访问速度选 CN2 GIA 高端线路（${names(giaProviders.slice(0, 3))} 等）；预算有限选 ${names(budget)} 等年付便宜 VPS。

**这些 VPS 支持支付宝吗？**

本站收录的大部分商家支持支付宝，部分还支持微信、PayPal、信用卡、USDT，详见上表。

**通过本站链接购买会多花钱吗？**

不会。链接中包含推广（AFF）参数，你支付的价格与直接访问官网完全一致，本站可能获得少量佣金用于维持运营。

**价格不准确怎么办？**

VPS 商家会不定期调价、上下架限量套餐，请以官网为准；欢迎提交 Issue 或 Pull Request 更新数据。

## 本地开发与部署

本站使用 [Astro](https://astro.build/) + TypeScript 构建为纯静态网站，通过 [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) 部署。

\`\`\`bash
npm install          # 安装依赖（Node.js >= 22.23）
npm run dev          # 本地开发 http://localhost:4321
npm run build        # 构建到 dist/
npm run preview      # 用 wrangler 本地预览 Workers 部署效果
npm run deploy       # 构建并部署到 Cloudflare Workers（需先 npx wrangler login）
npm run readme       # 根据套餐数据重新生成 README.md
\`\`\`

### 部署到 Cloudflare Workers

1. 方式一（命令行）：\`npx wrangler login\` 登录后运行 \`npm run deploy\`。
2. 方式二（Git 自动部署）：在 Cloudflare 控制台 **Workers & Pages → Create → Import a repository** 选择本仓库，构建命令填 \`npm run build\`，部署命令填 \`npx wrangler deploy\`。
3. 绑定域名：在 \`wrangler.jsonc\` 中取消 \`routes\` 的注释（域名需托管在同一 Cloudflare 账号），或在控制台 Worker 的 **Settings → Domains & Routes** 中添加自定义域名。
4. 只绑定主域名 \`vpstj.com\`；\`www.vpstj.com\` 在 **Rules → Redirect Rules** 中 301 跳转到主域名，避免重复收录。

### 更新套餐数据

- 套餐数据位于 \`src/data/providers/*.ts\`，每个商家一个文件，字段定义见 \`src/data/types.ts\`。
- 新增套餐时填写 \`pid\` 即可自动生成直达购买页的 AFF 链接。
- 修改数据后同步更新 \`src/config.ts\` 中的 \`dataUpdated\`，并运行 \`npm run readme\`。

### 项目结构

\`\`\`text
├── astro.config.mjs        # Astro 配置（sitemap、/go/ 短链接）
├── wrangler.jsonc          # Cloudflare Workers 配置
├── public/                 # 静态资源（favicon、og 图、_headers）
├── scripts/                # README 生成脚本
└── src/
    ├── config.ts           # 站点配置（域名、站长验证码等）
    ├── data/               # 商家与套餐数据
    ├── components/         # 组件
    ├── layouts/            # 页面布局（SEO 元信息）
    ├── lib/                # 工具函数、结构化数据
    └── pages/              # 页面路由
\`\`\`

## 免责声明

本站为信息整理网站，不销售任何 VPS 产品；套餐信息仅供参考，以商家官网为准。本站包含推广（AFF）链接。请遵守中国及服务器所在地法律法规使用 VPS。

---

⭐ 如果这个项目对你有帮助，欢迎 Star！访问 **[VPSTJ.COM](${url})** 获取最新 VPS 推荐。
`;

const target = fileURLToPath(new URL('../README.md', import.meta.url));
writeFileSync(target, readme, 'utf8');
console.log(`README.md 已生成：${providers.length} 家商家，${allPlans.length} 款套餐`);
