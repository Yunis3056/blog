import { Injectable } from '@nestjs/common';
import { PostStatus } from '@prisma/client';
import { absoluteSiteUrl, escapeXml, normalizeSiteUrl } from '../../common/utils/xml';
import { PrismaService } from '../../prisma/prisma.service';
import { SiteConfigService } from '../config/config.service';

type SitemapEntry = {
  path: string;
  lastmod?: Date;
  changefreq?: 'daily' | 'weekly' | 'monthly';
  priority?: string;
};

@Injectable()
export class SitemapService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly siteConfigService: SiteConfigService,
  ) {}

  async generate() {
    const siteConfig = await this.siteConfigService.findPublic();
    const siteUrl = normalizeSiteUrl(siteConfig.site_url);
    const [posts, categories, tags] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        where: {
          status: PostStatus.PUBLISHED,
          publishedAt: { not: null },
        },
        select: {
          slug: true,
          updatedAt: true,
        },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        take: 50,
      }),
      this.prisma.category.findMany({
        select: {
          slug: true,
          updatedAt: true,
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.tag.findMany({
        select: {
          slug: true,
          updatedAt: true,
        },
        orderBy: { name: 'asc' },
      }),
    ]);

    const entries: SitemapEntry[] = [
      { path: '/', changefreq: 'daily', priority: '1.0' },
      { path: '/archive', changefreq: 'daily', priority: '0.8' },
      { path: '/about', changefreq: 'monthly', priority: '0.6' },
      ...posts.map((post) => ({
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

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((entry) => this.renderUrl(siteUrl, entry)).join('\n')}
</urlset>`;
  }

  private renderUrl(siteUrl: string, entry: SitemapEntry) {
    return `  <url>
    <loc>${escapeXml(absoluteSiteUrl(siteUrl, entry.path))}</loc>${entry.lastmod ? `
    <lastmod>${escapeXml(entry.lastmod.toISOString())}</lastmod>` : ''}${entry.changefreq ? `
    <changefreq>${entry.changefreq}</changefreq>` : ''}${entry.priority ? `
    <priority>${entry.priority}</priority>` : ''}
  </url>`;
  }
}
