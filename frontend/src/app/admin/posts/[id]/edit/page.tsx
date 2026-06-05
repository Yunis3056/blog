'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell } from '@/components/admin/AdminShell';
import { PostForm } from '@/components/admin/PostForm';
import api from '@/lib/api';
import type { Post } from '@/types';

export default function EditPostPage() {
  const params = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/posts/admin/${params.id}`)
      .then((response) => setPost(response.data.data))
      .catch(() => setError('文章加载失败'));
  }, [params.id]);

  return (
    <AdminShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">编辑文章</h1>
      </div>
      {error && <p className="text-destructive">{error}</p>}
      {post ? <PostForm post={post} /> : !error && <p>加载中...</p>}
    </AdminShell>
  );
}
