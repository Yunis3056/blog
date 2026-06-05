import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateSiteConfigDto } from './dto/update-site-config.dto';

const adminKeys = [
  'site_name',
  'site_description',
  'site_url',
  'giscus_repo',
  'giscus_repo_id',
  'giscus_category',
  'giscus_category_id',
] as const;

type SiteConfigKey = (typeof adminKeys)[number];
type SiteConfigMap = Record<SiteConfigKey, string>;

@Injectable()
export class SiteConfigService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async findPublic() {
    return this.findForAdmin();
  }

  async findForAdmin(): Promise<SiteConfigMap> {
    const rows = await this.prisma.siteConfig.findMany({
      where: {
        key: {
          in: [...adminKeys],
        },
      },
    });
    const values = Object.fromEntries(rows.map((row) => [row.key, row.value]));

    return {
      site_name:
        values.site_name || this.configService.get<string>('SITE_NAME') || '个人博客',
      site_description:
        values.site_description ||
        this.configService.get<string>('SITE_DESCRIPTION') ||
        '一个个人技术博客',
      site_url:
        values.site_url || this.configService.get<string>('SITE_URL') || 'http://localhost',
      giscus_repo:
        values.giscus_repo || this.configService.get<string>('NEXT_PUBLIC_GISCUS_REPO') || '',
      giscus_repo_id:
        values.giscus_repo_id ||
        this.configService.get<string>('NEXT_PUBLIC_GISCUS_REPO_ID') ||
        '',
      giscus_category:
        values.giscus_category ||
        this.configService.get<string>('NEXT_PUBLIC_GISCUS_CATEGORY') ||
        'Announcements',
      giscus_category_id:
        values.giscus_category_id ||
        this.configService.get<string>('NEXT_PUBLIC_GISCUS_CATEGORY_ID') ||
        '',
    };
  }

  async update(dto: UpdateSiteConfigDto) {
    const entries = Object.entries(dto).filter(([, value]) => value !== undefined);

    await Promise.all(
      entries.map(([key, value]) => {
        const normalizedValue = String(value ?? '').trim();

        return this.prisma.siteConfig.upsert({
          where: { key },
          update: { value: normalizedValue },
          create: { key, value: normalizedValue },
        });
      }),
    );

    return this.findForAdmin();
  }
}
