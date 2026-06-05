import { Module } from '@nestjs/common';
import { SiteConfigModule } from '../config/config.module';
import { RssController } from './rss.controller';
import { RssService } from './rss.service';

@Module({
  imports: [SiteConfigModule],
  controllers: [RssController],
  providers: [RssService],
})
export class RssModule {}
