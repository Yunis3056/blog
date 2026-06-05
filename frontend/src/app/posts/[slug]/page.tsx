import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GiscusComments } from '@/components/post/GiscusComments';
import { renderMarkdown } from '@/lib/markdown';
import { fetchApi } from '@/lib/server-api';
import {
  absoluteImageUrlForSite,
  absoluteUrlForSite,
  getSiteConfig,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '@/lib/site';
import type { Post } from '@/types';

interface PostDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PostDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [siteConfig, post] = await Promise.all([
    getSiteConfig(),
    fetchApi<Post>(`/posts/${slug}`).catch(() => null),
  ]);

  if (!post) {
    return {
      title: '文章不存在',
      robots: {
        index: false,
      },
    };
  }

  const siteName = siteConfig.site_name || SITE_NAME;
  const siteDescription = siteConfig.site_description || SITE_DESCRIPTION;
  const siteUrl = siteConfig.site_url;
  const description = post.excerpt || siteDescription;
  const coverImage = absoluteImageUrlForSite(siteUrl, post.coverImage);
  const postUrl = absoluteUrlForSite(siteUrl, `/posts/${post.slug}`);

  return {
    title: post.title,
    description,
    alternates: {
      canonical: postUrl,
    },
    openGraph: {
      type: 'article',
      title: post.title,
      description,
      url: postUrl,
      siteName,
      publishedTime: post.publishedAt || post.createdAt,
      modifiedTime: post.updatedAt,
      authors: [post.author?.username || siteName],
      tags: post.tags.map((tag) => tag.name),
      images: coverImage ? [coverImage] : undefined,
    },
    twitter: {
      card: coverImage ? 'summary_large_image' : 'summary',
      title: post.title,
      description,
      images: coverImage ? [coverImage] : undefined,
    },
  };
}

export default async function PostDetailPage({
  params,
}: PostDetailPageProps) {
  const { slug } = await params;
  const [siteConfig, post] = await Promise.all([
    getSiteConfig(),
    fetchApi<Post>(`/posts/${slug}`).catch(() => null),
  ]);

  if (!post) {
    notFound();
  }

  const publishedAt = post.publishedAt || post.createdAt;
  await fetchApi(`/posts/${post.id}/view`, { method: 'POST' }).catch(() => null);
  const siteName = siteConfig.site_name || SITE_NAME;
  const siteDescription = siteConfig.site_description || SITE_DESCRIPTION;
  const siteUrl = siteConfig.site_url;
  const coverImage = absoluteImageUrlForSite(siteUrl, post.coverImage);
  const postUrl = absoluteUrlForSite(siteUrl, `/posts/${post.slug}`);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || siteDescription,
    datePublished: publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: postUrl,
    author: {
      '@type': 'Person',
      name: post.author?.username || siteName,
    },
    publisher: {
      '@type': 'Organization',
      name: siteName,
    },
    image: coverImage ? [coverImage] : undefined,
    keywords: post.tags.map((tag) => tag.name).join(', '),
  };

  return (
    <main className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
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
                loading="lazy"
                decoding="async"
                className="h-32 w-full object-cover sm:h-40"
              />
            </div>
          )}
        </header>

        <div
          className="prose mt-8 max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }}
        />
        <GiscusComments config={siteConfig} />
      </article>
    </main>
  );
}
