'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, user, clearAuth } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const handleLogout = () => {
    clearAuth();
    router.push('/login');
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold">博客管理后台</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                欢迎，{user?.username}
              </span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm bg-secondary text-secondary-foreground rounded-lg hover:opacity-90 transition"
              >
                登出
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              总文章数
            </h3>
            <p className="text-3xl font-bold">0</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              草稿数
            </h3>
            <p className="text-3xl font-bold">0</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              总阅读量
            </h3>
            <p className="text-3xl font-bold">0</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">快速操作</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href="/admin/posts/new"
              className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary transition text-center"
            >
              <div className="text-2xl mb-2">✍️</div>
              <div className="font-medium">写文章</div>
            </a>
            <a
              href="/admin/posts"
              className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary transition text-center"
            >
              <div className="text-2xl mb-2">📝</div>
              <div className="font-medium">文章管理</div>
            </a>
            <a
              href="/admin/categories"
              className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary transition text-center"
            >
              <div className="text-2xl mb-2">📁</div>
              <div className="font-medium">分类管理</div>
            </a>
            <a
              href="/admin/media"
              className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary transition text-center"
            >
              <div className="text-2xl mb-2">🖼️</div>
              <div className="font-medium">媒体库</div>
            </a>
          </div>
        </div>

        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
            🎉 阶段 1 开发完成！
          </h3>
          <p className="text-blue-800 dark:text-blue-200">
            后端基础架构和认证系统已完成。接下来将继续开发文章管理、分类标签等核心功能。
          </p>
        </div>
      </main>
    </div>
  );
}
