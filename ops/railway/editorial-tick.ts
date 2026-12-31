const endpoint = process.env.EDITORIAL_TICK_URL;
const secret = process.env.EDITORIAL_TICK_SECRET;
if (!endpoint || !secret || secret.length < 32) throw new Error('Editorial scheduler is not configured');
const response = await fetch(endpoint, {
  method: 'POST',
  headers: { Authorization: `Bearer ${secret}` },
  signal: AbortSignal.timeout(240_000),
});
if (!response.ok) throw new Error(`Editorial tick failed (${response.status})`);
console.log('Editorial tick completed');
