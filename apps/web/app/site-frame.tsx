'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

export function SiteFrame({ header, footer, children }: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = /^\/[^/]+\/admin(?:\/|$)/.test(pathname);
  if (isAdmin) return <main id="content" className="admin-shell-main">{children}</main>;
  return <>
    {header}
    <div className="contact-footer-flow">
      <main id="content">{children}</main>
      {footer}
    </div>
  </>;
}
