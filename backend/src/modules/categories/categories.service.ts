import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PostStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { slugify, uniqueSlug } from '../../common/utils/slug';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { posts: true },
        },
      },
    });
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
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

    if (!category) {
      throw new NotFoundException('分类不存在');
    }

    return category;
  }

  async create(dto: CreateCategoryDto) {
    const slug = await uniqueSlug(dto.slug || dto.name, (candidate) =>
      this.existsBySlug(candidate),
    );

    return this.prisma.category.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
      },
    });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const current = await this.prisma.category.findUnique({ where: { id } });
    if (!current) {
      throw new NotFoundException('分类不存在');
    }

    let slug = dto.slug ? slugify(dto.slug) : undefined;
    if (slug && slug !== current.slug) {
      slug = await uniqueSlug(slug, (candidate) =>
        this.existsBySlug(candidate, id),
      );
    }

    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        slug,
        description: dto.description,
      },
    });
  }

  async remove(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { posts: true },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('分类不存在');
    }

    if (category._count.posts > 0) {
      throw new BadRequestException('分类已关联文章，不能删除');
    }

    await this.prisma.category.delete({ where: { id } });
    return { id };
  }

  private async existsBySlug(slug: string, excludeId?: string) {
    const category = await this.prisma.category.findFirst({
      where: {
        slug,
        id: excludeId ? { not: excludeId } : undefined,
      },
      select: { id: true },
    });

    return Boolean(category);
  }
}
