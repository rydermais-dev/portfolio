'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cmsAlert } from './cms-alerts';
import { normalizeMarkdown } from '../content/normalize-markdown';

type Config = {
  enabled: boolean; min_hours: number; max_hours: number; daily_request_limit: number;
  model: string; topics: string; auto_translate: boolean; auto_publish: boolean;
  next_run_at: string | null; last_run_at: string | null; last_status: string; has_key: boolean;
};
type Request = (path: string, method?: string, body?: unknown) => Promise<unknown>;
type Example = { slug: string; source: { title: string; description: string; body: string }; translation_complete: boolean };
const statusLabels: Record<string, string> = {
  never:'Ainda não executado', running:'Em execução', success:'Concluído',
  rate_limited:'Limite de requisições atingido', missing_key:'Chave ausente',
  failed_or_partial:'Falha ou tradução incompleta. Confira os rascunhos.'
};
const date = (value: string | null) => value ? new Intl.DateTimeFormat('pt-BR', {
  dateStyle:'short', timeStyle:'short'
}).format(new Date(value)) : '—';

export function GeminiSettings({ request, onOpenDraft }: { request: Request; onOpenDraft: (slug: string) => Promise<void> }) {
  const requestRef = useRef(request); requestRef.current = request;
  const [config, setConfig] = useState<Config | null>(null);
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [example, setExample] = useState<Example | null>(null);
  useEffect(() => {
    let active = true;
    requestRef.current('/admin/automation').then(value => { if (active) setConfig(value as Config); })
      .catch(e => { if (active) cmsAlert(e instanceof Error ? e.message : 'Falha ao carregar configuração.', 'error'); });
    return () => { active = false; };
  }, []);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    try { await action(); } catch (e) {
      cmsAlert(e instanceof Error ? e.message : 'Falha na operação.', 'error');
    } finally { setBusy(false); }
  }
  function update<K extends keyof Config>(field: K, value: Config[K]) {
    setConfig(old => old ? { ...old, [field]:value } : old);
  }
  function saveKey(e: FormEvent) {
    e.preventDefault();
    void run(async () => {
      await request('/admin/ai/gemini', 'PUT', { token:key });
      setKey('');
      const fresh = await request('/admin/automation') as Config;
      setConfig(old => old ? { ...old, has_key:fresh.has_key } : fresh);
      cmsAlert('Chave Gemini armazenada com criptografia.', 'success');
    });
  }
  function saveConfig(e: FormEvent) {
    e.preventDefault();
    if (!config) return;
    if (config.max_hours < config.min_hours) { cmsAlert('O intervalo máximo deve ser maior ou igual ao mínimo.', 'error'); return; }
    const { enabled,min_hours,max_hours,daily_request_limit,model,topics,auto_translate,auto_publish } = config;
    void run(async () => {
      const saved = await request('/admin/automation', 'PUT', {
        enabled,min_hours,max_hours,daily_request_limit,model,topics,auto_translate,auto_publish
      }) as Config;
      setConfig(saved); cmsAlert('Configuração de automação salva.', 'success');
    });
  }
  function generateExample() {
    if (!window.confirm('Gerar um rascunho com a configuração salva? Esta ação usa a cota da API Gemini.')) return;
    void run(async () => {
      const result = await request('/admin/automation/example', 'POST') as Example;
      setExample(result);
      cmsAlert(result.translation_complete ? 'Exemplo salvo como rascunho.' : 'Rascunho salvo. A tradução ficou incompleta.', result.translation_complete ? 'success' : 'info');
    });
  }
  return <div className="cms-ai-settings">
    <form className="cms-box" onSubmit={saveKey}>
      <h2>Google Gemini</h2>
      <p>Armazene uma chave de API para traduções e geração editorial.</p>
      <label>Chave da API<input type="password" autoComplete="new-password" value={key}
        onChange={e => setKey(e.target.value)} minLength={12} maxLength={512} required /></label>
      {config?.has_key && <p role="status">Chave cadastrada. Salvar uma nova substitui a anterior.</p>}
      <button className="cms-primary" disabled={busy}>Salvar chave</button>
    </form>
    {config && <form className="cms-box cms-automation" onSubmit={saveConfig}>
      <h2>Automação editorial</h2>
      <p>Escolha o intervalo aleatório entre gerações. A execução depende do worker agendado no Railway.</p>
      <label className="cms-check"><input type="checkbox" checked={config.enabled} disabled={!config.has_key}
        onChange={e => update('enabled',e.target.checked)} /> Ativar geração automática</label>
      <label>Modelo Gemini<input value={config.model} onChange={e => update('model',e.target.value)} required
        pattern="gemini-[a-z0-9.\-]+" maxLength={80} /></label>
      <div className="cms-automation-grid">
        <label>Intervalo mínimo em horas<input type="number" min={1} max={720} value={config.min_hours}
          onChange={e => update('min_hours',Number(e.target.value))} required /></label>
        <label>Intervalo máximo em horas<input type="number" min={1} max={720} value={config.max_hours}
          onChange={e => update('max_hours',Number(e.target.value))} required /></label>
        <label>Máximo de chamadas por dia (UTC)<input type="number" min={1} max={1000} value={config.daily_request_limit}
          onChange={e => update('daily_request_limit',Number(e.target.value))} required /></label>
      </div>
      <label>Temas, um por linha<textarea rows={5} maxLength={2000} value={config.topics}
        onChange={e => update('topics',e.target.value)} placeholder="Deixe vazio para usar temas técnicos padrão." /></label>
      <label className="cms-check"><input type="checkbox" checked={config.auto_translate}
        onChange={e => update('auto_translate',e.target.checked)} /> Gerar traduções para os demais idiomas</label>
      <label className="cms-check"><input type="checkbox" checked={config.auto_publish}
        onChange={e => update('auto_publish',e.target.checked)} /> Publicar automaticamente após geração completa</label>
      <p>Desativada a publicação automática, os artigos ficam como rascunhos para revisão.</p>
      <p>Próxima geração · {date(config.next_run_at)}<br />Última execução · {date(config.last_run_at)} · {statusLabels[config.last_status] || config.last_status}</p>
      <button className="cms-primary" disabled={busy}>Salvar automação</button>
      <div className="cms-example-actions">
        <button type="button" className="cms-secondary" disabled={busy || !config.has_key} onClick={generateExample}>
          {busy ? 'Aguarde…' : 'Gerar exemplo agora'}
        </button>
        <p>Usa a configuração salva e cria um rascunho, mesmo com a automação desativada.</p>
      </div>
    </form>}
    {example && <section className="cms-box cms-example-preview" aria-label="Prévia do exemplo gerado">
      <h2>Prévia do rascunho</h2>
      <h3>{example.source.title}</h3>
      <p>{example.source.description}</p>
      {!example.translation_complete && <p role="status">A tradução ficou incompleta. Revise os idiomas no editor.</p>}
      <div className="cms-example-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{normalizeMarkdown(example.source.body, example.source.title)}</ReactMarkdown></div>
      <button type="button" className="cms-primary" disabled={busy} onClick={() => void run(() => onOpenDraft(example.slug))}>
        Abrir no editor
      </button>
    </section>}
  </div>;
}
