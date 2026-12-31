'use client';

import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../content';
import { contentApi } from './editorial-live';

const kinds = ['like','useful','insightful','exciting'] as const;
type Kind = typeof kinds[number];
type Counts = Record<string, number>;
type ReactionState = { counts: Counts; kind: Kind | null };
const paths: Record<Kind, string> = {
  like:'M20.8 8.6c0 4.1-5.8 8.5-8.8 10.4-3-1.9-8.8-6.3-8.8-10.4a4.6 4.6 0 0 1 8.8-1.8 4.6 4.6 0 0 1 8.8 1.8Z',
  useful:'M9 18h6m-5 3h4m-5-6c0-2.2-3-3.5-3-7a6 6 0 0 1 12 0c0 3.5-3 4.8-3 7Z',
  insightful:'M12 2 14.5 8.5 21 11l-6.5 2.5L12 20l-2.5-6.5L3 11l6.5-2.5Z',
  exciting:'M14 4c3-1.4 5.2-1 6-1 .1 1 .4 3.4-1 6-1.8 3.8-5.3 6.3-8.5 8l-4.5-4.5C7.7 9.3 10.2 5.8 14 4Zm-7.5 9L3 14l3 2m4.5 1L9 21l4-3m2-9 2 2'
};
function ReactionIcon({ kind }: { kind: Kind }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[kind]} /></svg>;
}
const labels: Record<Locale, string[]> = {
  'pt-BR':['Gostei','Útil','Inspirador','Empolgante','Reaja ao artigo','Verificando…','Verificação de segurança','Cancelar','Não foi possível registrar sua reação. Tente novamente.'],
  'pt-PT':['Gostei','Útil','Inspirador','Entusiasmante','Reagir ao artigo','A verificar…','Verificação de segurança','Cancelar','Não foi possível registar a reação. Tente novamente.'],
  en:['Liked','Useful','Inspiring','Exciting','React to this article','Verifying…','Security verification','Cancel','Could not save your reaction. Please try again.'],
  es:['Me gusta','Útil','Inspirador','Emocionante','Reacciona al artículo','Verificando…','Verificación de seguridad','Cancelar','No se pudo guardar tu reacción. Inténtalo de nuevo.'],
  de:['Gefällt mir','Hilfreich','Inspirierend','Spannend','Auf den Artikel reagieren','Wird geprüft…','Sicherheitsprüfung','Abbrechen','Die Reaktion konnte nicht gespeichert werden. Bitte erneut versuchen.'],
  fr:['Aimé','Utile','Inspirant','Passionnant','Réagir à cet article','Vérification…','Vérification de sécurité','Annuler','Impossible d’enregistrer votre réaction. Réessayez.'],
  'ja-JP':['いいね','役に立った','刺激的','ワクワク','記事にリアクション','確認中…','セキュリティ確認','キャンセル','リアクションを保存できませんでした。もう一度お試しください。'],
  ko:['좋아요','유용해요','영감을 줘요','흥미로워요','글에 반응하기','확인 중…','보안 확인','취소','반응을 저장하지 못했습니다. 다시 시도해 주세요.'],
  ru:['Нравится','Полезно','Вдохновляет','Увлекательно','Реакция на статью','Проверка…','Проверка безопасности','Отмена','Не удалось сохранить реакцию. Попробуйте снова.']
};
let temporaryVisitor = '';
function visitorId() {
  try {
    const stored = localStorage.getItem('portfolio-reader-id');
    if (stored && /^[a-f0-9]{64}$/.test(stored)) return stored;
    const id = Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2,'0')).join('');
    localStorage.setItem('portfolio-reader-id', id); return id;
  } catch {
    if (!temporaryVisitor) temporaryVisitor = Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2,'0')).join('');
    return temporaryVisitor;
  }
}
export function ReactionSummary({ counts, locale }: { counts?: Counts; locale: Locale }) {
  const top = kinds.filter(k => (counts?.[k] || 0) > 0).sort((a,b) => (counts?.[b] || 0) - (counts?.[a] || 0)).slice(0,3);
  if (!top.length) return null;
  return <div className="reaction-summary">{top.map(k => <span key={k} title={labels[locale][kinds.indexOf(k)]}>
    <i aria-hidden="true"><ReactionIcon kind={k} /></i> {new Intl.NumberFormat(locale).format(counts![k])}
    <span className="sr-only"> {labels[locale][kinds.indexOf(k)]}</span>
  </span>)}</div>;
}

