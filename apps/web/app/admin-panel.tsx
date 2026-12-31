'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { contentApi, type EditorialPost, type PostText } from './editorial-live';
import type { Locale } from '../content';
import { Icon } from './material-icon';
import { Turnstile } from './turnstile';
import { RichEditor } from './rich-editor';

const locales: Locale[] = ['pt-BR','pt-PT','en','es','de','fr','ja-JP','ko','ru'];
const blank = (): PostText => ({ title: '', description: '', body: '' });
const emptyPost = (): EditorialPost => ({ slug: '', published: false, translations: { 'pt-BR': blank() } });

export function AdminPanel() {
  const [token, setToken] = useState('');
  const [posts, setPosts] = useState<EditorialPost[]>([]);
  const [post, setPost] = useState<EditorialPost>(emptyPost);
  const [existing, setExisting] = useState(false);
  const [editorVersion, setEditorVersion] = useState(0);
  const [locale, setLocale] = useState<Locale>('pt-BR');
  const [proposal, setProposal] = useState<PostText | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [aiToken, setAiToken] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [challenge, setChallenge] = useState('');
  const [challengeVersion, setChallengeVersion] = useState(0);
  useEffect(() => { setToken(sessionStorage.getItem('editor-session') || ''); }, []);
  async function request(path: string, method = 'GET', body?: unknown, session = token) {
    if (!contentApi) throw new Error('API indisponível.');
    const response = await fetch(contentApi + path, {
      method, headers: { 'Content-Type': 'application/json', ...(session ? { Authorization: 'Bearer ' + session } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }), signal: AbortSignal.timeout(65000)
    });
    if (!response.ok) {
      if (response.status === 401 && session) { sessionStorage.removeItem('editor-session'); setToken(''); }
      throw new Error(response.status === 401 ? 'Credenciais ou sessão inválidas.' :
        response.status === 403 ? 'Verificação de segurança inválida ou expirada. Tente novamente.' :
        response.status === 429 ? 'Muitas tentativas. Aguarde alguns minutos.' :
        response.status === 412 ? 'Cadastre o token DeepSeek primeiro.' : 'Falha na operação (' + response.status + ').');
    }
    return response.status === 204 ? null : response.json();
  }
  async function run(action: () => Promise<void>) {
    setBusy(true); setMessage('');
    try { await action(); } catch (error) { setMessage(error instanceof Error ? error.message : 'Falha na operação.'); }
    finally { setBusy(false); }
  }
  async function reload(session = token) { setPosts(await request('/admin/posts', 'GET', undefined, session)); }
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    fetch(contentApi + '/admin/posts', { headers: { Authorization: 'Bearer ' + token }, signal: controller.signal })
      .then(r => { if (r.status === 401) { sessionStorage.removeItem('editor-session'); setToken(''); } return r.ok ? r.json() : null; })
      .then(data => { if (Array.isArray(data)) setPosts(data); }).catch(() => {});
    return () => controller.abort();
  }, [token]);
  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge || busy) return;
    const form = new FormData(event.currentTarget);
    void run(async () => {
      try {
        const result = await request('/admin/login', 'POST', {
          username: form.get('username'), password: form.get('password'), turnstile_token: challenge
        }, '');
        sessionStorage.setItem('editor-session', result.token); setToken(result.token);
      } finally { setChallenge(''); setChallengeVersion(v => v + 1); }
    });
  }
  const copy = post.translations[locale] || blank();
  function edit(field: keyof PostText, value: string) {
    setProposal(null);
    setPost(p => ({ ...p, translations: { ...p.translations, [locale]: { ...(p.translations[locale] || blank()), [field]: value } } }));
  }
  function selectPost(p: EditorialPost) { setEditorVersion(v => v + 1); setPost(structuredClone(p)); setExisting(true); setLocale('pt-BR'); setProposal(null); }
  async function save() {
    await request(existing ? '/admin/posts/' + encodeURIComponent(post.slug) : '/admin/posts', existing ? 'PUT' : 'POST', post);
    localStorage.removeItem('portfolio-public-posts-v1');
    setExisting(true); await reload(); setMessage('Post salvo.');
  }
  return <section className="wrap section admin-panel">
    {token && <h1>Gestão editorial</h1>}
    {token && message && <p className="admin-message" role="status">{message}</p>}
    {!token ? <div className="admin-access">
      <div className="admin-access-art" aria-hidden="true">
        <div className="admin-art-brand">W<span>.</span></div>
        <div className="admin-art-stack"><div className="admin-art-sheet"><i /><i /><i /><b /><i /><i /></div></div>
        <div className="admin-art-caption">Portfolio <span> / </span> Editorial</div>
      </div>
      <div className="admin-access-content">
      <div className="admin-access-heading"><span className="admin-access-icon"><Icon name="work" /></span><p>Área restrita</p><h1>Gestão editorial</h1><span>Entre para escrever, revisar e publicar seus artigos.</span></div>
      {message && <p className="admin-message" role="alert">{message}</p>}
      <form onSubmit={login} className="admin-form">
      <label>Usuário<input name="username" autoComplete="username" placeholder="Seu usuário" maxLength={128} required /></label>
      <label>Senha<span className="admin-password"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Sua senha" maxLength={256} required />
        <button type="button" className="admin-password-toggle" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Ocultar' : 'Mostrar'}</button></span></label>
      <Turnstile key={challengeVersion} onToken={setChallenge} />
      <button className="admin-submit" disabled={busy || !challenge}>{busy ? 'Entrando…' : 'Entrar'} <Icon name="arrow_forward" /></button>
    </form></div></div> : <>
      <div className="admin-actions">
        <button onClick={() => { setEditorVersion(v => v + 1); setPost(emptyPost()); setExisting(false); setLocale('pt-BR'); setProposal(null); }}>Novo post</button>
        <button onClick={() => void run(async () => {
          try { await request('/admin/logout', 'POST'); } finally { sessionStorage.removeItem('editor-session'); setToken(''); }
        })}>Sair</button>
      </div>
      <div className="admin-columns">
        <aside><h2>Posts</h2>{posts.map(p => <button key={p.slug} aria-pressed={existing && post.slug === p.slug} onClick={() => selectPost(p)}>
          {p.translations['pt-BR']?.title || p.slug} · {p.published ? 'Publicado' : 'Rascunho'}
        </button>)}</aside>
        <div className="admin-form">
          <label>Identificador<input value={post.slug} disabled={existing} onChange={e => setPost({ ...post, slug: e.target.value })} placeholder="meu-artigo" /></label>
          <label>Idioma<select value={locale} onChange={e => { setLocale(e.target.value as Locale); setProposal(null); }}>
            {locales.map(l => <option key={l}>{l}</option>)}
          </select></label>
          <label>Título<input value={copy.title} onChange={e => edit('title', e.target.value)} /></label>
          <label>Resumo<input value={copy.description} onChange={e => edit('description', e.target.value)} /></label>
          <div className="rich-field"><span>Conteúdo</span><RichEditor key={editorVersion + ':' + locale} value={copy.body} token={token} onChange={v => edit('body', v)} /></div>
          {locale !== 'pt-BR' && <button disabled={busy} onClick={() => void run(async () => {
            setProposal(await request('/admin/translate', 'POST', { source: post.translations['pt-BR'], locale }));
          })}>Gerar tradução com DeepSeek</button>}
          {proposal && <div className="admin-form"><h3>Revisar tradução</h3>
            {(['title','description','body'] as const).map(field => <label key={field}>{field}
              <textarea rows={field === 'body' ? 12 : 2} value={proposal[field]} onChange={e => setProposal({ ...proposal, [field]: e.target.value })} />
            </label>)}
            <button onClick={() => { setEditorVersion(v => v + 1); setPost(p => ({ ...p, translations: { ...p.translations, [locale]: proposal } })); setProposal(null); }}>Confirmar tradução</button>
            <button onClick={() => setProposal(null)}>Descartar</button>
          </div>}
          <label><input type="checkbox" checked={post.published} onChange={e => setPost({ ...post, published: e.target.checked })} /> Publicado</label>
          <button disabled={busy || !!proposal} onClick={() => void run(save)}>Salvar post</button>
        </div>
      </div>
      <form className="admin-form" onSubmit={e => { e.preventDefault(); void run(async () => {
        await request('/admin/token', 'PUT', { token: aiToken }); setAiToken(''); setMessage('Token armazenado.');
      }); }}>
        <h2>Integração DeepSeek</h2>
        <label>Token da API<input type="password" autoComplete="off" value={aiToken} onChange={e => setAiToken(e.target.value)} required /></label>
        <button disabled={busy}>Salvar token</button>
      </form>
    </>}
  </section>;
}

