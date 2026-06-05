import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PostStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { slugify, uniqueSlug } from '../../common/utils/slug';
import { CreatePostDto } from './dto/create-post.dto';
import { QueryPostsDto } from './dto/query-posts.dto';
import { UpdatePostDto } from './dto/update-post.dto';

const postInclude = {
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
};

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryPostsDto, isAdmin = false) {
    const page = Math.max(Number(query.page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(query.pageSize) || 10, 1), 50);
    const includeDrafts = isAdmin && query.includeDrafts === 'true';

    const where: Prisma.PostWhereInput = {};

    if (query.status) {
      where.status = query.status;
    } else if (!includeDrafts) {
      where.status = PostStatus.PUBLISHED;
    }

    if (!includeDrafts && where.status === PostStatus.PUBLISHED) {
      where.publishedAt = {
        not: null,
      };
    }

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { excerpt: { contains: query.search, mode: 'insensitive' } },
        { content: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.category) {
      where.categories = {
        some: { slug: query.category },
      };
    }

    if (query.tag) {
      where.tags = {
        some: { slug: query.tag },
      };
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        where,
        include: postInclude,
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.post.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async getStats() {
    const [total, drafts, published, views] = await this.prisma.$transaction([
      this.prisma.post.count(),
      this.prisma.post.count({ where: { status: PostStatus.DRAFT } }),
      this.prisma.post.count({ where: { status: PostStatus.PUBLISHED } }),
      this.prisma.post.aggregate({ _sum: { viewCount: true } }),
    ]);

    return {
      total,
      drafts,
      published,
      views: views._sum.viewCount || 0,
    };
  }

  async search(keyword: string, query: QueryPostsDto) {
    const q = keyword.trim();
    if (!q) {
      throw new BadRequestException('请输入搜索关键词');
    }

    const page = Math.max(Number(query.page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(query.pageSize) || 10, 1), 50);
    const skip = (page - 1) * pageSize;
    const pattern = `%${q}%`;

    const categoryFilter = query.category || null;
    const tagFilter = query.tag || null;

    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      WITH search_posts AS (
        SELECT
          p.id,
          ts_rank_cd(
            to_tsvector('simple', coalesce(p.title, '') || ' ' || coalesce(p.excerpt, '') || ' ' || coalesce(p.content, '')),
            plainto_tsquery('simple', ${q})
          ) AS rank
        FROM posts p
        WHERE p.status = 'PUBLISHED'
          AND p."publishedAt" IS NOT NULL
          AND (
            to_tsvector('simple', coalesce(p.title, '') || ' ' || coalesce(p.excerpt, '') || ' ' || coalesce(p.content, ''))
              @@ plainto_tsquery('simple', ${q})
            OR p.title ILIKE ${pattern}
            OR p.excerpt ILIKE ${pattern}
            OR p.content ILIKE ${pattern}
          )
          AND (
            ${categoryFilter}::text IS NULL
            OR EXISTS (
              SELECT 1
              FROM "_CategoryToPost" cp
              JOIN categories c ON c.id = cp."A"
              WHERE cp."B" = p.id AND c.slug = ${categoryFilter}
            )
          )
          AND (
            ${tagFilter}::text IS NULL
            OR EXISTS (
              SELECT 1
              FROM "_PostToTag" pt
              JOIN tags t ON t.id = pt."B"
              WHERE pt."A" = p.id AND t.slug = ${tagFilter}
            )
          )
      )
      SELECT id
      FROM search_posts
      ORDER BY rank DESC, id ASC
      LIMIT ${pageSize}
      OFFSET ${skip}
    `;

    const countRows = await this.prisma.$queryRaw<{ count: bigint }[]>`
      SELECT count(*)::bigint AS count
      FROM posts p
      WHERE p.status = 'PUBLISHED'
        AND p."publishedAt" IS NOT NULL
        AND (
          to_tsvector('simple', coalesce(p.title, '') || ' ' || coalesce(p.excerpt, '') || ' ' || coalesce(p.content, ''))
            @@ plainto_tsquery('simple', ${q})
          OR p.title ILIKE ${pattern}
          OR p.excerpt ILIKE ${pattern}
          OR p.content ILIKE ${pattern}
        )
        AND (
          ${categoryFilter}::text IS NULL
          OR EXISTS (
            SELECT 1
            FROM "_CategoryToPost" cp
            JOIN categories c ON c.id = cp."A"
            WHERE cp."B" = p.id AND c.slug = ${categoryFilter}
          )
        )
        AND (
          ${tagFilter}::text IS NULL
          OR EXISTS (
            SELECT 1
            FROM "_PostToTag" pt
            JOIN tags t ON t.id = pt."B"
            WHERE pt."A" = p.id AND t.slug = ${tagFilter}
          )
        )
    `;

    const ids = rows.map((row) => row.id);
    const items = ids.length
      ? await this.prisma.post.findMany({
          where: { id: { in: ids } },
          include: postInclude,
        })
      : [];
    const orderedItems = ids
      .map((id) => items.find((item) => item.id === id))
      .filter(Boolean);
    const total = Number(countRows[0]?.count || 0);

    return {
      items: orderedItems,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async findBySlug(slug: string, isAdmin = false) {
    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: postInclude,
    });

    if (!post || (!isAdmin && post.status !== PostStatus.PUBLISHED)) {
      throw new NotFoundException('文章不存在');
    }

    return post;
  }

  async findById(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: postInclude,
    });

    if (!post) {
      throw new NotFoundException('文章不存在');
    }

    return post;
  }

  async create(authorId: string, dto: CreatePostDto) {
    await this.assertRelations(dto.categoryIds, dto.tagIds);

    const slug = await uniqueSlug(dto.slug || dto.title, (candidate) =>
      this.existsBySlug(candidate),
    );
    const status = dto.status || PostStatus.DRAFT;

    return this.prisma.post.create({
      data: {
        title: dto.title,
        slug,
        content: dto.content,
        excerpt: dto.excerpt,
        coverImage: dto.coverImage,
        status,
        publishedAt: status === PostStatus.PUBLISHED ? new Date() : null,
        authorId,
        categories: {
          connect: (dto.categoryIds || []).map((id) => ({ id })),
        },
        tags: {
          connect: (dto.tagIds || []).map((id) => ({ id })),
        },
      },
      include: postInclude,
    });
  }

  async update(id: string, dto: UpdatePostDto) {
    const current = await this.findById(id);
    await this.assertRelations(dto.categoryIds, dto.tagIds);

    let slug = dto.slug ? slugify(dto.slug) : undefined;
    if (slug && slug !== current.slug) {
      slug = await uniqueSlug(slug, (candidate) =>
        this.existsBySlug(candidate, id),
      );
    }

    const status = dto.status ?? current.status;
    const publishedAt =
      status === PostStatus.PUBLISHED && !current.publishedAt
        ? new Date()
        : status === PostStatus.PUBLISHED
          ? current.publishedAt
          : null;

    return this.prisma.post.update({
      where: { id },
      data: {
        title: dto.title,
        slug,
        content: dto.content,
        excerpt: dto.excerpt,
        coverImage: dto.coverImage,
        status,
        publishedAt,
        categories: dto.categoryIds
          ? { set: dto.categoryIds.map((categoryId) => ({ id: categoryId })) }
          : undefined,
        tags: dto.tagIds
          ? { set: dto.tagIds.map((tagId) => ({ id: tagId })) }
          : undefined,
      },
      include: postInclude,
    });
  }

  async updateStatus(id: string, status: PostStatus) {
    await this.findById(id);

    return this.prisma.post.update({
      where: { id },
      data: {
        status,
        publishedAt: status === PostStatus.PUBLISHED ? new Date() : null,
      },
      include: postInclude,
    });
  }

  async incrementViewCount(id: string) {
    return this.prisma.post.update({
      where: { id },
      data: {
        viewCount: {
          increment: 1,
        },
      },
      select: {
        id: true,
        viewCount: true,
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    await this.prisma.post.delete({ where: { id } });
    return { id };
  }

  private async existsBySlug(slug: string, excludeId?: string) {
    const post = await this.prisma.post.findFirst({
      where: {
        slug,
        id: excludeId ? { not: excludeId } : undefined,
      },
      select: { id: true },
    });

    return Boolean(post);
  }

  private async assertRelations(categoryIds?: string[], tagIds?: string[]) {
    if (categoryIds?.length) {
      const count = await this.prisma.category.count({
        where: { id: { in: categoryIds } },
      });
      if (count !== new Set(categoryIds).size) {
        throw new BadRequestException('分类不存在');
      }
    }

    if (tagIds?.length) {
      const count = await this.prisma.tag.count({
        where: { id: { in: tagIds } },
      });
      if (count !== new Set(tagIds).size) {
        throw new BadRequestException('标签不存在');
      }
    }
  }
}
