'use client';

import { useEffect, useRef, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import api from '@/lib/api';
import type { MediaItem } from '@/types';

export default function AdminMediaPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const loadMedia = async () => {
    setLoading(true);
    const response = await api.get('/media?page=1&pageSize=100');
    setItems(response.data.data.items);
    setLoading(false);
  };

  useEffect(() => {
    loadMedia().catch(() => {
      setError('加载媒体文件失败');
      setLoading(false);
    });
  }, []);

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError('');
    setUploading(true);

    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append('files', file));
      await api.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (inputRef.current) inputRef.current.value = '';
      await loadMedia();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || '上传失败');
    } finally {
      setUploading(false);
    }
  };

  const removeItem = async (id: string) => {
    if (!window.confirm('确认删除这个媒体文件？')) return;
    await api.delete(`/media/${id}`);
    await loadMedia();
  };

  return (
    <AdminShell>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">媒体库</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            上传后的图片会持久化保存到后端 uploads 目录。
          </p>
        </div>
        <label className="inline-flex cursor-pointer rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          {uploading ? '上传中...' : '上传图片'}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            multiple
            className="hidden"
            disabled={uploading}
            onChange={(event) => uploadFiles(event.target.files)}
          />
        </label>
      </div>

      {error && (
        <div className="mb-4 rounded border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded border border-border bg-white dark:bg-gray-800"
          >
            <div className="aspect-video bg-secondary">
              <img
                src={item.url}
                alt={item.alt || item.originalName}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-3 p-3">
              <div>
                <h2 className="truncate text-sm font-medium">
                  {item.originalName}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {item.width || 0}x{item.height || 0} ·{' '}
                  {Math.round(item.size / 1024)} KB
                </p>
              </div>
              <input
                readOnly
                value={item.url}
                className="w-full rounded border border-input bg-background px-2 py-1 text-xs"
                onFocus={(event) => event.currentTarget.select()}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(item.url)}
                  className="flex-1 rounded bg-secondary px-3 py-2 text-xs text-secondary-foreground"
                >
                  复制 URL
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="rounded border border-destructive/40 px-3 py-2 text-xs text-destructive"
                >
                  删除
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {!loading && items.length === 0 && (
        <div className="rounded border border-dashed border-border p-8 text-center text-muted-foreground">
          暂无媒体文件
        </div>
      )}
    </AdminShell>
  );
}
