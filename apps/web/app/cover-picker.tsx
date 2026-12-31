'use client';

import { useEffect, useRef, useState } from 'react';
import { contentApi } from './editorial-live';
import { cmsAlert } from './cms-alerts';

type Media = { id: string; filename: string; url: string; preview_url: string };
export function CoverPicker({ value, bodies, token, onChange }: {
  value?: string; bodies: string[]; token: string; onChange: (url?: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const pasteArea = useRef<HTMLDivElement>(null);
  const [media, setMedia] = useState<Media[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<'post' | 'library'>('post');
  const [loaded, setLoaded] = useState(false);
  async function load() {
    try {
      const headers = { Authorization: 'Bearer ' + token };
      const ids = [...new Set([...bodies, value || ''].flatMap(body =>
        Array.from(body.matchAll(/\/media\/([a-f0-9]{64})\/(?:480|960|1600)/g), m => m[1])))].slice(0,100);
      const r = await fetch(contentApi + '/admin/media', { headers });
      if (!r.ok) throw new Error();
      const recent: Media[] = await r.json();
      if (ids.length) {
        const resolved = await fetch(contentApi + '/admin/media?ids=' + ids.join(','), { headers });
        if (resolved.ok) {
          const older: Media[] = await resolved.json();
          setMedia([...older, ...recent.filter(m => !older.some(o => o.id === m.id))]);
        } else setMedia(recent);
      } else setMedia(recent);
      setLoaded(true);
    } catch { cmsAlert('Não foi possível carregar a biblioteca de imagens.', 'error'); }
  }
  useEffect(() => { if (value && !loaded) void load(); }, [value, loaded, token]);
  async function upload(file: File) {
    if (busy) return;
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      cmsAlert('Use PNG, JPEG ou WebP de até 8 MB.', 'error'); return;
    }
    setBusy(true);
    try {
      const r = await fetch(contentApi + '/admin/media?filename=' + encodeURIComponent(file.name || 'capa.png'), {
        method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/octet-stream' },
        body: file, signal: AbortSignal.timeout(120000)
      });
      if (!r.ok) throw new Error();
      const item: Media = await r.json();
      setMedia(old => [item, ...old.filter(m => m.id !== item.id)]); onChange(item.url);
      setOpen(false); cmsAlert('Capa adicionada.', 'success');
    } catch { cmsAlert('Não foi possível enviar a capa. Tente novamente.', 'error'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  }
  async function paste() {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const type = item.types.find(t => ['image/png','image/jpeg','image/webp'].includes(t));
        if (type) {
          const blob = await item.getType(type);
          await upload(new File([blob], 'capa.' + (type === 'image/jpeg' ? 'jpg' : type.split('/')[1]), { type }));
          return;
        }
      }
    } catch {}
    pasteArea.current?.focus(); cmsAlert('Cole uma imagem nesta área com Ctrl+V ou Cmd+V.', 'info');
  }
  const current = media.find(m => m.url === value);
  const inPost = media.filter(m => bodies.some(body => body.includes('/media/' + m.id + '/')));
  return <section className="cms-box cover-picker">
    <h2>Imagem de capa</h2>
    <div className="cover-preview">
      {current ? <img src={current.preview_url} alt="Prévia da capa" /> : <span>Prévia 3:2</span>}
    </div>
    <p>O recorte 3:2 é aplicado na apresentação da capa.</p>
    <button type="button" onClick={() => { setOpen(!open); if (!open) void load(); }}>{value ? 'Alterar capa' : 'Adicionar capa'}</button>
    {value && <button type="button" onClick={() => onChange(undefined)}>Remover capa</button>}
    <input hidden type="file" ref={input} accept="image/png,image/jpeg,image/webp" onChange={e => { const f = e.target.files?.[0]; if (f) void upload(f); }} />
    {open && <div ref={pasteArea} tabIndex={0} className="cover-options" onPaste={e => {
      const f = Array.from(e.clipboardData.files).find(file => file.type.startsWith('image/'));
      if (f) { e.preventDefault(); void upload(f); }
    }}>
      <button type="button" disabled={busy} onClick={() => input.current?.click()}>{busy ? 'Enviando…' : 'Enviar imagem'}</button>
      <button type="button" disabled={busy} onClick={() => void paste()}>Colar imagem</button>
      <div className="cover-tabs">
        <button type="button" aria-pressed={tab === 'post'} onClick={() => setTab('post')}>Neste post</button>
        <button type="button" aria-pressed={tab === 'library'} onClick={() => setTab('library')}>Biblioteca</button>
      </div>
      <div className="cover-library">{(tab === 'post' ? inPost : media).map(m =>
        <button type="button" key={m.id} onClick={() => { onChange(m.url); setOpen(false); }}>
          <img src={m.preview_url} alt="" /><span>{m.filename}</span>
        </button>)}</div>
      {!(tab === 'post' ? inPost : media).length && <p>{tab === 'post' ? 'Nenhuma imagem da biblioteca encontrada no texto.' : 'Biblioteca vazia.'}</p>}
    </div>}
  </section>;
}
