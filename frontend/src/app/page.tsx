export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">欢迎来到个人博客</h1>
        <p className="text-xl text-muted-foreground mb-8">
          博客系统正在开发中...
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/login"
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition"
          >
            管理员登录
          </a>
          <a
            href="/posts"
            className="px-6 py-3 bg-secondary text-secondary-foreground rounded-lg hover:opacity-90 transition"
          >
            浏览文章
          </a>
        </div>
      </div>
    </main>
  );
}
