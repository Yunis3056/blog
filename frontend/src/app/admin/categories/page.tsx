'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import api from '@/lib/api';
import type { Category } from '@/types';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editing, setEditing] = useState<Category | null>(null);
  const [error, setError] = useState('');

  const loadCategories = async () => {
    const response = await api.get('/categories');
    setCategories(response.data.data);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const reset = () => {
    setName('');
    setDescription('');
    setEditing(null);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    try {
      if (editing) {
        await api.put(`/categories/${editing.id}`, { name, description });
      } else {
        await api.post('/categories', { name, description });
      }
      reset();
      await loadCategories();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || '保存分类失败');
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('确认删除这个分类？')) return;
    try {
      await api.delete(`/categories/${id}`);
      await loadCategories();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || '删除分类失败');
    }
  };

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">分类管理</h1>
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
          <h2 className="font-semibold">{editing ? '编辑分类' : '新建分类'}</h2>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
            placeholder="分类名称"
            required
          />
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="min-h-24 w-full rounded border border-input bg-background px-3 py-2 text-sm"
            placeholder="分类描述"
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

        <div className="rounded border border-border bg-white dark:bg-gray-800">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between border-b border-border p-4 last:border-b-0"
            >
              <div>
                <h3 className="font-medium">{category.name}</h3>
                <p className="text-sm text-muted-foreground">
                  /{category.slug} · {category._count?.posts || 0} 篇文章
                </p>
              </div>
              <div className="flex gap-3 text-sm">
                <button
                  onClick={() => {
                    setEditing(category);
                    setName(category.name);
                    setDescription(category.description || '');
                  }}
                  className="text-primary"
                >
                  编辑
                </button>
                <button
                  onClick={() => remove(category.id)}
                  className="text-destructive"
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
