'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Locale } from '../content';
import { editorial } from '../content/editorial';
import { JournalFeature } from './journal-feature';
import { Icon } from './material-icon';

export const contentApi = (process.env.NODE_ENV === 'development'
  ? process.env.NEXT_PUBLIC_DEV_CONTENT_API || 'http://127.0.0.1:8088'
  : process.env.NEXT_PUBLIC_CONTENT_API || '').replace(/\/$/, '');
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
  const entries = posts.flatMap(post => {
    const copy = post.translations[locale] || post.translations['pt-BR'];
    return copy ? [{ ...copy, slug: post.slug, lang: post.translations[locale] ? locale : 'pt-BR' }] : [];
  });
  const e = editorial(locale);
  const href = (slug: string) => '/' + locale + '/blog/read/?slug=' + encodeURIComponent(slug);
  const minutes = (body: string) => Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 220));
  const [featured, ...archive] = entries;
  return <>
    {featured && <div lang={featured.lang}><JournalFeature title={featured.title} description={featured.description}
      href={href(featured.slug)} label={e[8]} meta={minutes(featured.body) + ' ' + e[12]} /></div>}
    {archive.length > 0 && <div className="journal-heading"><h2>{e[7]}</h2></div>}
    <div className="blog-index">{archive.map(post => <article className="card blog-entry blog-entry--compact" key={post.slug} lang={post.lang}>
      <div><h3><Link href={href(post.slug)}>{post.title} <Icon name="arrow_outward" /></Link></h3>
        <p>{post.description} · {minutes(post.body)} {e[12]}</p></div>
    </article>)}</div>
  </>;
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
    <Markdown skipHtml remarkPlugins={[remarkGfm]} components={{ img: ({src,alt}) => {
      const url = typeof src === 'string' ? src : '';
      const match = url.match(/^(.*\/media\/[a-f0-9]{64})\/(480|960|1600)$/);
      const sizes = match ? [480,960,1600].filter(n => n <= Number(match[2])) : [];
      return <img src={url} alt={alt || ''} loading="lazy" decoding="async"
        srcSet={match ? sizes.map(n => match[1] + '/' + n + ' ' + n + 'w').join(', ') : undefined}
        sizes="(max-width: 700px) 92vw, 68ch" />;
    } }}>{copy.body}</Markdown>
  </article>;
}
