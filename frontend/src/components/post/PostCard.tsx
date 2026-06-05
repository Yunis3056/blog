import Link from 'next/link';
import type { Post } from '@/types';

export function PostCard({ post }: { post: Post }) {
  const publishedAt = post.publishedAt || post.createdAt;

  return (
    <article className="border-b border-border py-6 last:border-b-0">
      <div className="flex gap-5">
        <div className="min-w-0 flex-1">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <time dateTime={publishedAt}>
              {new Date(publishedAt).toLocaleDateString('zh-CN')}
            </time>
            <span>阅读 {post.viewCount}</span>
            {post.categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="rounded bg-secondary px-2 py-1 text-secondary-foreground"
              >
                {category.name}
              </Link>
            ))}
          </div>
          <h2 className="mb-3 text-2xl font-semibold">
            <Link href={`/posts/${post.slug}`} className="hover:text-primary">
              {post.title}
            </Link>
          </h2>
          {post.excerpt && (
            <p className="mb-4 leading-7 text-muted-foreground">{post.excerpt}</p>
          )}
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/tags/${tag.slug}`}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        </div>

        {post.coverImage && (
          <Link
            href={`/posts/${post.slug}`}
            className="hidden h-28 w-40 shrink-0 overflow-hidden rounded border border-border bg-secondary sm:block"
          >
            <img
              src={post.coverImage}
              alt={post.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition duration-200 hover:scale-[1.03]"
            />
          </Link>
        )}
      </div>
    </article>
  );
}
