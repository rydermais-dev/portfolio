'use client';

import { useEffect, useRef, useState } from 'react';

type Tone = 'success' | 'error' | 'info';
type Notice = { id: number; tone: Tone; message: string };
const eventName = 'portfolio:cms-alert';

export function cmsAlert(message: string, tone: Tone = 'info') {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(eventName, { detail: { message, tone } }));
}

export function CmsAlertObserver() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const sequence = useRef(0);
  useEffect(() => {
    const receive = (event: Event) => {
      const { message, tone } = (event as CustomEvent<{ message: string; tone: Tone }>).detail;
      const notice = { id: ++sequence.current, message, tone };
      setNotices(old => [...old.slice(-3), notice]);
    };
    window.addEventListener(eventName, receive);
    return () => window.removeEventListener(eventName, receive);
  }, []);
  useEffect(() => {
    if (!notices.length) return;
    const first = notices[0];
    const timer = window.setTimeout(() => setNotices(old => old.filter(n => n.id !== first.id)), first.tone === 'error' ? 12000 : 6000);
    return () => window.clearTimeout(timer);
  }, [notices]);
  return <div className="cms cms-alert-stack" aria-label="Notificações">
    {notices.map(n => <div key={n.id} className={'cms-alert cms-alert-' + n.tone} role={n.tone === 'error' ? 'alert' : 'status'}>
      <span>{n.message}</span><button type="button" aria-label="Fechar notificação" onClick={() => setNotices(old => old.filter(item => item.id !== n.id))}>×</button>
    </div>)}
  </div>;
}
