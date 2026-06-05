import Link from 'next/link';
import { PostCard } from '@/components/post/PostCard';
import { fetchApi } from '@/lib/server-api';
import { getSiteConfig } from '@/lib/site';
import type { Category, PaginatedResponse, Post, Tag } from '@/types';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [siteConfig, posts, categories, tags] = await Promise.all([
    getSiteConfig(),
    fetchApi<PaginatedResponse<Post>>('/posts?page=1&pageSize=10').catch(() => ({
      items: [],
      pagination: { page: 1, pageSize: 10, total: 0, totalPages: 0 },
    })),
    fetchApi<Category[]>('/categories').catch(() => []),
    fetchApi<Tag[]>('/tags').catch(() => []),
  ]);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1fr_280px]">
        <section>
          <div className="mb-8 border-b border-border pb-6">
            <h1 className="text-4xl font-bold">{siteConfig.site_name}</h1>
            <p className="mt-3 text-muted-foreground">
              {siteConfig.site_description}
            </p>
            <form className="mt-6 flex flex-col gap-3 sm:flex-row" action="/search">
              <input
                name="q"
                className="flex-1 rounded border border-input bg-background px-4 py-3 text-sm"
                placeholder="搜索文章"
              />
              <button
                type="submit"
                className="rounded bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
              >
                搜索
              </button>
            </form>
          </div>

          {posts.items.length > 0 ? (
            posts.items.map((post) => <PostCard key={post.id} post={post} />)
          ) : (
            <div className="rounded border border-dashed border-border p-8 text-center text-muted-foreground">
              暂无已发布文章
            </div>
          )}
        </section>

        <aside className="space-y-8">
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              入口
            </h2>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/archive"
                className="inline-flex rounded border border-border px-4 py-2 text-sm font-medium"
              >
                文章归档
              </Link>
              <Link
                href="/login"
                className="inline-flex rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                管理员登录
              </Link>
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-lg font-semibold">分类</h2>
            <div className="space-y-2">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="flex justify-between rounded border border-border px-3 py-2 text-sm hover:bg-secondary"
                >
                  <span>{category.name}</span>
                  <span>{category._count?.posts || 0}</span>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-lg font-semibold">标签</h2>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/tags/${tag.slug}`}
                  className="rounded bg-secondary px-3 py-1 text-sm text-secondary-foreground"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
