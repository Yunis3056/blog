import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PostCard } from '@/components/post/PostCard';
import { fetchApi } from '@/lib/server-api';
import type { Post, Tag } from '@/types';

interface TagWithPosts extends Tag {
  posts: Post[];
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tag = await fetchApi<TagWithPosts>(`/tags/${slug}`).catch(() => null);

  if (!tag) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link href="/" className="text-sm text-muted-foreground">
          返回首页
        </Link>
        <header className="my-8 border-b border-border pb-6">
          <h1 className="text-3xl font-bold">#{tag.name}</h1>
        </header>
        {tag.posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
        {tag.posts.length === 0 && (
          <p className="text-muted-foreground">该标签下暂无文章</p>
        )}
      </div>
    </main>
  );
}
