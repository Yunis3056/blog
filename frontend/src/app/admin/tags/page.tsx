'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import api from '@/lib/api';
import type { Tag } from '@/types';

export default function AdminTagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<Tag | null>(null);
  const [error, setError] = useState('');

  const loadTags = async () => {
    const response = await api.get('/tags');
    setTags(response.data.data);
  };

  useEffect(() => {
    loadTags();
  }, []);

  const reset = () => {
    setName('');
    setEditing(null);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    try {
      if (editing) {
        await api.put(`/tags/${editing.id}`, { name });
      } else {
        await api.post('/tags', { name });
      }
      reset();
      await loadTags();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || '保存标签失败');
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('确认删除这个标签？')) return;
    try {
      await api.delete(`/tags/${id}`);
      await loadTags();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || '删除标签失败');
    }
  };

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">标签管理</h1>
      {error && (
        <div className="mb-4 rounded border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <form
          onSubmit={submit}
          className="space-y-4 rounded border border-border bg-white p-4 dark:bg-gray-800"
        >
          <h2 className="font-semibold">{editing ? '编辑标签' : '新建标签'}</h2>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
            placeholder="标签名称"
            required
          />
          <div className="flex gap-2">
            <button className="rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
              保存
            </button>
            {editing && (
              <button
                type="button"
                onClick={reset}
                className="rounded bg-secondary px-4 py-2 text-sm"
              >
                取消
              </button>
            )}
          </div>
        </form>

        <div className="flex flex-wrap gap-3 rounded border border-border bg-white p-4 dark:bg-gray-800">
          {tags.map((tag) => (
            <div
              key={tag.id}
              className="flex items-center gap-3 rounded border border-border px-3 py-2"
            >
              <span>
                #{tag.name} ({tag._count?.posts || 0})
              </span>
              <button
                onClick={() => {
                  setEditing(tag);
                  setName(tag.name);
                }}
                className="text-sm text-primary"
              >
                编辑
              </button>
              <button
                onClick={() => remove(tag.id)}
                className="text-sm text-destructive"
              >
                删除
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
