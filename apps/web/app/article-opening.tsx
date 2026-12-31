'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from './material-icon';

export function ArticleOpening({ cover, backHref, backLabel, title, summary, meta }: {
  cover?: string; backHref: string; backLabel: string; title: string; summary?: string; meta: ReactNode;
}) {
  const [failed, setFailed] = useState<string>();
  const hasCover = Boolean(cover && failed !== cover);
  const match = cover?.match(/^(.*\/media\/[a-f0-9]{64})\/(480|960|1600)$/);
  const srcSet = match ? [480,960,1600].filter(n => n <= Number(match[2])).map(n => match[1] + '/' + n + ' ' + n + 'w').join(', ') : undefined;
  return <div className={'article-opening' + (hasCover ? ' article-opening--cover' : '')}>
    {hasCover && <div className="article-opening-wash" aria-hidden="true"><img src={cover} srcSet={srcSet} sizes="100vw" alt="" /></div>}
    <div className="article-opening-inner">
      <Link className="article-back" href={backHref}><Icon name="arrow_back" /> {backLabel}</Link>
      <header className="article-opening-copy">
        <h1>{title}</h1>
        {summary && <p className="article-summary">{summary}</p>}
        <div className="journal-meta">{meta}</div>
      </header>
      {hasCover && <div className="article-opening-cover">
        <img src={cover} srcSet={srcSet} sizes="(max-width: 899px) 100vw, 580px" alt="" fetchPriority="high"
          onError={() => setFailed(cover)} />
      </div>}
    </div>
  </div>;
}
