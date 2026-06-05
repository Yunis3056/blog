import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PostStatus } from '@prisma/client';
import { absoluteSiteUrl, escapeXml, normalizeSiteUrl } from '../../common/utils/xml';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class RssService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async generate() {
    const siteName = this.configService.get<string>('SITE_NAME') || '个人博客';
    const siteDescription =
      this.configService.get<string>('SITE_DESCRIPTION') || '一个个人技术博客';
    const siteUrl = normalizeSiteUrl(this.configService.get<string>('SITE_URL'));

    const posts = await this.prisma.post.findMany({
      where: {
        status: PostStatus.PUBLISHED,
        publishedAt: { not: null },
      },
      include: {
        author: {
          select: {
            username: true,
            email: true,
          },
        },
      },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: 20,
    });

    const items = posts
      .map((post) => {
        const url = absoluteSiteUrl(siteUrl, `/posts/${post.slug}`);
        const publishedAt = post.publishedAt || post.createdAt;
        const description = post.excerpt || post.content.slice(0, 240);

        return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(description)}</description>
      <pubDate>${publishedAt.toUTCString()}</pubDate>
      <author>${escapeXml(post.author.email)} (${escapeXml(post.author.username)})</author>
    </item>`;
      })
      .join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteName)}</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>${escapeXml(siteDescription)}</description>
    <language>zh-CN</language>
    <atom:link href="${escapeXml(absoluteSiteUrl(siteUrl, '/rss.xml'))}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
  }
}
