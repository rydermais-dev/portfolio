import Link from 'next/link';
import { Icon } from './material-icon';

export function JournalFeature({ title, description, href, label, meta }: {
  title: string; description: string; href: string; label: string; meta?: string;
}) {
  return <article className="journal-feature">
    <div className="journal-feature-copy">
      {meta && <p className="journal-meta">{meta}</p>}
      <h2><Link href={href}>{title}</Link></h2>
      <p>{description}</p>
      <Link className="ui-button ui-button--outline" href={href}>{label} <Icon name="arrow_outward" /></Link>
    </div>
    <div className="journal-feature-art" aria-hidden="true"><span /><span /><span /></div>
  </article>;
}
