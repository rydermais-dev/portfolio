'use client';

import { useEffect, useRef, useState } from 'react';

type TurnstileApi = {
  render: (element: HTMLElement, options: {
    sitekey: string; action: string; theme: string; size: string;
    callback: (token: string) => void; 'expired-callback': () => void;
    'error-callback': () => void;
  }) => string;
  remove: (id: string) => void;
};
declare global { interface Window { turnstile?: TurnstileApi } }

const siteKey = process.env.NODE_ENV === 'development'
  ? process.env.NEXT_PUBLIC_DEV_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'
  : process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const scriptUrl = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const callback = useRef(onToken);
  const [failed, setFailed] = useState(false);
  useEffect(() => { callback.current = onToken; }, [onToken]);
  useEffect(() => {
    if (!siteKey || !container.current) return;
    let id: string | undefined;
    let disposed = false;
    const render = () => {
      if (disposed || !container.current || !window.turnstile || id) return;
      try {
        id = window.turnstile.render(container.current, {
          sitekey: siteKey, action: 'editorial_login', theme: 'auto', size: 'flexible',
          callback: token => { setFailed(false); callback.current(token); },
          'expired-callback': () => callback.current(''),
          'error-callback': () => { callback.current(''); setFailed(true); },
        });
      } catch { setFailed(true); }
    };
    const error = () => { if (!disposed) { callback.current(''); setFailed(true); } };
    let script = document.querySelector<HTMLScriptElement>('script[data-editor-turnstile]');
    if (window.turnstile) render();
    else {
      if (!script) {
        script = document.createElement('script');
        script.src = scriptUrl; script.async = true; script.dataset.editorTurnstile = 'true';
        document.head.appendChild(script);
      }
      script.addEventListener('load', render);
      script.addEventListener('error', error);
    }
    return () => {
      disposed = true;
      script?.removeEventListener('load', render);
      script?.removeEventListener('error', error);
      if (id) window.turnstile?.remove(id);
    };
  }, []);
  if (!siteKey || failed) return <p className="admin-message" role="alert">Verificação de segurança indisponível. Recarregue a página para tentar novamente.</p>;
  return <div className="admin-verification" ref={container} aria-label="Verificação de segurança" />;
}
