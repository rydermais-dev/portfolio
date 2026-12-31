import { copyFile, mkdir, writeFile } from 'node:fs/promises';

// The checked-in snapshot remains available if the upstream is asleep or unavailable.
const endpoint = process.env.NEWS_SNAPSHOT_URL;
if (endpoint) {
  try {
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('upstream unavailable');
    const items: unknown = await response.json();
    if (!Array.isArray(items)) throw new Error('invalid snapshot');
    const news = items.filter((item) => item && typeof item.slug === 'string' &&
      typeof item.title === 'string' && typeof item.summary === 'string' &&
      typeof item.url === 'string' && /^https:\/\//i.test(item.url)).slice(0, 30);
    await mkdir('out/data', { recursive: true });
    await writeFile('out/data/news.json', JSON.stringify(news));
  } catch {
    console.warn('News snapshot unavailable. Keeping the bundled snapshot.');
  }
}
await copyFile('public/index.html', 'out/index.html');
