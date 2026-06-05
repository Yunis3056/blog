'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MarkdownEditor } from '@/components/editor/MarkdownEditor';
import api from '@/lib/api';
import type { Category, Post, PostStatus, Tag } from '@/types';

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string;
  content: string;
  status: PostStatus;
  categoryIds: string[];
  tagIds: string[];
}

const emptyState: FormState = {
  title: '',
  slug: '',
  excerpt: '',
  coverImage: '',
  content: '# 新文章\n\n开始写作...',
  status: 'DRAFT',
  categoryIds: [],
  tagIds: [],
};

export function PostForm({ post }: { post?: Post }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>(() =>
    post
      ? {
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt || '',
          coverImage: post.coverImage || '',
          content: post.content,
          status: post.status,
          categoryIds: post.categories.map((category) => category.id),
          tagIds: post.tags.map((tag) => tag.id),
        }
      : emptyState,
  );

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/tags')])
      .then(([categoryResponse, tagResponse]) => {
        setCategories(categoryResponse.data.data);
        setTags(tagResponse.data.data);
      })
      .catch(() => setError('加载分类和标签失败'));
  }, []);

  const toggleValue = (field: 'categoryIds' | 'tagIds', value: string) => {
    setForm((current) => ({
      ...current,
      [field]: current[field].includes(value)
        ? current[field].filter((item) => item !== value)
        : [...current[field], value],
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      const payload = {
        ...form,
        slug: form.slug || undefined,
        excerpt: form.excerpt || undefined,
        coverImage: form.coverImage || undefined,
      };

      if (post) {
        await api.put(`/posts/${post.id}`, payload);
      } else {
        await api.post('/posts', payload);
      }

      router.push('/admin/posts');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || '保存文章失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <input
            value={form.title}
            onChange={(event) =>
              setForm({ ...form, title: event.target.value })
            }
            className="w-full rounded border border-input bg-background px-4 py-3 text-2xl font-semibold outline-none focus:ring-2 focus:ring-ring"
            placeholder="文章标题"
            required
          />
          <MarkdownEditor
            value={form.content}
            onChange={(content) => setForm({ ...form, content })}
          />
        </div>

        <aside className="space-y-4">
          <div className="rounded border border-border bg-white p-4 dark:bg-gray-800">
            <label className="mb-2 block text-sm font-medium">Slug</label>
            <input
              value={form.slug}
              onChange={(event) =>
                setForm({ ...form, slug: event.target.value })
              }
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
              placeholder="留空自动生成"
            />
          </div>

          <div className="rounded border border-border bg-white p-4 dark:bg-gray-800">
            <label className="mb-2 block text-sm font-medium">摘要</label>
            <textarea
              value={form.excerpt}
              onChange={(event) =>
                setForm({ ...form, excerpt: event.target.value })
              }
              className="min-h-24 w-full rounded border border-input bg-background px-3 py-2 text-sm"
              maxLength={500}
            />
          </div>

          <div className="rounded border border-border bg-white p-4 dark:bg-gray-800">
            <label className="mb-2 block text-sm font-medium">封面图 URL</label>
            <input
              value={form.coverImage}
              onChange={(event) =>
                setForm({ ...form, coverImage: event.target.value })
              }
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
              placeholder="/uploads/example.webp"
            />
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              仅用于列表卡片和分享预览；正文图片请在编辑器中上传并插入到对应位置。
            </p>
          </div>

          <div className="rounded border border-border bg-white p-4 dark:bg-gray-800">
            <label className="mb-2 block text-sm font-medium">状态</label>
            <select
              value={form.status}
              onChange={(event) =>
                setForm({ ...form, status: event.target.value as PostStatus })
              }
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="DRAFT">草稿</option>
              <option value="PUBLISHED">发布</option>
              <option value="ARCHIVED">归档</option>
            </select>
          </div>

          <div className="rounded border border-border bg-white p-4 dark:bg-gray-800">
            <h3 className="mb-3 text-sm font-medium">分类</h3>
            <div className="space-y-2">
              {categories.map((category) => (
                <label key={category.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.categoryIds.includes(category.id)}
                    onChange={() => toggleValue('categoryIds', category.id)}
                  />
                  {category.name}
                </label>
              ))}
            </div>
          </div>

          <div className="rounded border border-border bg-white p-4 dark:bg-gray-800">
            <h3 className="mb-3 text-sm font-medium">标签</h3>
            <div className="space-y-2">
              {tags.map((tag) => (
                <label key={tag.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.tagIds.includes(tag.id)}
                    onChange={() => toggleValue('tagIds', tag.id)}
                  />
                  {tag.name}
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {saving ? '保存中...' : '保存文章'}
          </button>
        </aside>
      </div>
    </form>
  );
}
