'use client';

import { useEffect, useState } from 'react';
import { withPortfolioSource } from './outbound-link';

type NewsItem = { slug: string; title: string; summary: string; url: string };

export function News() {
  const [entries, setEntries] = useState<NewsItem[]>([]);
  useEffect(() => {
    const request = new AbortController();
    const valid = (items: unknown): items is NewsItem[] => Array.isArray(items) && items.every(
      item => item && typeof item.slug === 'string' && typeof item.title === 'string' &&
        typeof item.summary === 'string' && typeof item.url === 'string' && /^https:\/\//i.test(item.url)
    );
    const load = (url: string) => fetch(url, { signal: request.signal })
      .then(response => { if (!response.ok) throw new Error('News unavailable'); return response.json(); })
      .then((items: unknown) => { if (!valid(items)) throw new Error('Invalid news'); return items; });
    load('/data/news.json')
      .then(setEntries)
      .catch(() => {});
    const proxy = process.env.NEXT_PUBLIC_CONTENT_API
      ? process.env.NEXT_PUBLIC_CONTENT_API.replace(/\/$/, '') + '/v1/snapshots/news'
      : process.env.NEXT_PUBLIC_NEWS_PROXY;
    if (proxy) load(proxy)
      .then(items => { if (!request.signal.aborted) setEntries(items); })
      .catch(() => {});
    return () => request.abort();
  }, []);

  if (!entries.length) return null;
  return <div className="cards section">{entries.map((item) => <article className="card" key={item.slug} lang="pt-BR">
    <h3><a href={withPortfolioSource(item.url)}>{item.title}</a></h3><p>{item.summary}</p>
  </article>)}</div>;
}
