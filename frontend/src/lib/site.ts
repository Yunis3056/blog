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
