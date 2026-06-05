import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-4 py-10">
        <p className="text-sm font-semibold text-muted-foreground">404</p>
        <h1 className="mt-3 text-4xl font-bold">页面不存在</h1>
        <p className="mt-4 text-muted-foreground">
          这个地址没有对应内容，可能文章已删除或链接已变化。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            返回首页
          </Link>
          <Link
            href="/archive"
            className="rounded border border-border px-4 py-2 text-sm font-semibold"
          >
            查看归档
          </Link>
        </div>
      </div>
    </main>
  );
}
