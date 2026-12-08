import { SITE } from '../config';
import type { FaqItem } from '../data/types';

const abs = (path: string) => new URL(path, SITE.url).href;

export const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE.url}/#organization`,
  name: 'VPSTJ.COM',
  alternateName: 'VPS推荐',
  url: `${SITE.url}/`,
  logo: abs('/apple-touch-icon.png'),
  sameAs: [SITE.github],
};

export const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE.url}/#website`,
  name: SITE.title,
  alternateName: ['VPSTJ', 'VPS推荐'],
  url: `${SITE.url}/`,
  inLanguage: SITE.lang,
  description: SITE.description,
  publisher: { '@id': `${SITE.url}/#organization` },
};

export function breadcrumb(items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: abs(c.href),
    })),
  };
}

const stripHtml = (s: string) => s.replace(/<[^>]+>/g, '');

export function faqPage(items: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: stripHtml(f.a) },
    })),
  };
}

export function webPage(opts: { path: string; name: string; description: string; type?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': opts.type ?? 'WebPage',
    '@id': `${abs(opts.path)}#webpage`,
    url: abs(opts.path),
    name: opts.name,
    description: opts.description,
    inLanguage: SITE.lang,
    isPartOf: { '@id': `${SITE.url}/#website` },
    dateModified: SITE.dataUpdated,
  };
}

export function article(opts: { path: string; headline: string; description: string; published: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${abs(opts.path)}#article`,
    mainEntityOfPage: abs(opts.path),
    headline: opts.headline,
    description: opts.description,
    inLanguage: SITE.lang,
    datePublished: opts.published,
    dateModified: SITE.dataUpdated,
    author: { '@id': `${SITE.url}/#organization` },
    publisher: { '@id': `${SITE.url}/#organization` },
    image: abs('/og.png'),
  };
}

export function itemList(name: string, items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      url: abs(it.url),
    })),
  };
}
