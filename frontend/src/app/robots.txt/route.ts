import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-static';

export async function GET() {
  return new Response(
    `User-agent: *
Allow: /
Sitemap: ${absoluteUrl('/sitemap.xml')}
`,
    {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    },
  );
}
