import { Module } from '@nestjs/common';
import { SiteConfigModule } from '../config/config.module';
import { SitemapController } from './sitemap.controller';
import { SitemapService } from './sitemap.service';

@Module({
  imports: [SiteConfigModule],
  controllers: [SitemapController],
  providers: [SitemapService],
})
export class SitemapModule {}
