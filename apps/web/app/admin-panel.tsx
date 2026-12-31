'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { contentApi, type EditorialPost, type PostText } from './editorial-live';
import type { Locale } from '../content';
import { Icon } from './material-icon';
import { Turnstile } from './turnstile';
import { RichEditor } from './rich-editor';
import { TranslationDialog } from './translation-dialog';
import { CmsAlertObserver, cmsAlert } from './cms-alerts';
import { CoverPicker } from './cover-picker';
import { GeminiSettings } from './gemini-settings';


const locales: Locale[] = ['pt-BR','pt-PT','en','es','de','fr','ja-JP','ko','ru'];
const blank = (): PostText => ({ title: '', description: '', body: '' });
const emptyPost = (): EditorialPost => ({ slug: '', published: false, translations: { 'pt-BR': blank() } });

export function AdminPanel() {
  return <><AdminWorkspace /><CmsAlertObserver /></>;
}

function AdminWorkspace() {
  const [view, setView] = useState<'posts' | 'editor' | 'settings'>('posts');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [manualSlug, setManualSlug] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const [token, setToken] = useState('');
  const [posts, setPosts] = useState<EditorialPost[]>([]);
  const [post, setPost] = useState<EditorialPost>(emptyPost);
  const [existing, setExisting] = useState(false);
  const [editorVersion, setEditorVersion] = useState(0);
  const [locale, setLocale] = useState<Locale>('pt-BR');
  const [translationOpen, setTranslationOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [aiToken, setAiToken] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [challenge, setChallenge] = useState('');
  const [challengeVersion, setChallengeVersion] = useState(0);
  useEffect(() => { setToken(sessionStorage.getItem('editor-session') || ''); }, []);
  async function request(path: string, method = 'GET', body?: unknown, session = token) {
    if (!contentApi) throw new Error('API indisponível.');
    let response: Response;
    try { response = await fetch(contentApi + path, {
      method, headers: { 'Content-Type': 'application/json', ...(session ? { Authorization: 'Bearer ' + session } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }), signal: AbortSignal.timeout(path === '/admin/automation/example' ? 240000 : 120000)
    }); } catch {
      throw new Error(process.env.NODE_ENV === 'development'
        ? 'API local indisponível. Execute ./scripts/dev-admin.ps1 e tente novamente.'
        : 'Não foi possível conectar à API. Tente novamente em instantes.');
    }
    if (!response.ok) {
      if (response.status === 401 && session) { sessionStorage.removeItem('editor-session'); setToken(''); }
      throw new Error(response.status === 401 ? (session ? 'Sessão expirada. Entre novamente.' : 'Usuário ou senha inválidos.') :
        response.status === 403 ? 'Verificação de segurança inválida ou expirada. Tente novamente.' :
        response.status === 400 || response.status === 422 ? 'Confira os campos e a estrutura dos dados enviados.' :
        response.status === 429 ? 'Muitas tentativas. Aguarde alguns minutos.' :
        response.status === 409 ? 'Já existe uma geração em andamento. Aguarde a conclusão.' :
        response.status === 502 ? 'O provedor não retornou uma resposta válida. Verifique a chave e o modelo.' :
        response.status === 412 ? 'Cadastre a chave do provedor de IA primeiro.' : 'Falha na operação (' + response.status + ').');
    }
    return response.status === 204 ? null : response.json();
  }
  async function run(action: () => Promise<void>) {
    setBusy(true); setMessage('');
    try { await action(); } catch (error) {
      cmsAlert(error instanceof Error ? error.message : 'Falha na operação.', 'error');
    }
    finally { setBusy(false); }
  }
  async function reload(session = token) { setPosts(await request('/admin/posts', 'GET', undefined, session)); }
  useEffect(() => {
    if (!token) return;
    setLoading(true); const controller = new AbortController();
    fetch(contentApi + '/admin/posts', { headers: { Authorization: 'Bearer ' + token }, signal: controller.signal })
      .then(r => { if (r.status === 401) { sessionStorage.removeItem('editor-session'); setToken(''); } if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { if (Array.isArray(data)) setPosts(data); }).catch(() => { if (!controller.signal.aborted) setMessage('Não foi possível carregar os posts. Recarregue a página.'); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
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
    setDirty(true);
    const generate = !existing && !manualSlug && field === 'title' && locale === 'pt-BR';
    setPost(p => ({ ...p,
      slug: generate ? value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
        .replace(/[^a-z0-9]+/g, '-').slice(0, 160).replace(/^-|-$/g, '') : p.slug,
      translations: { ...p.translations, [locale]: { ...(p.translations[locale] || blank()), [field]: value } } }));
  }
  function selectPost(p?: EditorialPost) { if (dirty && !window.confirm("Descartar alterações não salvas?")) return; setMessage(""); setManualSlug(false); setDirty(false); setView("editor"); setEditorVersion(v => v + 1); setPost(p ? structuredClone(p) : emptyPost()); setExisting(!!p); setLocale('pt-BR'); setTranslationOpen(false); }
  async function openGenerated(slug: string) {
    const fresh = await request('/admin/posts') as EditorialPost[];
    setPosts(fresh);
    const generated = fresh.find(p => p.slug === slug);
    if (!generated) throw new Error('Rascunho não encontrado. Atualize a lista de posts.');
    selectPost(generated);
  }
  async function save() {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug)) {
      throw new Error('Use letras minúsculas sem acentos, números e hífens simples no identificador.');
    }
    await request(existing ? '/admin/posts/' + encodeURIComponent(post.slug) : '/admin/posts', existing ? 'PUT' : 'POST', post);
    localStorage.removeItem('portfolio-public-posts-v2');
    setExisting(true); setDirty(false); await reload(); cmsAlert('Post salvo.', 'success');
  }
  const visible = posts.filter(p =>
    (filter === 'all' || p.published === (filter === 'published')) &&
    [p.slug, ...Object.values(p.translations).map(t => t?.title)].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())
  );
  if (!token) return <section className="admin-workspace cms cms-login">
    <form onSubmit={login}>
      <div className="cms-login-brand"><span aria-hidden="true">W.</span><strong>Editorial</strong></div>
      <div className="cms-login-intro"><h1>Entrar no painel</h1><p>Acesse a área de edição e publicação do blog.</p></div>
      {message && <p className="cms-note" role="alert">{message}</p>}
      <label>Usuário<input name="username" autoComplete="username" maxLength={128} required /></label>
      <div><label htmlFor="cms-password">Senha</label>
        <div className="cms-password"><input id="cms-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" maxLength={256} required />
        <button type="button" aria-controls="cms-password" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Ocultar senha' : 'Mostrar senha'}</button></div>
      </div>
      <Turnstile key={challengeVersion} onToken={setChallenge} />
      <button className="cms-primary" disabled={busy || !challenge}>{busy ? 'Entrando…' : 'Entrar'} <Icon name="arrow_forward" /></button>
      <a href="../">Voltar ao site</a>
    </form>
  </section>;
  return <section className="admin-workspace cms cms-shell" lang="pt-BR">
    <nav aria-label="Administração">
      <strong className="cms-brand">W. Editorial</strong>
      {(['posts','editor','settings'] as const).map(key => <button key={key} disabled={busy}
        aria-current={view === key ? 'page' : undefined} onClick={() => { setMessage(''); setView(key); }}>
        <Icon name={({ posts: 'work', editor: 'lightbulb', settings: 'contrast' } as const)[key]} />
        {{ posts: 'Posts', editor: 'Editor', settings: 'Configurações' }[key]}{key === 'editor' && dirty ? ' *' : ''}
      </button>)}
      <button disabled={busy} onClick={() => {
        if (dirty && !window.confirm('Sair e perder alterações não salvas?')) return;
        void run(async () => {
          try { await request('/admin/logout', 'POST'); } finally {
            sessionStorage.removeItem('editor-session'); setToken(''); setDirty(false); setAiToken('');
            setManualSlug(false); setPost(emptyPost()); setPosts([]); setTranslationOpen(false); setExisting(false); setView('posts'); setLocale('pt-BR'); setShowPassword(false);
          }
        });
      }}>Sair</button>
    </nav>
    <div className="cms-main">
      <header><h1>{view === 'posts' ? 'Posts' : view === 'settings' ? 'Configurações' : existing ? 'Editar post' : 'Novo post'}</h1>
        {view === 'posts' && <button className="cms-primary" disabled={busy} onClick={() => selectPost()}>+ Novo post</button>}
        {view === 'editor' && dirty && <small>Alterações não salvas</small>}
      </header>
      {message && <p className="cms-note" role="status">{message}</p>}
      {view === 'posts' && <>
        <div className="cms-search">
          <input type="search" aria-label="Buscar posts" placeholder="Buscar título ou identificador" value={query} onChange={e => setQuery(e.target.value)} />
          <select aria-label="Filtrar por status" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">Todos ({posts.length})</option><option value="published">Publicados</option><option value="draft">Rascunhos</option>
          </select>
        </div>
        <table><thead><tr><th>Título</th><th>Status</th><th>Idiomas</th></tr></thead>
          <tbody>{visible.map(p => <tr key={p.slug}>
            <td><button disabled={busy} onClick={() => selectPost(p)}>{p.translations['pt-BR']?.title || p.slug}</button><small>{p.slug}</small></td>
            <td><span className={p.published ? 'cms-live' : 'cms-draft'}>{p.published ? 'Publicado' : 'Rascunho'}</span></td>
            <td>{Object.keys(p.translations).join(', ')}</td>
          </tr>)}</tbody>
        </table>
        {!visible.length && <p role="status">{loading ? 'Carregando…' : 'Nenhum post encontrado.'}</p>}
      </>}
      {view === 'editor' && <div className="cms-edit">
        <div className="cms-fields" inert={busy}>
          <label>Título<input className="cms-title" value={copy.title} placeholder="Adicionar título" onChange={e => edit('title', e.target.value)} /></label>
          <label>Resumo<textarea rows={2} value={copy.description} onChange={e => edit('description', e.target.value)} /></label>
          <div className="rich-field"><strong>Conteúdo</strong><RichEditor key={editorVersion + ':' + locale} value={copy.body} title={copy.title} token={token} onChange={v => edit('body', v)} /></div>
        </div>
        <aside>
          <div className="cms-box">
            <h2>Publicação</h2>
            <label>Identificador<input maxLength={160} value={post.slug} disabled={busy || existing} onChange={e => { setDirty(true); setManualSlug(true); setPost({ ...post, slug: e.target.value }); }} placeholder="meu-artigo" /></label>
            <label>Status<select disabled={busy} value={post.published ? 'published' : 'draft'} onChange={e => { setDirty(true); setPost({ ...post, published: e.target.value === 'published' }); }}>
              <option value="draft">Rascunho</option><option value="published">Publicado</option>
            </select></label>
            <button className="cms-primary" disabled={busy} onClick={() => void run(save)}>Salvar post</button>
          </div>
          <div className="cms-box">
            <h2>Idiomas</h2>
            <label>Idioma em edição<select disabled={busy} value={locale} onChange={e => setLocale(e.target.value as Locale)}>
              {locales.map(l => <option key={l} value={l}>{new Intl.DisplayNames(['pt-BR'], { type: 'language' }).of(l)} ({l})</option>)}
            </select></label>
            <button disabled={busy} onClick={() => setTranslationOpen(true)}>Gerenciar idiomas</button>
          </div>
          <CoverPicker key={editorVersion} value={post.cover_url} token={token}
            bodies={Object.values(post.translations).flatMap(t => t ? [t.body] : [])}
            onChange={url => { setDirty(true); setPost(p => ({ ...p, cover_url: url })); }} />
        </aside>
        {translationOpen && <TranslationDialog source={post.translations['pt-BR'] || blank()} translations={post.translations}
          request={(path, body) => request(path, 'POST', body)}
          onClose={() => setTranslationOpen(false)}
          onApply={(language, text) => {
            setDirty(true); setEditorVersion(v => v + 1); setLocale(language);
            setPost(p => ({ ...p, translations: { ...p.translations, [language]: text } }));
          }} />}
      </div>}
      {view === 'settings' && <><GeminiSettings request={request} onOpenDraft={openGenerated} /><form className="cms-box" onSubmit={e => { e.preventDefault(); void run(async () => {
        await request('/admin/token', 'PUT', { token: aiToken }); setAiToken(''); cmsAlert('Token armazenado.', 'success');
      }); }}>
        <h2>Integração DeepSeek</h2>
        <p>Use a chave da API para gerar traduções a partir do texto em português do Brasil.</p>
        <label>Token da API<input type="password" autoComplete="off" value={aiToken} onChange={e => setAiToken(e.target.value)} required /></label>
        <button className="cms-primary" disabled={busy}>Salvar token</button>
      </form></>}
    </div>
  </section>;
}
