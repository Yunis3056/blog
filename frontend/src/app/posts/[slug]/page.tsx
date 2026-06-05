import Link from 'next/link';
import { notFound } from 'next/navigation';
import { renderMarkdown } from '@/lib/markdown';
import { fetchApi } from '@/lib/server-api';
import type { Post } from '@/types';

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await fetchApi<Post>(`/posts/${slug}`).catch(() => null);

  if (!post) {
    notFound();
  }

  const publishedAt = post.publishedAt || post.createdAt;
  await fetchApi(`/posts/${post.id}/view`, { method: 'POST' }).catch(() => null);

  return (
    <main className="min-h-screen bg-background">
      <article className="mx-auto max-w-3xl px-4 py-10">
        <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
          返回首页
        </Link>

        <header className="mt-8 border-b border-border pb-8">
          <div className="mb-4 flex flex-wrap gap-2 text-sm text-muted-foreground">
            <time dateTime={publishedAt}>
              {new Date(publishedAt).toLocaleDateString('zh-CN')}
            </time>
            <span>阅读 {post.viewCount}</span>
          </div>
          <h1 className="text-4xl font-bold leading-tight">{post.title}</h1>
          {post.excerpt && (
            <p className="mt-4 text-lg leading-8 text-muted-foreground">
              {post.excerpt}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {post.categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="rounded bg-secondary px-3 py-1 text-sm"
              >
                {category.name}
              </Link>
            ))}
            {post.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/tags/${tag.slug}`}
                className="rounded border border-border px-3 py-1 text-sm"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
          {post.coverImage && (
            <div className="mt-6 w-56 overflow-hidden rounded border border-border bg-secondary sm:w-72">
              <img
                src={post.coverImage}
                alt={post.title}
                className="h-32 w-full object-cover sm:h-40"
              />
            </div>
          )}
        </header>

        <div
          className="prose mt-8 max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }}
        />
      </article>
    </main>
  );
}
