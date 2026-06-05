import { fetchApi } from './server-api';
import type { SiteConfig } from '@/types';

export const SITE_NAME =
  process.env.NEXT_PUBLIC_SITE_NAME || process.env.SITE_NAME || '个人博客';

export const SITE_DESCRIPTION =
  process.env.NEXT_PUBLIC_SITE_DESCRIPTION ||
  process.env.SITE_DESCRIPTION ||
  '一个个人技术博客';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.SITE_URL ||
  'http://localhost'
).replace(/\/$/, '');

export function absoluteUrl(path = '/') {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalizedPath}`;
}

export function absoluteImageUrl(url?: string | null) {
  if (!url) return undefined;

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return absoluteUrl(url.startsWith('/') ? url : `/${url}`);
}

export async function getSiteConfig(): Promise<SiteConfig> {
  return fetchApi<SiteConfig>('/config', {
    next: {
      revalidate: 60,
    },
  }).catch(() => ({
    site_name: SITE_NAME,
    site_description: SITE_DESCRIPTION,
    site_url: SITE_URL,
  }));
}

export function absoluteUrlForSite(siteUrl: string, path = '/') {
  const normalizedSiteUrl = siteUrl.replace(/\/$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedSiteUrl}${normalizedPath}`;
}

export function absoluteImageUrlForSite(siteUrl: string, url?: string | null) {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  return absoluteUrlForSite(siteUrl, url.startsWith('/') ? url : `/${url}`);
}
