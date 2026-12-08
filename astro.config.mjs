// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { writeFile } from 'node:fs/promises';
import { providers } from './src/data/index.ts';

// 站点主域名：部署到其它域名时修改这里（同时修改 src/config.ts 中的 SITE.url）
const SITE_URL = 'https://vpstj.com';

/**
 * 构建完成后生成 Cloudflare 的 _redirects：/go/<商家> 302 跳转到 AFF 链接，
 * 方便在社交平台、论坛分享短链接。
 * @returns {import('astro').AstroIntegration}
 */
function affRedirects() {
  return {
    name: 'vpstj-aff-redirects',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const lines = ['# 自动生成，请勿手动修改（见 astro.config.mjs）'];
        for (const p of providers) {
          lines.push(`/go/${p.slug} ${p.aff} 302`);
          lines.push(`/go/${p.slug}/ ${p.aff} 302`);
        }
        await writeFile(new URL('_redirects', dir), lines.join('\n') + '\n', 'utf8');
        logger.info(`_redirects: ${providers.length} 条 /go/ 短链接`);
      },
    },
  };
}

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'always',
  },
  compressHTML: true,
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
  integrations: [
    affRedirects(),
    sitemap({
      filter: (page) => !page.includes('/404'),
      changefreq: 'weekly',
      lastmod: new Date(),
      serialize(item) {
        if (item.url === `${SITE_URL}/`) {
          item.priority = 1.0;
          item.changefreq = /** @type {any} */ ('daily');
        } else if (item.url.includes('/vps/')) {
          item.priority = 0.9;
        } else {
          item.priority = 0.7;
        }
        return item;
      },
    }),
  ],
});
