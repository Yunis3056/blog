import { Controller, Get, Res } from '@nestjs/common';
import { ApiOperation, ApiProduces, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { RssService } from './rss.service';

@ApiTags('RSS')
@Controller('rss')
export class RssController {
  constructor(private readonly rssService: RssService) {}

  @Get()
  @ApiOperation({ summary: '获取 RSS 订阅' })
  @ApiProduces('application/rss+xml')
  async getRss(@Res() response: Response) {
    const rss = await this.rssService.generate();
    response
      .type('application/rss+xml; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=300')
      .send(rss);
  }
}
