import Link from 'next/link';
import type { Metadata } from 'next';
import { absoluteUrl, getSiteConfig, SITE_DESCRIPTION, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: '关于',
  description: `关于 ${SITE_NAME}`,
  alternates: {
    canonical: absoluteUrl('/about'),
  },
};

export default async function AboutPage() {
  const siteConfig = await getSiteConfig();

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <header className="border-b border-border pb-6">
          <h1 className="text-3xl font-bold">关于</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            {siteConfig.site_description || SITE_DESCRIPTION}
          </p>
        </header>

        <section className="prose mt-8 max-w-none dark:prose-invert">
          <p>
            这里用于整理长期写作、技术实践和个人记录。内容会按分类、标签和归档持续沉淀，方便回看和检索。
          </p>
          <p>
            你可以从 <Link href="/archive">归档</Link> 浏览全部文章，也可以通过首页搜索查找具体主题。
          </p>
        </section>
      </div>
    </main>
  );
}
