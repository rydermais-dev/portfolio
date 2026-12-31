'use client';
import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { Markdown } from '@tiptap/markdown';
import Placeholder from '@tiptap/extension-placeholder';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import { contentApi } from './editorial-live';
import { cmsAlert } from './cms-alerts';
import { containsMarkdown, normalizeMarkdown } from '../content/normalize-markdown';

type Media = { id: string; filename: string; url: string; preview_url: string };
export function RichEditor({ value, title, onChange, token }: { value: string; title?: string; onChange: (v: string) => void; token: string }) {
  const change = useRef(onChange); change.current = onChange;
  const previews = useRef(new Map<string,string>());
  const fileInput = useRef<HTMLInputElement>(null);
  const [media,setMedia] = useState<Media[]>([]);
  const [library,setLibrary] = useState(false);
  const [selected,setSelected] = useState<Media | null>(null);
  const [alt,setAlt] = useState('');
  const [status,setStatus] = useState('');
  const [busy,setBusy] = useState(false);
  const [source,setSource] = useState(false);
  const uploading = useRef(false);
  const uploadRef = useRef<(files: File[]) => void>(() => {});
  const editorRef = useRef<Editor | null>(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit, Markdown, Placeholder.configure({ placeholder: 'Escreva seu artigo…' }),
      Image.extend({ addNodeView() { return ({ node }) => {
        const dom = document.createElement('img');
        const update = (n: typeof node) => {
          const src = String(n.attrs.src || '');
          dom.dataset.mediaSrc = src; dom.src = previews.current.get(src) || src; dom.alt = n.attrs.alt || '';
        };
        update(node); return { dom, update(n) { if (n.type !== node.type) return false; update(n); return true; } };
      }; } }).configure({ allowBase64: false }),
      Table.configure({ resizable: false }), TableRow, TableHeader, TableCell],
    content: normalizeMarkdown(value, title), contentType: 'markdown',
    onUpdate: ({ editor }) => change.current(editor.getMarkdown()),
    editorProps: {
      attributes: { role: 'textbox', 'aria-label': 'Conteúdo', 'aria-multiline': 'true' },
      handlePaste: (_view, event) => {
        const files = Array.from(event.clipboardData?.files || []).filter(f => f.type.startsWith('image/'));
        if (files.length) { event.preventDefault(); uploadRef.current(files); return true; }
        if (event.clipboardData?.getData('text/html').includes('<img')) { event.preventDefault(); setStatus('Adicione imagens pela biblioteca ou cole um arquivo de imagem.'); return true; }
        const plain = event.clipboardData?.getData('text/plain') || '';
        const normalized = normalizeMarkdown(plain, title);
        if (editorRef.current && (normalized !== plain || (!event.clipboardData?.getData('text/html') && containsMarkdown(plain)))) {
          event.preventDefault();
          editorRef.current.commands.insertContent(normalized, { contentType: 'markdown' });
          return true;
        }
        return false;
      },
      handleDrop: (_view, event) => {
        const files = Array.from(event.dataTransfer?.files || []).filter(f => f.type.startsWith('image/'));
        if (files.length) { event.preventDefault(); uploadRef.current(files); return true; }
        return false;
      }
    }
  });
  editorRef.current = editor;
  function remember(items: Media[]) {
    for (const m of items) previews.current.set(m.url, m.preview_url);
    if (editor) editor.view.dom.querySelectorAll<HTMLImageElement>('img[data-media-src]').forEach(img => {
      const url = previews.current.get(img.dataset.mediaSrc || ''); if (url) img.src = url;
    });
  }
  async function loadLibrary() {
    setLibrary(true); setStatus(''); setSelected(null);
    try {
      const r = await fetch(contentApi + '/admin/media', { headers: { Authorization: 'Bearer ' + token } });
      if (!r.ok) throw new Error('Não foi possível carregar a biblioteca.');
      const items: Media[] = await r.json(); setMedia(items); remember(items);
    } catch (e) { setStatus(e instanceof Error ? e.message : 'Falha ao carregar.'); }
  }
  async function upload(files: File[]) {
    if (uploading.current || !files.length) return;
    uploading.current = true; setBusy(true); setStatus('Enviando e otimizando imagens…');
    try {
      for (const file of files) {
        if (file.size > 8 * 1024 * 1024) throw new Error('A imagem deve ter até 8 MB.');
        let r: Response;
        try {
          r = await fetch(contentApi + '/admin/media?filename=' + encodeURIComponent(file.name), {
            method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/octet-stream' },
            body: file, signal: AbortSignal.timeout(120000)
          });
        } catch { throw new Error('Não foi possível conectar ao serviço de imagens. Verifique a conexão e tente novamente.'); }
        if (!r.ok) throw new Error(
          r.status === 400 ? 'Formato ou dimensões inválidos. Use PNG, JPEG ou WebP estático.' :
          r.status === 401 ? 'Sessão expirada. Entre novamente para enviar imagens.' :
          r.status === 413 ? 'A imagem excede o limite de 8 MB.' :
          r.status === 429 ? 'O serviço está processando outras imagens. Tente novamente em instantes.' :
          r.status === 503 ? 'O armazenamento está indisponível. Tente novamente em instantes.' :
          'Falha ao enviar a imagem (HTTP ' + r.status + ').');
        const m: Media = await r.json(); remember([m]); setMedia(old => [m, ...old.filter(x => x.id !== m.id)]);
        editor?.chain().focus().setImage({ src: m.url, alt: file.name.replace(/\.[^.]+$/, '') }).run();
      }
      setStatus(''); cmsAlert('Imagem otimizada e adicionada.', 'success');
    } catch (e) {
      setStatus(''); cmsAlert(e instanceof Error ? e.message : 'Falha ao enviar.', 'error');
    }
    finally { uploading.current = false; setBusy(false); if (fileInput.current) fileInput.current.value = ''; }
  }
  uploadRef.current = files => { void upload(files); };
  useEffect(() => { if (editor) void loadPreviews(); async function loadPreviews() {
    try { const r = await fetch(contentApi + '/admin/media', { headers: { Authorization: 'Bearer ' + token } });
      if (r.ok) { const items: Media[] = await r.json(); remember(items); setMedia(items); }
    } catch {}
  } }, [editor, token]);
  if (!editor) return null;
  const tools = [
    ['Negrito', 'B', () => editor.chain().focus().toggleBold().run()],
    ['Itálico', 'I', () => editor.chain().focus().toggleItalic().run()],
    ['Título', 'H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run()],
    ['Subtítulo', 'H3', () => editor.chain().focus().toggleHeading({ level: 3 }).run()],
    ['Lista', '• Lista', () => editor.chain().focus().toggleBulletList().run()],
    ['Lista numerada', '1. Lista', () => editor.chain().focus().toggleOrderedList().run()],
    ['Citação', '❝', () => editor.chain().focus().toggleBlockquote().run()],
    ['Código', '</>', () => editor.chain().focus().toggleCodeBlock().run()],
    ['Link', 'Link', () => { const url = window.prompt('URL do link (https://)'); if (url && /^https?:\/\//i.test(url)) editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run(); }],
    ['Tabela', 'Tabela', () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()],
    ['Desfazer', '↶', () => editor.chain().focus().undo().run()],
    ['Refazer', '↷', () => editor.chain().focus().redo().run()]
  ] as const;
  return <div className="rich-editor">
    <div className="rich-toolbar" role="group" aria-label="Formatação">
      {!source && tools.map(([label,text,action]) => <button type="button" key={label} title={label} aria-label={label} onMouseDown={e => e.preventDefault()} onClick={action}>{text}</button>)}
      {!source && <><button type="button" disabled={busy} onClick={() => fileInput.current?.click()}>{busy ? 'Enviando…' : 'Enviar imagem'}</button>
      <button type="button" aria-expanded={library} onClick={() => void loadLibrary()}>Biblioteca</button></>}
      <button type="button" onClick={() => {
        if (source) {
          const normalized = normalizeMarkdown(value, title);
          editor.commands.setContent(normalized, { contentType: 'markdown', emitUpdate: false });
          if (normalized !== value) onChange(normalized);
        } else {
          onChange(editor.getMarkdown());
        }
        setSource(!source);
      }}>{source ? 'Visual' : 'Markdown'}</button>
    </div>
    <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={e => void upload(Array.from(e.target.files || []))} />
    {source ? <textarea aria-label="Markdown" value={value} onChange={e => onChange(e.target.value)}
      onPaste={e => {
        const plain = e.clipboardData.getData('text/plain');
        const normalized = normalizeMarkdown(plain, title);
        if (normalized === plain) return;
        e.preventDefault();
        const input = e.currentTarget;
        onChange(value.slice(0, input.selectionStart) + normalized + value.slice(input.selectionEnd));
      }} rows={16} /> : <EditorContent editor={editor} />}
    {status && <p role="status">{status}</p>}
    {library && <div className="rich-library"><div className="rich-library-head"><strong>Biblioteca de imagens</strong>
      <button type="button" onClick={() => setLibrary(false)}>Fechar</button></div>
      <div className="rich-library-grid">{media.map(m => <button type="button" key={m.id} aria-pressed={selected?.id === m.id} onClick={() => { setSelected(m); setAlt(m.filename); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.preview_url} alt="" /><span>{m.filename}</span></button>)}</div>
      {!media.length && <p>Nenhuma imagem enviada.</p>}
      {selected && <><label>Texto alternativo<input value={alt} onChange={e => setAlt(e.target.value)} /></label>
      <button type="button" onClick={() => { editor.chain().focus().setImage({ src: selected.url, alt }).run(); setLibrary(false); }}>Inserir imagem</button></>}
    </div>}
  </div>;
}
