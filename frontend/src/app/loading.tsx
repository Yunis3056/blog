export default function Loading() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1fr_280px]">
        <section className="space-y-6">
          <div className="h-10 w-48 animate-pulse rounded bg-secondary" />
          <div className="h-5 w-72 max-w-full animate-pulse rounded bg-secondary" />
          {[0, 1, 2].map((item) => (
            <div key={item} className="border-b border-border py-6">
              <div className="mb-4 h-4 w-40 animate-pulse rounded bg-secondary" />
              <div className="mb-3 h-7 w-2/3 animate-pulse rounded bg-secondary" />
              <div className="h-4 w-full animate-pulse rounded bg-secondary" />
              <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-secondary" />
            </div>
          ))}
        </section>
        <aside className="hidden space-y-4 lg:block">
          <div className="h-8 w-24 animate-pulse rounded bg-secondary" />
          <div className="h-28 animate-pulse rounded bg-secondary" />
          <div className="h-8 w-24 animate-pulse rounded bg-secondary" />
          <div className="h-28 animate-pulse rounded bg-secondary" />
        </aside>
      </div>
    </main>
  );
}
