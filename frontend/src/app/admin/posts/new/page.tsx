import { AdminShell } from '@/components/admin/AdminShell';
import { PostForm } from '@/components/admin/PostForm';

export default function NewPostPage() {
  return (
    <AdminShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">新建文章</h1>
      </div>
      <PostForm />
    </AdminShell>
  );
}
