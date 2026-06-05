'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ThemeToggle } from './ThemeToggle';

const navItems = [
  { href: '/', label: '首页' },
  { href: '/archive', label: '归档' },
  { href: '/about', label: '关于' },
  { href: '/rss.xml', label: 'RSS' },
];

const siteName = process.env.NEXT_PUBLIC_SITE_NAME || '个人博客';

export function SiteHeader() {
  const pathname = usePathname();
  const [resolvedSiteName, setResolvedSiteName] = useState(siteName);

  useEffect(() => {
    fetch('/api/config')
      .then((response) => response.json())
      .then((payload) => {
        if (payload?.success && payload.data?.site_name) {
          setResolvedSiteName(payload.data.site_name);
        }
      })
      .catch(() => undefined);
  }, []);

  if (pathname === '/login' || pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-base font-semibold">
          {resolvedSiteName}
        </Link>
        <div className="flex items-center gap-2">
          <nav className="flex flex-wrap items-center gap-1 text-sm">
            {navItems.map((item) => {
              const isActive =
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`rounded px-3 py-2 transition hover:bg-secondary ${
                    isActive ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
