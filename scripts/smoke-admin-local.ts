import { randomBytes } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { unlink } from 'node:fs/promises';
import { resolve } from 'node:path';

const config = await Bun.file('.local/admin-dev.json').json();
const db = new Bun.SQL(`postgres://portfolio_dev:${config.databasePassword}@127.0.0.1:55438/postgres`);
const api = 'http://127.0.0.1:8088';
const slug = 'smoke-local-' + randomBytes(12).toString('hex');
const filename = slug + '.png';
let token = '';
let media: { id: string; url: string; preview_url: string } | undefined;

function chunk(type: string, data: Buffer) {
  const payload = Buffer.concat([Buffer.from(type), data]);
  let crc = 0xffffffff;
  for (const byte of payload) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  const out = Buffer.alloc(data.length + 12);
  out.writeUInt32BE(data.length); payload.copy(out, 4);
  out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, out.length - 4);
  return out;
}
function png() {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(16, 0); header.writeUInt32BE(16, 4); header[8] = 8; header[9] = 2;
  const pixels = Buffer.alloc(16 * 49);
  for (let y = 0; y < 16; y++) randomBytes(48).copy(pixels, y * 49 + 1);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels)), chunk('IEND', Buffer.alloc(0))]);
}
async function check(path: string, init: RequestInit = {}, expected = 200) {
  const response = await fetch(api + path, {
    ...init, redirect: 'manual',
    headers: { Origin: 'http://localhost:3050', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...init.headers }
  });
  if (response.status !== expected) throw new Error(`${path}: HTTP ${response.status}, esperado ${expected}`);
  return response;
}
try {
  const preflight = await check('/admin/posts', { method: 'OPTIONS', headers: {
    'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization'
  } });
  if (preflight.headers.get('access-control-allow-origin') !== 'http://localhost:3050') throw new Error('CORS inválido');
  await check('/admin/posts', {}, 401);
  const login = await check('/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: config.username, password: config.password, turnstile_token: 'XXXX.DUMMY.TOKEN.XXXX' }) });
  token = (await login.json()).token;
  await check('/admin/posts');
  const translation = { title: 'Local test', description: 'Test', body: 'Test content' };
  const validate = (value: unknown) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) });
  const validated = await check('/admin/translations/validate', validate({ locale: 'en', translation }));
  if ((await validated.json()).title !== translation.title) throw new Error('Tradução inválida');
  await check('/admin/translations/validate', validate({ locale: 'xx', translation }), 400);
  await check('/admin/translations/validate', validate({ locale: 'en', translation: { ...translation, extra: 'invalid' } }), 422);
  const batch = Object.fromEntries(['pt-PT','en','es','de','fr','ja-JP','ko','ru'].map(l => [l, translation]));
  const batchResult = await check('/admin/translations/validate-batch', validate({ source_locale: 'pt-BR', translations: batch }));
  if (Object.keys(await batchResult.json()).length !== 8) throw new Error('Lote incompleto');
  await check('/admin/translations/validate-batch', validate({ source_locale: 'pt-BR', translations: { en: translation } }), 400);
  await check('/admin/translate', validate({ source: translation, source_locale: 'en', locale: 'en' }), 400);
  const upload = await check('/admin/media?filename=' + filename, { method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' }, body: png() });
  media = await upload.json();
  if ((await fetch(media!.preview_url)).status !== 200) throw new Error('Prévia indisponível');
  const post = { slug, published: false, translations: { 'pt-BR': {
    title: 'Teste local', description: 'Teste', body: `![Teste](${media!.url})`
  } } };
  const json = () => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(post) });
  await check('/admin/posts', json(), 204);
  if ((await fetch(media!.url, { redirect: 'manual' })).status !== 404) throw new Error('Rascunho exposto');
  post.published = true;
  await check('/admin/posts/' + slug, { ...json(), method: 'PUT' }, 204);
  const publicImage = await fetch(media!.url, { redirect: 'manual' });
  if (publicImage.status !== 307 || (await fetch(publicImage.headers.get('location')!)).status !== 200) throw new Error('Mídia publicada indisponível');
  await check('/admin/logout', { method: 'POST' }, 204);
  token = '';
  console.log('OK: CORS, autenticação, sessão, upload, prévia, rascunho, publicação e logout.');
} finally {
  if (token) { try { await check('/admin/logout', { method: 'POST' }, 204); } catch {} }
  await db`DELETE FROM editorial_posts WHERE slug=${slug}`;
  if (media) {
    await db`DELETE FROM editorial_media WHERE id=${media.id} AND filename=${filename}`;
    const root = resolve('.local/editorial-media/editorial/images', media.id.slice(0, 2), media.id);
    for (const size of [480, 960, 1600]) { try { await unlink(resolve(root, size + '.webp')); } catch {} }
  }
  await db.close();
}
