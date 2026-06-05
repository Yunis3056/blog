'use client';

import { useEffect, useRef } from 'react';
import type { SiteConfig } from '@/types';

const repo = process.env.NEXT_PUBLIC_GISCUS_REPO;
const repoId = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
const category = process.env.NEXT_PUBLIC_GISCUS_CATEGORY;
const categoryId = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;

type GiscusConfig = Pick<
  SiteConfig,
  'giscus_repo' | 'giscus_repo_id' | 'giscus_category' | 'giscus_category_id'
>;

function resolveConfig(config?: GiscusConfig) {
  return {
    repo: config?.giscus_repo || repo || '',
    repoId: config?.giscus_repo_id || repoId || '',
    category: config?.giscus_category || category || '',
    categoryId: config?.giscus_category_id || categoryId || '',
  };
}

function isConfigured(config: ReturnType<typeof resolveConfig>) {
  return Boolean(
    config.repo &&
      config.repoId &&
      config.category &&
      config.categoryId &&
      config.repo !== 'username/repo' &&
      config.repoId !== 'your_repo_id' &&
      config.categoryId !== 'your_category_id',
  );
}

function currentGiscusTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function updateGiscusTheme() {
  const frame = document.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
  frame?.contentWindow?.postMessage(
    {
      giscus: {
        setConfig: {
          theme: currentGiscusTheme(),
        },
      },
    },
    'https://giscus.app',
  );
}

export function GiscusComments({ config }: { config?: GiscusConfig }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const giscusConfig = resolveConfig(config);
  const enabled = isConfigured(giscusConfig);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enabled) return undefined;

    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', giscusConfig.repo);
    script.setAttribute('data-repo-id', giscusConfig.repoId);
    script.setAttribute('data-category', giscusConfig.category);
    script.setAttribute('data-category-id', giscusConfig.categoryId);
    script.setAttribute('data-mapping', 'pathname');
    script.setAttribute('data-strict', '0');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'bottom');
    script.setAttribute('data-theme', currentGiscusTheme());
    script.setAttribute('data-lang', 'zh-CN');
    script.setAttribute('data-loading', 'lazy');
    container.appendChild(script);

    const observer = new MutationObserver(updateGiscusTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    window.addEventListener('theme-change', updateGiscusTheme);

    return () => {
      observer.disconnect();
      window.removeEventListener('theme-change', updateGiscusTheme);
      container.innerHTML = '';
    };
  }, [
    enabled,
    giscusConfig.repo,
    giscusConfig.repoId,
    giscusConfig.category,
    giscusConfig.categoryId,
  ]);

  if (!enabled) {
    return null;
  }

  return (
    <section className="mt-12 border-t border-border pt-8">
      <h2 className="mb-5 text-2xl font-semibold">评论</h2>
      <div ref={containerRef} />
    </section>
  );
}
