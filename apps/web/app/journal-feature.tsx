'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Icon } from './material-icon';
import { JournalArtwork } from './journal-artwork';

export function PostCover({ url, eager = false, onError }: { url?: string; eager?: boolean; onError?: () => void }) {
  if (!url) return null;
  const match = url.match(/^(.*\/media\/[a-f0-9]{64})\/(480|960|1600)$/);
  const sizes = match ? [480,960,1600].filter(n => n <= Number(match[2])) : [];
  return <div className="post-cover">
    <img className="post-cover-image" src={url} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" onError={onError}
      srcSet={match ? sizes.map(n => match[1] + '/' + n + ' ' + n + 'w').join(', ') : undefined}
      sizes="(max-width: 700px) 92vw, 45vw" />
  </div>;
}

function artworkSeed(href: string) {
  const url = new URL(href, 'https://portfolio.invalid');
  return url.searchParams.get('slug') || url.pathname.split('/').filter(Boolean).at(-1) || href;
}

function JournalMedia({ cover, seed, eager = false }: { cover?: string; seed: string; eager?: boolean }) {
  const [failed, setFailed] = useState<string>();
  return cover && failed !== cover
    ? <PostCover url={cover} eager={eager} onError={() => setFailed(cover)} />
    : <JournalArtwork seed={seed} />;
}

export function JournalFeature({ title, description, href, label, meta, cover, reactions }: {
  title: string; description: string; href: string; label: string; meta?: string; cover?: string; reactions?: ReactNode;
}) {
  return <article className="journal-feature journal-feature--editorial">
    <Link href={href} className="journal-feature-media" tabIndex={-1} aria-hidden="true"><JournalMedia cover={cover} seed={artworkSeed(href)} eager /></Link>
    <div className="journal-feature-copy">
      {meta && <p className="journal-meta">{meta}</p>}
      <h2><Link href={href}>{title}</Link></h2>
      <p className="journal-feature-description">{description}</p>
      <div className="journal-feature-actions">
        <Link className="ui-button ui-button--outline" href={href}>{label} <Icon name="arrow_outward" /></Link>
        {reactions}
      </div>
    </div>
  </article>;
}

export function JournalCard({ title, description, href, cover, meta, reactions }: {
  title: string; description: string; href: string; cover?: string; meta?: string; reactions?: ReactNode;
}) {
  return <article className="journal-card journal-card--editorial">
    <Link className="journal-card-media" href={href} tabIndex={-1} aria-hidden="true"><JournalMedia cover={cover} seed={artworkSeed(href)} /></Link>
    <div className="journal-card-copy">
      {meta && <p className="journal-meta">{meta}</p>}
      <h3><Link href={href}>{title}</Link></h3>
      <p className="journal-card-description">{description}</p>
      {reactions}
    </div>
  </article>;
}

type ArchiveEntry = { title: string; description: string; href: string; cover?: string; meta?: string; reactions?: ReactNode; lang?: string };
export function JournalArchive({ entries }: { entries: ArchiveEntry[] }) {
  return <div className="journal-archive">{entries.map(({ lang, ...entry }) =>
    <div key={entry.href} lang={lang} className="journal-archive-item"><JournalCard {...entry} /></div>
  )}</div>;
}

export function JournalMasthead({ title, description, label }: { title: string; description: string; label: string }) {
  return <header className="journal-masthead journal-masthead--editorial">
    <div className="journal-section-label"><Icon name="auto_stories" /> {label}</div>
    <h1>{title}</h1>
    <p>{description}</p>
  </header>;
}
