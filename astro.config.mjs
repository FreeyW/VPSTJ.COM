// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFile, writeFile } from 'node:fs/promises';
import { providers } from './src/data/index.ts';
import { SITE } from './src/config.ts';

// 站点主域名：在 src/config.ts 的 SITE.url 中修改
const SITE_URL = SITE.url;

/**
 * 构建完成后生成 Cloudflare 的 _redirects：
 * 1. /go/<商家> 302 跳转到 AFF 链接，方便在社交平台、论坛分享短链接；
 * 2. 不带结尾斜杠的页面地址 301 到带斜杠的规范地址（Workers 默认是 307）。
 * @returns {import('astro').AstroIntegration}
 */
function affRedirects() {
  return {
    name: 'vpstj-aff-redirects',
    hooks: {
      'astro:build:done': async ({ dir, pages, logger }) => {
        const file = new URL('_redirects', dir);
        // 保留 public/_redirects 中手写的规则（构建时已被复制到 dist）
        const existing = await readFile(file, 'utf8').catch(() => '');
        const lines = [];
        if (existing.trim()) lines.push(existing.trimEnd(), '');
        lines.push('# 以下 /go/ 短链接由 astro.config.mjs 自动生成');
        for (const p of providers) {
          lines.push(`/go/${p.slug} ${p.aff} 302`);
          lines.push(`/go/${p.slug}/ ${p.aff} 302`);
        }
        lines.push('', '# 以下为不带斜杠地址到规范地址的 301 跳转');
        const slashless = pages
          .map((p) => p.pathname)
          .filter((p) => p && p.endsWith('/') && !p.startsWith('404'))
          .map((p) => `/${p.slice(0, -1)}`);
        for (const from of slashless) lines.push(`${from} ${from}/ 301`);
        await writeFile(file, lines.join('\n') + '\n', 'utf8');
        logger.info(`_redirects: ${providers.length} 条 /go/ 短链接，${slashless.length} 条 301 规范跳转`);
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
  integrations: [
    affRedirects(),
    sitemap({
      filter: (page) => !page.includes('/404'),
      changefreq: 'weekly',
      lastmod: new Date(SITE.dataUpdated),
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
