import { absoluteUrlForSite, getSiteConfig, SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function GET() {
  const siteConfig = await getSiteConfig();
  const siteUrl = siteConfig.site_url || SITE_URL;

  return new Response(
    `User-agent: *
Allow: /
Sitemap: ${absoluteUrlForSite(siteUrl, '/sitemap.xml')}
`,
    {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    },
  );
}
