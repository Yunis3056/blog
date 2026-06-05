import { fetchApi } from '@/lib/server-api';
import { absoluteUrlForSite, getSiteConfig, SITE_URL } from '@/lib/site';
import type { Category, PaginatedResponse, Post, Tag } from '@/types';

export const dynamic = 'force-dynamic';

type SitemapEntry = {
  path: string;
  lastmod?: string;
  changefreq?: 'daily' | 'weekly' | 'monthly';
  priority?: string;
};

function escapeXml(value: string | number | null | undefined) {
  return String(value ?? '').replace(/[<>&'"]/g, (character) => {
    switch (character) {
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '&':
        return '&amp;';
      case '"':
        return '&quot;';
      case "'":
        return '&apos;';
      default:
        return character;
    }
  });
}

function renderUrl(siteUrl: string, entry: SitemapEntry) {
  return `  <url>
    <loc>${escapeXml(absoluteUrlForSite(siteUrl, entry.path))}</loc>${entry.lastmod ? `
    <lastmod>${escapeXml(new Date(entry.lastmod).toISOString())}</lastmod>` : ''}${entry.changefreq ? `
    <changefreq>${entry.changefreq}</changefreq>` : ''}${entry.priority ? `
    <priority>${entry.priority}</priority>` : ''}
  </url>`;
}

export async function GET() {
  const [siteConfig, posts, categories, tags] = await Promise.all([
    getSiteConfig(),
    fetchApi<PaginatedResponse<Post>>('/posts?page=1&pageSize=50').catch(() => ({
      items: [],
      pagination: { page: 1, pageSize: 50, total: 0, totalPages: 0 },
    })),
    fetchApi<Category[]>('/categories').catch(() => []),
    fetchApi<Tag[]>('/tags').catch(() => []),
  ]);
  const siteUrl = siteConfig.site_url || SITE_URL;

  const entries: SitemapEntry[] = [
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/archive', changefreq: 'daily', priority: '0.8' },
    { path: '/about', changefreq: 'monthly', priority: '0.6' },
    ...posts.items.map((post) => ({
      path: `/posts/${post.slug}`,
      lastmod: post.updatedAt,
      changefreq: 'weekly' as const,
      priority: '0.9',
    })),
    ...categories.map((category) => ({
      path: `/categories/${category.slug}`,
      lastmod: category.updatedAt,
      changefreq: 'weekly' as const,
      priority: '0.7',
    })),
    ...tags.map((tag) => ({
      path: `/tags/${tag.slug}`,
      lastmod: tag.updatedAt,
      changefreq: 'weekly' as const,
      priority: '0.6',
    })),
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((entry) => renderUrl(siteUrl, entry)).join('\n')}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
