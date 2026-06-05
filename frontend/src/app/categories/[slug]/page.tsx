import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PostCard } from '@/components/post/PostCard';
import { fetchApi } from '@/lib/server-api';
import type { Category, Post } from '@/types';

interface CategoryWithPosts extends Category {
  posts: Post[];
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await fetchApi<CategoryWithPosts>(`/categories/${slug}`).catch(
    () => null,
  );

  if (!category) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link href="/" className="text-sm text-muted-foreground">
          返回首页
        </Link>
        <header className="my-8 border-b border-border pb-6">
          <h1 className="text-3xl font-bold">{category.name}</h1>
          {category.description && (
            <p className="mt-3 text-muted-foreground">{category.description}</p>
          )}
        </header>
        {category.posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
        {category.posts.length === 0 && (
          <p className="text-muted-foreground">该分类下暂无文章</p>
        )}
      </div>
    </main>
  );
}
