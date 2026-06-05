import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateSiteConfigDto } from './dto/update-site-config.dto';
import { SiteConfigService } from './config.service';

@ApiTags('站点配置')
@Controller('config')
export class SiteConfigController {
  constructor(private readonly siteConfigService: SiteConfigService) {}

  @Get()
  @ApiOperation({ summary: '获取公开站点配置' })
  findPublic() {
    return this.siteConfigService.findPublic();
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取管理端站点配置' })
  findForAdmin() {
    return this.siteConfigService.findForAdmin();
  }

  @Put()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新站点配置' })
  update(@Body() dto: UpdateSiteConfigDto) {
    return this.siteConfigService.update(dto);
  }
}
