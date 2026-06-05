import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import 'bytemd/dist/index.css';
import '../styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '个人博客',
  description: '一个基于 Next.js 和 NestJS 的现代化博客系统',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
