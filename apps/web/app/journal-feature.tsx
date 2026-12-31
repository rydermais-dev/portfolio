'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icon } from './material-icon';
import type { ReactNode } from 'react';

export function PostCover({ url, eager = false, onError }: { url?: string; eager?: boolean; onError?: () => void }) {
  if (!url) return null;
  const match = url.match(/^(.*\/media\/[a-f0-9]{64})\/(480|960|1600)$/);
  const sizes = match ? [480,960,1600].filter(n => n <= Number(match[2])) : [];
  return <div className="post-cover">
    <img className="post-cover-image" src={url} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" onError={onError}
    srcSet={match ? sizes.map(n => match[1] + '/' + n + ' ' + n + 'w').join(', ') : undefined}
    sizes="(max-width: 700px) 92vw, 45vw" /></div>;
}

export function JournalFeature({ title, description, href, label, meta, cover, reactions }: {
  title: string; description: string; href: string; label: string; meta?: string; cover?: string; reactions?: ReactNode;
}) {
  const [failed, setFailed] = useState<string>();
  const visible = Boolean(cover && failed !== cover);
  return <article className={'journal-feature' + (visible ? ' journal-feature--cover' : ' journal-feature--text')}>
    {visible && <Link href={href} className="journal-feature-media" tabIndex={-1} aria-hidden="true"><PostCover url={cover} eager onError={() => setFailed(cover)} /></Link>}
    <div className="journal-feature-copy">
      {visible && meta && <p className="journal-meta">{meta}</p>}
      <h2><Link href={href}>{title}</Link></h2>
      <p>{description}</p>
    {visible && reactions}
      {visible && <Link className="ui-button ui-button--outline" href={href}>{label} <Icon name="arrow_outward" /></Link>}
    </div>

  </article>;
}

export function JournalCard({ title, description, href, cover, meta, reactions, onCoverError }: {
  title: string; description: string; href: string; cover?: string; meta?: string; reactions?: ReactNode; onCoverError?: () => void;
}) {
  const [failed, setFailed] = useState<string>();
  const visible = Boolean(cover && failed !== cover);
  return <article className={'journal-card' + (visible ? ' journal-card--cover' : ' journal-card--text')}>
    {visible && <Link className="journal-card-media" href={href} tabIndex={-1} aria-hidden="true"><PostCover url={cover} onError={() => { setFailed(cover); onCoverError?.(); }} /></Link>}
    <div className="journal-card-copy">
      {visible && meta && <p className="journal-meta">{meta}</p>}
      <h3><Link href={href}>{title}</Link></h3>
      <p>{description}</p>
      {visible && reactions}
    </div>
  </article>;
}

type ArchiveEntry = { title: string; description: string; href: string; cover?: string; meta?: string; reactions?: ReactNode; lang?: string };

export function JournalArchive({ entries }: { entries: ArchiveEntry[] }) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const groups: ArchiveEntry[][] = [];
  for (const original of entries) {
    const entry = original.cover && failed.has(original.cover) ? { ...original, cover:undefined } : original;
    const last = groups[groups.length - 1];
    if (last && Boolean(last[0].cover) === Boolean(entry.cover)) last.push(entry);
    else groups.push([entry]);
  }
  return <div className="journal-archive">{groups.map(group =>
    <div key={group[0].href} className={'journal-archive-group ' + (group[0].cover ? 'journal-archive-group--media' : 'journal-archive-group--text') + (groups.length > 1 && group.length === 1 && group[0].cover ? ' journal-archive-group--single' : '')}>
      {group.map(({ lang, ...entry }) => <div key={entry.href} lang={lang} className="journal-archive-item"><JournalCard {...entry}
        onCoverError={() => { const url = entry.cover; if (url) setFailed(previous => new Set(previous).add(url)); }} /></div>)}
    </div>)}
  </div>;
}

export function JournalMasthead({ title, description }: { title: string; description: string }) {
  return (
    <header className="journal-masthead journal-masthead--illustrated">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="journal-feature-art" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </header>
  );
}
