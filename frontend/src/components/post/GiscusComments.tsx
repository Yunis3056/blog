'use client';

import { useEffect, useRef } from 'react';

const repo = process.env.NEXT_PUBLIC_GISCUS_REPO;
const repoId = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
const category = process.env.NEXT_PUBLIC_GISCUS_CATEGORY;
const categoryId = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;

function isConfigured() {
  return Boolean(
    repo &&
      repoId &&
      category &&
      categoryId &&
      repo !== 'username/repo' &&
      repoId !== 'your_repo_id' &&
      categoryId !== 'your_category_id',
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

export function GiscusComments({ term }: { term: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isConfigured()) return undefined;

    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', repo || '');
    script.setAttribute('data-repo-id', repoId || '');
    script.setAttribute('data-category', category || '');
    script.setAttribute('data-category-id', categoryId || '');
    script.setAttribute('data-mapping', 'specific');
    script.setAttribute('data-term', term);
    script.setAttribute('data-strict', '1');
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
  }, [term]);

  if (!isConfigured()) {
    return null;
  }

  return (
    <section className="mt-12 border-t border-border pt-8">
      <h2 className="mb-5 text-2xl font-semibold">评论</h2>
      <div ref={containerRef} />
    </section>
  );
}
