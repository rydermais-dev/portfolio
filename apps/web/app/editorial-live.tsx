'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Locale } from '../content';

export const contentApi = process.env.NEXT_PUBLIC_CONTENT_API?.replace(/\/$/, '') || '';
export type PostText = { title: string; description: string; body: string };
export type EditorialPost = { slug: string; published: boolean; translations: Partial<Record<Locale, PostText>> };

function usePublished() {
  const [posts, setPosts] = useState<EditorialPost[] | null>(null);
  useEffect(() => {
    if (!contentApi) return;
    const controller = new AbortController();
    const cacheKey = 'portfolio-public-posts-v1';
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (cached && Date.now() - cached.time < 300000 && Array.isArray(cached.posts)) {
        setPosts(cached.posts);
        return () => controller.abort();
      }
    } catch {}
    fetch(contentApi + '/v1/posts', { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('Unavailable'); return r.json(); })
      .then(data => {
        if (Array.isArray(data)) {
          setPosts(data);
          try { localStorage.setItem(cacheKey, JSON.stringify({ time: Date.now(), posts: data })); } catch {}
        }
      }).catch(() => {});
    return () => controller.abort();
  }, []);
  return posts;
}
export function LiveBlog({ locale, children }: { locale: Locale; children: ReactNode }) {
  const posts = usePublished();
  if (!posts) return children;
  return <div className="blog-index">{posts.map(post => {
    const copy = post.translations[locale] || post.translations['pt-BR'];
    if (!copy) return null;
    return <article className="card blog-entry" key={post.slug}><div>
      <h3><Link href={'/' + locale + '/blog/read/?slug=' + encodeURIComponent(post.slug)}>{copy.title} ↗</Link></h3>
      <p>{copy.description}</p>
    </div></article>;
  })}</div>;
}
export function LiveArticle({ locale, slug, children }: { locale: Locale; slug?: string; children?: ReactNode }) {
  const posts = usePublished();
  const [requested, setRequested] = useState(slug || '');
  useEffect(() => { if (!slug) setRequested(new URLSearchParams(location.search).get('slug') || ''); }, [slug]);
  const post = posts?.find(p => p.slug === requested);
  const copy = post && (post.translations[locale] || post.translations['pt-BR']);
  if (!copy) return children || <p><Link href={'/' + locale + '/blog/'}>← Blog</Link></p>;
  return <article className="article journal-article">
    <Link href={'/' + locale + '/blog/'}>← Blog</Link>
    <header><h1>{copy.title}</h1><p className="journal-meta">Wellington do Nascimento</p></header>
    <Markdown skipHtml remarkPlugins={[remarkGfm]}>{copy.body}</Markdown>
  </article>;
}
