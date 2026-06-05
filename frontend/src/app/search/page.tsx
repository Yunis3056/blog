import Link from 'next/link';
import type { Metadata } from 'next';
import { PostCard } from '@/components/post/PostCard';
import { fetchApi } from '@/lib/server-api';
import { absoluteUrl, SITE_NAME } from '@/lib/site';
import type { PaginatedResponse, Post } from '@/types';

export const metadata: Metadata = {
  title: '搜索',
  description: `搜索 ${SITE_NAME} 的文章`,
  alternates: {
    canonical: absoluteUrl('/search'),
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = '' } = await searchParams;
  const keyword = q.trim();
  const results = keyword
    ? await fetchApi<PaginatedResponse<Post>>(
        `/posts/search?q=${encodeURIComponent(keyword)}&page=1&pageSize=20`,
      ).catch(() => ({
        items: [],
        pagination: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
      }))
    : {
        items: [],
        pagination: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
      };

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link href="/" className="text-sm text-muted-foreground">
          返回首页
        </Link>

        <header className="my-8 border-b border-border pb-6">
          <h1 className="text-3xl font-bold">搜索</h1>
          <form className="mt-5 flex flex-col gap-3 sm:flex-row" action="/search">
            <input
              name="q"
              defaultValue={keyword}
              className="flex-1 rounded border border-input bg-background px-4 py-3 text-sm"
              placeholder="搜索标题、摘要、正文"
            />
            <button
              type="submit"
              className="rounded bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
            >
              搜索
            </button>
          </form>
        </header>

        {keyword && (
          <p className="mb-4 text-sm text-muted-foreground">
            “{keyword}” 找到 {results.pagination.total} 篇文章
          </p>
        )}

        {results.items.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}

        {keyword && results.items.length === 0 && (
          <div className="rounded border border-dashed border-border p-8 text-center text-muted-foreground">
            没有找到相关文章
          </div>
        )}
      </div>
    </main>
  );
}
