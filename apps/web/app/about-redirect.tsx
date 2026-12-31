'use client';

import { useEffect } from 'react';
import type { Locale } from '../content';

export function AboutRedirect({ locale }: { locale: Locale }) {
  useEffect(() => { window.location.replace('/' + locale + '/#sobre-mim'); }, [locale]);
  return <a href={'/' + locale + '/#sobre-mim'}>Wellington do Nascimento →</a>;
}
