'use client';

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { Locale } from '../content';
import { contentApi } from './editorial-live';

const kinds = ['like','useful','insightful','exciting','love','laugh','wow','brilliant','curious'] as const;
type Kind = typeof kinds[number];
const trayKinds: Kind[] = ['like','love','brilliant','useful','insightful','exciting','laugh','wow','curious'];
type Counts = Record<string, number>;
type ReactionState = { counts: Counts; kind: Kind | null };
function ReactionIcon({ kind }: { kind: Kind }) {
  return <img className="reaction-art" src={'/images/reactions/' + kind + '.svg'} width="32" height="32" alt="" aria-hidden="true" draggable={false} />;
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
const expressiveLabels: Record<Locale, string[]> = {
  'pt-BR':['Amei','Divertido','Surpreendente'], 'pt-PT':['Adorei','Divertido','Surpreendente'],
  en:['Love','Funny','Wow'], es:['Me encanta','Divertido','Sorprendente'],
  de:['Liebe es','Lustig','Wow'], fr:['J’adore','Drôle','Waouh'],
  'ja-JP':['大好き','面白い','びっくり'], ko:['최고예요','재미있어요','놀라워요'], ru:['Люблю','Смешно','Удивительно']
};
const reactLabels: Record<Locale, string> = {
  'pt-BR':'Reagir', 'pt-PT':'Reagir', en:'React', es:'Reaccionar', de:'Reagieren', fr:'Réagir',
  'ja-JP':'リアクション', ko:'반응하기', ru:'Реагировать'
};
const addedLabels: Record<Locale, [string, string]> = {
  'pt-BR':['Genial','Curioso'], 'pt-PT':['Genial','Curioso'], en:['Brilliant','Curious'], es:['Brillante','Curioso'],
  de:['Genial','Neugierig'], fr:['Génial','Curieux'], 'ja-JP':['素晴らしい','興味深い'], ko:['기발해요','궁금해요'], ru:['Гениально','Любопытно']
};
function kindLabel(kind: Kind, locale: Locale) {
  if (kind === 'brilliant' || kind === 'curious') return addedLabels[locale][kind === 'brilliant' ? 0 : 1];
  const index = kinds.indexOf(kind);
  return index < 4 ? labels[locale][index] : expressiveLabels[locale][index - 4];
}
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
  const format = new Intl.NumberFormat(locale);
  const all = kinds.filter(k => (counts?.[k] || 0) > 0);
  const detail = all.map(k => `${kindLabel(k, locale)} ${format.format(counts![k])}`).join(', ');
  const total = all.reduce((sum, k) => sum + counts![k], 0);
  return <div className="reaction-summary" title={detail}>
    <span className="reaction-stack" aria-hidden="true">{top.length ? top.map(k => <i className={'reaction-bubble reaction-' + k} key={k}><ReactionIcon kind={k} /></i>) :
      <svg className="reaction-empty" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20.8 8.7c0 4.2-5.2 8.1-8.8 11-3.6-2.9-8.8-6.8-8.8-11a4.9 4.9 0 0 1 8.8-3 4.9 4.9 0 0 1 8.8 3Z" /></svg>}</span>
    <span className="reaction-total" aria-hidden="true">{format.format(total)}</span>
    <span className="sr-only">{labels[locale][4]} · {detail || format.format(0)}</span>
  </div>;
}

type Widget = { render: (el: HTMLElement, options: Record<string, unknown>) => string; remove: (id: string) => void };
function turnstile() { return (window as unknown as { turnstile?: Widget }).turnstile; }
const siteKey = process.env.NODE_ENV === 'development'
  ? process.env.NEXT_PUBLIC_DEV_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'
  : process.env.NEXT_PUBLIC_REACTIONS_TURNSTILE_SITE_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

function Challenge({ locale, onResult }: { locale: Locale; onResult: (token: string | null, failed?: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const result = useRef(onResult); result.current = onResult;
  const text = labels[locale];
  useEffect(() => {
    let disposed = false, widget: string | undefined;
    const d = dialog.current;
    if (!d || !siteKey) { result.current(null, true); return; }
    const previousFocus = document.activeElement as HTMLElement | null;
    d.show();
    previousFocus?.focus();
    const fail = () => { if (!disposed) result.current(null, true); };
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
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<Kind | null>(null);
  const picker = useRef<HTMLDivElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const press = useRef<{ x: number; y: number; held: boolean } | null>(null);
  const suppressClick = useRef(false);
  const pendingFocus = useRef<number | null>(null);
  function clearTimer() { if (timer.current) clearTimeout(timer.current); timer.current = null; }
  function close() { clearTimer(); setOpen(false); setActive(null); }
  function select(kind: Kind) {
    close();
    if (state.kind !== kind && !busy) { setError(false); setChoice(kind); }
  }
  useLayoutEffect(() => {
    if (!open) return;
    const position = () => {
      const panel = popover.current, button = trigger.current;
      if (!panel || !button) return;
      const rect = button.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const width = panel.offsetWidth;
      const left = Math.max(12, Math.min(window.innerWidth - width - 12, center - width / 2));
      panel.style.setProperty('--reaction-shift', (left + width / 2 - center) + 'px');
    };
    position();
    const observer = new ResizeObserver(position);
    if (popover.current) observer.observe(popover.current);
    if (trigger.current) observer.observe(trigger.current);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, { passive:true, capture:true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    if (pendingFocus.current !== null) {
      const buttons = picker.current?.querySelectorAll<HTMLButtonElement>('[data-reaction]');
      buttons?.[pendingFocus.current]?.focus(); pendingFocus.current = null;
    }
    const outside = (e: PointerEvent) => { if (!picker.current?.contains(e.target as Node)) close(); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  function touchStart(e: ReactPointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
    clearTimer(); suppressClick.current = false;
    press.current = { x:e.clientX, y:e.clientY, held:false };
    e.currentTarget.setPointerCapture(e.pointerId);
    timer.current = setTimeout(() => {
      if (press.current) { press.current.held = true; setOpen(true); }
    }, 350);
  }
  function touchMove(e: ReactPointerEvent<HTMLButtonElement>) {
    const p = press.current; if (!p) return;
    if (!p.held && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12) { clearTimer(); return; }
    if (p.held) {
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-reaction]');
      setActive(hit && picker.current?.contains(hit) ? hit.dataset.reaction as Kind : null);
    }
  }
  function touchEnd(e: ReactPointerEvent<HTMLButtonElement>, cancelled = false) {
    const p = press.current; if (!p) return;
    clearTimer(); press.current = null;
    if (p.held) {
      suppressClick.current = true;
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-reaction]');
      if (!cancelled && hit && picker.current?.contains(hit)) select(hit.dataset.reaction as Kind);
    }
    if (cancelled) { suppressClick.current = true; close(); }
  }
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
  async function complete(token: string | null, failed = false) {
    const kind = choice; setChoice(null);
    if (!token || !kind) { setError(failed); return; }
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
    {trayKinds.map(kind => <link key={kind} rel="preload" as="image" href={'/images/reactions/' + kind + '.svg'} />)}
    <h2 className="sr-only">{text[4]}</h2>
    <div className="reaction-picker" ref={picker}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close(); }}
      onPointerEnter={e => { if (e.pointerType === 'mouse') { clearTimer(); timer.current = setTimeout(() => setOpen(true), 180); } }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') { clearTimer(); timer.current = setTimeout(close, 250); } }}
      onKeyDown={e => {
        if (e.key === 'Escape') { close(); trigger.current?.focus(); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const buttons = Array.from(picker.current?.querySelectorAll<HTMLButtonElement>('[data-reaction]') || []);
          const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
          if (!open) { pendingFocus.current = e.key === 'ArrowRight' ? 0 : trayKinds.length - 1; setOpen(true); }
          else buttons[index < 0 ? (e.key === 'ArrowRight' ? 0 : buttons.length - 1) : (index + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length]?.focus();
        }
      }}>
      <button ref={trigger} type="button" className="reaction-trigger" aria-expanded={open}
        aria-label={text[4]} disabled={busy || !!choice}
        onPointerDown={touchStart} onPointerMove={touchMove} onPointerUp={e => touchEnd(e)}
        onPointerCancel={e => touchEnd(e, true)}
        onContextMenu={e => e.preventDefault()}
        onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } clearTimer(); setOpen(true); }}>
        <span className={'reaction-bubble reaction-' + (state.kind || 'neutral')}>
          {state.kind ? <ReactionIcon kind={state.kind} /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M20 11a8 8 0 1 1-4-7M19 2v6m-3-3h6" /></svg>}
        </span>
        {state.kind ? kindLabel(state.kind, locale) : reactLabels[locale]}
      </button>
      <div ref={popover} className={'reaction-popover' + (open ? ' is-open' : '')} aria-hidden={!open} inert={!open}>
        {active && <span className="reaction-tray-label" aria-hidden="true">{kindLabel(active, locale)}</span>}
        <div className="reaction-options" role="group" aria-label={text[4]}>
        {trayKinds.map(kind => <button type="button" key={kind} data-reaction={kind}
          aria-label={kindLabel(kind, locale)} aria-pressed={state.kind === kind}
          className={active === kind ? 'reaction-active' : ''}
          onPointerEnter={e => { if (e.pointerType === 'mouse') setActive(kind); }}
          onPointerLeave={e => { if (e.pointerType === 'mouse') setActive(null); }}
          onFocus={() => setActive(kind)} onBlur={() => setActive(null)}
          onClick={() => { select(kind); trigger.current?.focus(); }}>
          <span className={'reaction-bubble reaction-' + kind}><ReactionIcon kind={kind} /></span>
        </button>)}
      </div></div>
    </div>
    <ReactionSummary counts={state.counts} locale={locale} />
    {busy && <p role="status">{text[5]}</p>}
    {error && <p role="alert">{text[8]}</p>}
    {choice && <Challenge locale={locale} onResult={(token, failed) => void complete(token, failed)} />}
  </section>;
}
