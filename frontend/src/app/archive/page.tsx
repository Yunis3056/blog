import Link from 'next/link';
import type { Metadata } from 'next';
import { fetchApi } from '@/lib/server-api';
import { absoluteUrl, SITE_NAME } from '@/lib/site';
import type { PaginatedResponse, Post } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '归档',
  description: `${SITE_NAME} 的文章归档`,
  alternates: {
    canonical: absoluteUrl('/archive'),
  },
};

function groupPosts(posts: Post[]) {
  return posts.reduce<Record<string, Post[]>>((groups, post) => {
    const date = new Date(post.publishedAt || post.createdAt);
    const key = `${date.getFullYear()} 年 ${date.getMonth() + 1} 月`;
    groups[key] = groups[key] || [];
    groups[key].push(post);
    return groups;
  }, {});
}

export default async function ArchivePage() {
  const posts = await fetchApi<PaginatedResponse<Post>>(
    '/posts?page=1&pageSize=50',
  ).catch(() => ({
    items: [],
    pagination: { page: 1, pageSize: 50, total: 0, totalPages: 0 },
  }));
  const groupedPosts = groupPosts(posts.items);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <header className="mb-8 border-b border-border pb-6">
          <h1 className="text-3xl font-bold">归档</h1>
          <p className="mt-3 text-muted-foreground">
            共 {posts.pagination.total} 篇已发布文章
          </p>
        </header>

        {Object.entries(groupedPosts).map(([group, groupPosts]) => (
          <section key={group} className="mb-10">
            <h2 className="mb-4 text-xl font-semibold">{group}</h2>
            <div className="space-y-3 border-l border-border pl-5">
              {groupPosts.map((post) => {
                const publishedAt = post.publishedAt || post.createdAt;

                return (
                  <article key={post.id} className="relative">
                    <span className="absolute -left-[25px] top-2 h-2 w-2 rounded-full bg-primary" />
                    <time
                      dateTime={publishedAt}
                      className="block text-sm text-muted-foreground"
                    >
                      {new Date(publishedAt).toLocaleDateString('zh-CN')}
                    </time>
                    <Link
                      href={`/posts/${post.slug}`}
                      className="mt-1 inline-block text-lg font-medium hover:text-primary"
                    >
                      {post.title}
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        ))}

        {posts.items.length === 0 && (
          <div className="rounded border border-dashed border-border p-8 text-center text-muted-foreground">
            暂无已发布文章
          </div>
        )}
      </div>
    </main>
  );
}
