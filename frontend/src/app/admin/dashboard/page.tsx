'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import api from '@/lib/api';
import type { Post, PostStats } from '@/types';

export default function DashboardPage() {
  const [stats, setStats] = useState<PostStats>({
    total: 0,
    drafts: 0,
    published: 0,
    views: 0,
  });
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/posts/admin/stats'),
      api.get('/posts/admin?page=1&pageSize=5'),
    ]).then(([statsResponse, postsResponse]) => {
      setStats(statsResponse.data.data);
      setRecentPosts(postsResponse.data.data.items);
    });
  }, []);

  return (
    <AdminShell>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold">概览</h1>
        <Link
          href="/admin/posts/new"
          className="rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          写文章
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
        <StatCard label="总文章数" value={stats.total} />
        <StatCard label="已发布" value={stats.published} />
        <StatCard label="草稿数" value={stats.drafts} />
        <StatCard label="总阅读量" value={stats.views} />
      </div>

      <section className="rounded border border-border bg-white p-6 dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">最近文章</h2>
          <Link href="/admin/posts" className="text-sm text-muted-foreground">
            查看全部
          </Link>
        </div>
        <div className="divide-y divide-border">
          {recentPosts.map((post) => (
            <Link
              key={post.id}
              href={`/admin/posts/${post.id}/edit`}
              className="flex items-center justify-between py-3"
            >
              <span className="font-medium">{post.title}</span>
              <span className="text-sm text-muted-foreground">{post.status}</span>
            </Link>
          ))}
          {recentPosts.length === 0 && (
            <p className="py-6 text-muted-foreground">暂无文章</p>
          )}
        </div>
      </section>
    </AdminShell>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded border border-border bg-white p-6 dark:bg-gray-800">
      <h3 className="mb-2 text-sm font-medium text-muted-foreground">
        {label}
      </h3>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}
