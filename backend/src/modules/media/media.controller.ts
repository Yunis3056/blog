import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { QueryMediaDto } from './dto/query-media.dto';
import { MediaService } from './media.service';

function getAllowedTypes() {
  return (process.env.UPLOAD_ALLOWED_TYPES || 'image/jpeg,image/png,image/gif,image/webp')
    .split(',')
    .map((type) => type.trim())
    .filter(Boolean);
}

function getMaxFileSize() {
  return Number(process.env.UPLOAD_MAX_SIZE) || 10 * 1024 * 1024;
}

@ApiTags('媒体')
@Controller('media')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MediaController {
  constructor(private mediaService: MediaService) {}

  @Get()
  @ApiOperation({ summary: '获取媒体文件列表' })
  findAll(@Query() query: QueryMediaDto) {
    return this.mediaService.findAll(query);
  }

  @Post('upload')
  @ApiOperation({ summary: '上传图片' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'file', maxCount: 1 },
        { name: 'files', maxCount: 10 },
      ],
      {
        storage: memoryStorage(),
        limits: { fileSize: getMaxFileSize() },
        fileFilter: (_req, file, callback) => {
          if (!getAllowedTypes().includes(file.mimetype)) {
            callback(new BadRequestException('不支持的文件类型'), false);
            return;
          }
          callback(null, true);
        },
      },
    ),
  )
  upload(
    @UploadedFiles()
    uploadedFiles: {
      file?: Express.Multer.File[];
      files?: Express.Multer.File[];
    },
  ) {
    const files = [
      ...(uploadedFiles.file || []),
      ...(uploadedFiles.files || []),
    ];

    return this.mediaService.uploadImages(files);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除媒体文件' })
  remove(@Param('id') id: string) {
    return this.mediaService.remove(id);
  }
}