type Widget = { render: (el: HTMLElement, options: Record<string, unknown>) => string; remove: (id: string) => void };
function turnstile() { return (window as unknown as { turnstile?: Widget }).turnstile; }
const siteKey = process.env.NODE_ENV === 'development'
  ? process.env.NEXT_PUBLIC_DEV_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'
  : process.env.NEXT_PUBLIC_REACTIONS_TURNSTILE_SITE_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

function Challenge({ locale, onResult }: { locale: Locale; onResult: (token: string | null) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const result = useRef(onResult); result.current = onResult;
  const text = labels[locale];
  useEffect(() => {
    let disposed = false, widget: string | undefined;
    const d = dialog.current;
    if (!d || !siteKey) { result.current(null); return; }
    d.show();
    const fail = () => { if (!disposed) result.current(null); };
    const render = () => {
      if (disposed || !container.current || !turnstile() || widget) return;
      try {
        widget = turnstile()!.render(container.current, {
          sitekey: siteKey, action: 'post_reaction', appearance: 'interaction-only', theme: 'auto',
          language: locale === 'pt-BR' ? 'pt-BR' : locale === 'pt-PT' ? 'pt' : locale,
          'before-interactive-callback': () => {
            if (!disposed && !d.matches(':modal')) { d.close(); d.showModal(); }
          },
          callback: (token: string) => { if (!disposed) result.current(token); },
          'error-callback': fail, 'expired-callback': fail, 'timeout-callback': fail
        });
      } catch { fail(); }
    };
    let script = document.querySelector<HTMLScriptElement>('script[src*="challenges.cloudflare.com/turnstile/v0/api.js"]');
    if (turnstile()) render();
    else {
      if (!script) {
        script = document.createElement('script'); script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true; document.head.appendChild(script);
      }
      script.addEventListener('load', render); script.addEventListener('error', fail);
    }
    const timeout = window.setTimeout(fail, 120000);
    return () => {
      disposed = true; window.clearTimeout(timeout);
      script?.removeEventListener('load', render); script?.removeEventListener('error', fail);
      if (widget) turnstile()?.remove(widget); d.close();
    };
  }, [locale]);
  return <dialog ref={dialog} className="reaction-challenge" onCancel={e => { e.preventDefault(); onResult(null); }}>
    <h2>{text[6]}</h2><div ref={container} /><button type="button" onClick={() => onResult(null)}>{text[7]}</button>
  </dialog>;
}

export function PostReactions({ slug, locale, initial }: { slug: string; locale: Locale; initial?: Counts }) {
  const [state, setState] = useState<ReactionState>({ counts: initial || {}, kind: null });
  const [choice, setChoice] = useState<Kind | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const text = labels[locale];
  const endpoint = contentApi + '/v1/posts/' + encodeURIComponent(slug) + '/reaction';
  useEffect(() => {
    if (!contentApi) return;
    const controller = new AbortController();
    fetch(endpoint + '/status', { method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({visitor:visitorId()}), signal:controller.signal })
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setState).catch(() => {});
    return () => controller.abort();
  }, [endpoint]);
  async function complete(token: string | null) {
    const kind = choice; setChoice(null);
    if (!token || !kind) { setError(true); return; }
    setBusy(true); setError(false);
    try {
      const r = await fetch(endpoint, { method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ visitor:visitorId(), kind, turnstile_token:token }) });
      if (!r.ok) throw new Error();
      setState(await r.json());
      try { localStorage.removeItem('portfolio-public-posts-v2'); } catch {}
    } catch { setError(true); }
    finally { setBusy(false); }
  }
  return <section className="post-reactions" aria-label={text[4]}>
    <h2>{text[4]}</h2>
    <div className="reaction-options">{kinds.map((kind, i) => <button type="button" key={kind}
      aria-pressed={state.kind === kind} disabled={busy || !!choice} onClick={() => {
        if (state.kind !== kind) { setError(false); setChoice(kind); }
      }}><span className="reaction-symbol"><ReactionIcon kind={kind} /></span>
      <span>{text[i]}</span><small>{new Intl.NumberFormat(locale).format(state.counts[kind] || 0)}</small>
    </button>)}</div>
    {busy && <p role="status">{text[5]}</p>}
    {error && <p role="alert">{text[8]}</p>}
    {choice && <Challenge locale={locale} onResult={token => void complete(token)} />}
  </section>;
}
