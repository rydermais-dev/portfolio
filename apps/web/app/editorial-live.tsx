'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { translate, type Locale } from '../content';
import { editorial } from '../content/editorial';
import { JournalFeature, PostBackdrop } from './journal-feature';
import { ArticleOpening } from './article-opening';
import { Icon } from './material-icon';
import { PostReactions, ReactionSummary } from './post-reactions';

export const contentApi = (process.env.NODE_ENV === 'development'
  ? process.env.NEXT_PUBLIC_DEV_CONTENT_API || 'http://127.0.0.1:8088'
  : process.env.NEXT_PUBLIC_CONTENT_API || '').replace(/\/$/, '');
export type PostText = { title: string; description: string; body: string };
export type EditorialPost = { slug: string; published: boolean; translations: Partial<Record<Locale, PostText>>; cover_url?: string; reactions?: Record<string, number> };

function usePublished() {
  const [posts, setPosts] = useState<EditorialPost[] | null | undefined>(undefined);
  useEffect(() => {
    if (!contentApi) { setPosts(null); return; }
    const controller = new AbortController();
    const cacheKey = 'portfolio-public-posts-v2';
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
      }).catch(() => { if (!controller.signal.aborted) setPosts(null); });
    return () => controller.abort();
  }, []);
  return posts;
}
function BlogSkeleton() {
  return <div className="blog-skeleton" role="status" aria-label="Loading posts" aria-busy="true">
    <div className="skeleton-feature"><div><i /><i /><i /></div><b /></div>
    <div className="skeleton-grid">{[0,1,2].map(n => <div key={n}><b /><i /><i /></div>)}</div>
  </div>;
}
export function LiveBlog({ locale, children }: { locale: Locale; children: ReactNode }) {
  const posts = usePublished();
  if (posts === undefined) return <BlogSkeleton />;
  if (!posts) return children;
  const entries = posts.flatMap(post => {
    const copy = post.translations[locale] || post.translations['pt-BR'];
    return copy ? [{ ...copy, slug: post.slug, cover: post.cover_url, reactions: post.reactions, lang: post.translations[locale] ? locale : 'pt-BR' }] : [];
  });
  const e = editorial(locale);
  const href = (slug: string) => '/' + locale + '/blog/read/?slug=' + encodeURIComponent(slug);
  const minutes = (body: string) => Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 220));
  const [featured, ...archive] = entries;
  return <>
    {featured && <div lang={featured.lang}><JournalFeature title={featured.title} description={featured.description}
      href={href(featured.slug)} label={e[8]} meta={minutes(featured.body) + ' ' + e[12]} cover={featured.cover}
      reactions={<ReactionSummary counts={featured.reactions} locale={locale} />} /></div>}
    {archive.length > 0 && <div className="journal-heading"><h2>{e[7]}</h2></div>}
    <div className="blog-index blog-grid">{archive.map(post => <article className={'card blog-entry blog-entry--compact blog-card' + (post.cover ? '' : ' blog-card--text')} key={post.slug} lang={post.lang}>
      {post.cover && <PostBackdrop url={post.cover} />}
      <div>{post.cover && <p className="journal-meta">{minutes(post.body)} {e[12]}</p>}
        <h3><Link href={href(post.slug)}>{post.title} {post.cover && <Icon name="arrow_outward" />}</Link></h3>
        <p>{post.description}</p><ReactionSummary counts={post.reactions} locale={locale} /></div>
    </article>)}</div>
  </>;
}
export function LiveArticle({ locale, slug, children }: { locale: Locale; slug?: string; children?: ReactNode }) {
  const posts = usePublished();
  const [requested, setRequested] = useState(slug || '');
  useEffect(() => { if (!slug) setRequested(new URLSearchParams(location.search).get('slug') || ''); }, [slug]);
  const post = posts?.find(p => p.slug === requested);
  const copy = post && (post.translations[locale] || post.translations['pt-BR']);
  if (posts === undefined) return <BlogSkeleton />;
  if (!copy) return children || <p><Link href={'/' + locale + '/blog/'}>← Blog</Link></p>;
  return <article className="article journal-article">
    <ArticleOpening cover={post?.cover_url} backHref={'/' + locale + '/blog/'} backLabel={translate(locale, "menu.blog")}
      title={copy.title} summary={copy.description === copy.body.trim().split(/\n\s*\n/)[0]?.trim() ? undefined : copy.description}
      meta={<>Wellington do Nascimento · {Math.max(1, Math.ceil(copy.body.trim().split(/\s+/).length / 220))} {editorial(locale)[12]}</>} />
    <div className="article-prose"><Markdown skipHtml remarkPlugins={[remarkGfm]} components={{ img: ({src,alt}) => {
      const url = typeof src === 'string' ? src : '';
      const match = url.match(/^(.*\/media\/[a-f0-9]{64})\/(480|960|1600)$/);
      const sizes = match ? [480,960,1600].filter(n => n <= Number(match[2])) : [];
      return <img src={url} alt={alt || ''} loading="lazy" decoding="async"
        srcSet={match ? sizes.map(n => match[1] + '/' + n + ' ' + n + 'w').join(', ') : undefined}
        sizes="(max-width: 700px) 92vw, 68ch" />;
    } }}>{copy.body}</Markdown></div>
    {post && <PostReactions key={post.slug} slug={post.slug} locale={locale} initial={post.reactions} />}
  </article>;
}
