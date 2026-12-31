import Link from 'next/link';
import { Icon } from './material-icon';
import type { ReactNode } from 'react';

export function PostBackdrop({ url }: { url: string }) {
  return <div className="post-backdrop" aria-hidden="true">
    <img src={url} alt="" loading="lazy" decoding="async" />
  </div>;
}

export function PostCover({ url, eager = false }: { url?: string; eager?: boolean }) {
  if (!url) return null;
  const match = url.match(/^(.*\/media\/[a-f0-9]{64})\/(480|960|1600)$/);
  const sizes = match ? [480,960,1600].filter(n => n <= Number(match[2])) : [];
  return <div className="post-cover">
    <img className="post-cover-backdrop" src={url} alt="" aria-hidden="true" loading={eager ? 'eager' : 'lazy'} />
    <img className="post-cover-image" src={url} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async"
    srcSet={match ? sizes.map(n => match[1] + '/' + n + ' ' + n + 'w').join(', ') : undefined}
    sizes="(max-width: 700px) 92vw, 45vw" /></div>;
}

export function JournalFeature({ title, description, href, label, meta, cover, reactions }: {
  title: string; description: string; href: string; label: string; meta?: string; cover?: string; reactions?: ReactNode;
}) {
  return <article className={'journal-feature' + (cover ? ' journal-feature--cover' : ' journal-feature--text')}>
    {cover && <PostBackdrop url={cover} />}
    <div className="journal-feature-copy">
      {cover && meta && <p className="journal-meta">{meta}</p>}
      <h2><Link href={href}>{title}</Link></h2>
      <p>{description}</p>
      {reactions}
      {cover && <Link className="ui-button ui-button--outline" href={href}>{label} <Icon name="arrow_outward" /></Link>}
    </div>

  </article>;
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
