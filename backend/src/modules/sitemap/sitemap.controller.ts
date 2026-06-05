import { Controller, Get, Res } from '@nestjs/common';
import { ApiOperation, ApiProduces, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { SitemapService } from './sitemap.service';

@ApiTags('Sitemap')
@Controller('sitemap.xml')
export class SitemapController {
  constructor(private readonly sitemapService: SitemapService) {}

  @Get()
  @ApiOperation({ summary: '获取 Sitemap' })
  @ApiProduces('application/xml')
  async getSitemap(@Res() response: Response) {
    const sitemap = await this.sitemapService.generate();
    response
      .type('application/xml; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=300')
      .send(sitemap);
  }
}
