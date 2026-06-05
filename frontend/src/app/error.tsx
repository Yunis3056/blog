'use client';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-4 py-10">
        <p className="text-sm font-semibold text-muted-foreground">500</p>
        <h1 className="mt-3 text-4xl font-bold">页面加载失败</h1>
        <p className="mt-4 text-muted-foreground">
          请求处理过程中出现错误，可以重试当前页面。
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-8 w-fit rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          重试
        </button>
      </div>
    </main>
  );
}
