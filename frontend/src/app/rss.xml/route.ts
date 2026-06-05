import { fetchApi } from '@/lib/server-api';
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import type { PaginatedResponse, Post } from '@/types';

export const dynamic = 'force-dynamic';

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

function stripMarkdown(value: string) {
  return value
    .replace(/!\[[^\]]*]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)]\([^)]+\)/g, '$1')
    .replace(/[#>*_`~-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function GET() {
  const posts = await fetchApi<PaginatedResponse<Post>>(
    '/posts?page=1&pageSize=20',
  ).catch(() => ({
    items: [],
    pagination: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
  }));

  const items = posts.items
    .map((post) => {
      const url = absoluteUrl(`/posts/${post.slug}`);
      const publishedAt = post.publishedAt || post.createdAt;
      const description = post.excerpt || stripMarkdown(post.content).slice(0, 240);

      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(description)}</description>
      <pubDate>${new Date(publishedAt).toUTCString()}</pubDate>
      <author>${escapeXml(post.author?.email || '')} (${escapeXml(post.author?.username || SITE_NAME)})</author>
    </item>`;
    })
    .join('');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>zh-CN</language>
    <atom:link href="${escapeXml(absoluteUrl('/rss.xml'))}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
