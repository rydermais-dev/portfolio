'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useRef } from 'react';
import type { Locale } from '../content';

export function FooterName({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const router = useRouter();
  const clicks = useRef({ count: 0, time: 0 });
  if (pathname.replace(/\/$/, '') !== '/' + locale + '/blog') return <span>Wellington do Nascimento</span>;
  return <span>Wellington <span onClick={() => {
    const now = Date.now();
    clicks.current = { count: now - clicks.current.time < 650 ? clicks.current.count + 1 : 1, time: now };
    if (clicks.current.count === 3) {
      clicks.current.count = 0;
      router.push('/' + locale + '/admin/');
    }
  }}>do</span> Nascimento</span>;
}
