'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Icon } from './material-icon';
import { JournalArtwork } from './journal-artwork';

export function ArticleOpening({ cover, backHref, backLabel, title, summary, meta, artworkSeed }: {
  cover?: string; artworkSeed?: string; backHref: string; backLabel: string; title: string; summary?: string; meta: ReactNode;
}) {
  const [failed, setFailed] = useState<string>();
  const hasCover = Boolean(cover && failed !== cover);
  const match = cover?.match(/^(.*\/media\/[a-f0-9]{64})\/(480|960|1600)$/);
  const srcSet = match ? [480,960,1600].filter(n => n <= Number(match[2])).map(n => match[1] + '/' + n + ' ' + n + 'w').join(', ') : undefined;
  return <div className="article-opening article-opening--editorial">
    {hasCover && <div className="article-editorial-wash" aria-hidden="true"><img src={cover} alt="" /></div>}
    <Link className="article-back" href={backHref}><Icon name="arrow_back" /> {backLabel}</Link>
    <div className="article-opening-grid">
      <header className="article-opening-copy">

        <h1>{title}</h1>
        {summary && <p className="article-summary">{summary}</p>}
        <div className="journal-meta">{meta}</div>
      </header>
      <div className="article-opening-media">
        {hasCover ? <img src={cover} srcSet={srcSet} sizes="(max-width: 899px) 92vw, 40vw" alt="" fetchPriority="high"
          onError={() => setFailed(cover)} /> : <JournalArtwork seed={artworkSeed || title} />}
      </div>
    </div>
  </div>;
}
