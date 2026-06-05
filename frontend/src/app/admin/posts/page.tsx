'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import api from '@/lib/api';
import type { Post } from '@/types';

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const loadPosts = async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: '1',
      pageSize: '50',
    });
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    const response = await api.get(`/posts/admin?${params.toString()}`);
    setPosts(response.data.data.items);
    setLoading(false);
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const removePost = async (id: string) => {
    if (!window.confirm('确认删除这篇文章？')) return;
    await api.delete(`/posts/${id}`);
    await loadPosts();
  };

  return (
    <AdminShell>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">文章管理</h1>
        <Link
          href="/admin/posts/new"
          className="rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          新建文章
        </Link>
      </div>

      <div className="mb-4 flex flex-col gap-3 rounded border border-border bg-white p-4 dark:bg-gray-800 md:flex-row">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="flex-1 rounded border border-input bg-background px-3 py-2 text-sm"
          placeholder="搜索标题、摘要、正文"
        />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">全部状态</option>
          <option value="DRAFT">草稿</option>
          <option value="PUBLISHED">已发布</option>
          <option value="ARCHIVED">已归档</option>
        </select>
        <button
          onClick={loadPosts}
          className="rounded bg-secondary px-4 py-2 text-sm text-secondary-foreground"
        >
          筛选
        </button>
      </div>

      <div className="overflow-hidden rounded border border-border bg-white dark:bg-gray-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-secondary/60">
            <tr>
              <th className="p-3">标题</th>
              <th className="p-3">状态</th>
              <th className="p-3">阅读</th>
              <th className="p-3">更新时间</th>
              <th className="p-3 text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id} className="border-b border-border last:border-b-0">
                <td className="p-3 font-medium">{post.title}</td>
                <td className="p-3">{post.status}</td>
                <td className="p-3">{post.viewCount}</td>
                <td className="p-3">
                  {new Date(post.updatedAt).toLocaleString('zh-CN')}
                </td>
                <td className="p-3 text-right">
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="mr-3 text-primary"
                  >
                    编辑
                  </Link>
                  <button
                    onClick={() => removePost(post.id)}
                    className="text-destructive"
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
            {!loading && posts.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted-foreground">
                  暂无文章
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
