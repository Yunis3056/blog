import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { mkdir, rm } from 'fs/promises';
import { join } from 'path';
import * as sharp from 'sharp';
import { PrismaService } from '../../prisma/prisma.service';
import { slugify } from '../../common/utils/slug';
import { QueryMediaDto } from './dto/query-media.dto';

const uploadsDir = join(process.cwd(), 'uploads');
const thumbnailsDir = join(uploadsDir, 'thumbnails');

function countCjk(value: string) {
  return (value.match(/[\u4e00-\u9fff]/g) || []).length;
}

function normalizeOriginalName(originalName: string) {
  const decoded = Buffer.from(originalName, 'latin1').toString('utf8');

  if (decoded.includes('�')) {
    return originalName;
  }

  return countCjk(decoded) > countCjk(originalName) ? decoded : originalName;
}

@Injectable()
export class MediaService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryMediaDto) {
    const page = Math.max(Number(query.page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(query.pageSize) || 20, 1), 100);

    const [items, total] = await this.prisma.$transaction([
      this.prisma.media.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.media.count(),
    ]);

    return {
      items: items.map((item) => ({
        ...item,
        originalName: normalizeOriginalName(item.originalName),
      })),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async uploadImages(files: Express.Multer.File[]) {
    if (!files.length) {
      throw new BadRequestException('请选择要上传的图片');
    }

    return Promise.all(files.map((file) => this.uploadImage(file)));
  }

  async remove(id: string) {
    const media = await this.prisma.media.findUnique({ where: { id } });

    if (!media) {
      throw new NotFoundException('媒体文件不存在');
    }

    await this.prisma.media.delete({ where: { id } });

    const filename = media.filename;
    await Promise.allSettled([
      rm(join(uploadsDir, filename), { force: true }),
      rm(join(thumbnailsDir, filename), { force: true }),
    ]);

    return { id };
  }

  private async uploadImage(file: Express.Multer.File) {
    if (!file.buffer?.length) {
      throw new BadRequestException('上传文件无效');
    }

    await mkdir(thumbnailsDir, { recursive: true });

    const originalName = normalizeOriginalName(file.originalname);
    const nameWithoutExt = originalName.replace(/\.[^.]+$/, '');
    const safeName = slugify(nameWithoutExt);
    const filename = `${Date.now()}-${randomUUID()}-${safeName}.webp`;
    const outputPath = join(uploadsDir, filename);
    const thumbnailPath = join(thumbnailsDir, filename);

    let outputMetadata: sharp.Metadata;

    try {
      const image = sharp(file.buffer).rotate();
      const metadata = await image.metadata();

      if (!metadata.width || !metadata.height) {
        throw new BadRequestException('只支持图片文件上传');
      }

      await sharp(file.buffer)
        .rotate()
        .resize(1920, 1080, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 85 })
        .toFile(outputPath);

      await sharp(file.buffer)
        .rotate()
        .resize(400, 300, { fit: 'cover' })
        .webp({ quality: 80 })
        .toFile(thumbnailPath);

      outputMetadata = await sharp(outputPath).metadata();
    } catch (error) {
      await Promise.allSettled([
        rm(outputPath, { force: true }),
        rm(thumbnailPath, { force: true }),
      ]);

      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException('图片处理失败，请上传有效图片');
    }

    return this.prisma.media.create({
      data: {
        filename,
        originalName,
        path: `uploads/${filename}`,
        url: `/uploads/${filename}`,
        mimeType: 'image/webp',
        size: file.size,
        width: outputMetadata.width,
        height: outputMetadata.height,
      },
    });
  }
}
