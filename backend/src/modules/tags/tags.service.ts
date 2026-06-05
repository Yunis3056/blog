import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PostStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { slugify, uniqueSlug } from '../../common/utils/slug';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';

@Injectable()
export class TagsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.tag.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { posts: true },
        },
      },
    });
  }

  async findBySlug(slug: string) {
    const tag = await this.prisma.tag.findUnique({
      where: { slug },
      include: {
        posts: {
          where: { status: PostStatus.PUBLISHED },
          include: {
            author: {
              select: {
                id: true,
                username: true,
                email: true,
                avatar: true,
                bio: true,
              },
            },
            categories: true,
            tags: true,
          },
          orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        },
      },
    });

    if (!tag) {
      throw new NotFoundException('标签不存在');
    }

    return tag;
  }

  async create(dto: CreateTagDto) {
    const slug = await uniqueSlug(dto.slug || dto.name, (candidate) =>
      this.existsBySlug(candidate),
    );

    return this.prisma.tag.create({
      data: {
        name: dto.name,
        slug,
      },
    });
  }

  async update(id: string, dto: UpdateTagDto) {
    const current = await this.prisma.tag.findUnique({ where: { id } });
    if (!current) {
      throw new NotFoundException('标签不存在');
    }

    let slug = dto.slug ? slugify(dto.slug) : undefined;
    if (slug && slug !== current.slug) {
      slug = await uniqueSlug(slug, (candidate) =>
        this.existsBySlug(candidate, id),
      );
    }

    return this.prisma.tag.update({
      where: { id },
      data: {
        name: dto.name,
        slug,
      },
    });
  }

  async remove(id: string) {
    const tag = await this.prisma.tag.findUnique({
      where: { id },
      include: {
        _count: {
          select: { posts: true },
        },
      },
    });

    if (!tag) {
      throw new NotFoundException('标签不存在');
    }

    if (tag._count.posts > 0) {
      throw new BadRequestException('标签已关联文章，不能删除');
    }

    await this.prisma.tag.delete({ where: { id } });
    return { id };
  }

  private async existsBySlug(slug: string, excludeId?: string) {
    const tag = await this.prisma.tag.findFirst({
      where: {
        slug,
        id: excludeId ? { not: excludeId } : undefined,
      },
      select: { id: true },
    });

    return Boolean(tag);
  }
}
