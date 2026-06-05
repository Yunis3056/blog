import { Controller, Post, Body, Get, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

class UpdatePasswordDto {
  @IsString()
  old_password: string;

  @IsString()
  @MinLength(8)
  new_password: string;
}

@ApiTags('认证')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '用户登录' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        username: { type: 'string', description: '用户名或邮箱' },
        password: { type: 'string', description: '密码' },
      },
    },
  })
  async login(@Body() body: { username: string; password: string }) {
    const user = await this.authService.validateUser(body.username, body.password);
    return {
      success: true,
      data: await this.authService.login(user),
      message: '登录成功',
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '刷新访问令牌' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        refresh_token: { type: 'string', description: '刷新令牌' },
      },
    },
  })
  async refresh(@Body() body: { refresh_token: string }) {
    return {
      success: true,
      data: await this.authService.refreshToken(body.refresh_token),
      message: '刷新成功',
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户信息' })
  async getProfile(@Request() req) {
    return {
      success: true,
      data: await this.authService.getProfile(req.user.userId),
      message: '获取成功',
    };
  }

  @Post('password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '修改密码' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        old_password: { type: 'string', description: '原密码' },
        new_password: { type: 'string', description: '新密码' },
      },
    },
  })
  async updatePassword(
    @Request() req,
    @Body() body: UpdatePasswordDto,
  ) {
    return {
      success: true,
      data: await this.authService.updatePassword(req.user.userId, body.old_password, body.new_password),
      message: '密码修改成功',
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '用户登出' })
  async logout() {
    // JWT 是无状态的，登出主要由前端处理（删除 token）
    // 如果需要服务端处理，可以使用 Redis 黑名单
    return {
      success: true,
      message: '登出成功',
    };
  }
}
