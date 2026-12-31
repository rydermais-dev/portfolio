// Run against a local Chromium CDP endpoint with the portfolio dev server running.
export {};
const endpoint = process.env.CDP_URL || 'http://127.0.0.1:9337';
const targets = await (await fetch(endpoint + '/json/list')).json() as { type:string; webSocketDebuggerUrl:string }[];
const socket = new WebSocket(targets.find(target => target.type === 'page')!.webSocketDebuggerUrl);
await new Promise<void>((resolve, reject) => { socket.onopen = () => resolve(); socket.onerror = reject; });
let id = 0;
const pending = new Map<number, { resolve:(value:any) => void; reject:(error:unknown) => void }>();
socket.onmessage = event => {
  const message = JSON.parse(String(event.data));
  const request = pending.get(message.id);
  if (request) { pending.delete(message.id); message.error ? request.reject(message.error) : request.resolve(message.result); }
};
function send(method:string, params:Record<string,unknown> = {}) {
  return new Promise<any>((resolve, reject) => {
    const requestId = ++id; pending.set(requestId, { resolve, reject });
    socket.send(JSON.stringify({ id:requestId, method, params }));
  });
}
await send('Page.enable'); await send('Performance.enable');
await send('Page.navigate', { url:process.env.PORTFOLIO_URL || 'http://localhost:3050/pt-BR/' });
await Bun.sleep(5000);
const before = await send('Performance.getMetrics');
const result = await send('Runtime.evaluate', { awaitPromise:true, returnByValue:true, expression:`(async () => {
  const times = []; let previous = 0;
  await new Promise(resolve => { let n = 0; function tick(t) {
    if (previous) times.push(t - previous); previous = t;
    document.dispatchEvent(new PointerEvent('pointermove', { bubbles:true, pointerType:'mouse', clientX:innerWidth * (.5 + .43 * Math.sin(n / 12)), clientY:innerHeight * (.5 + .38 * Math.cos(n / 15)) }));
    if (++n < 120) requestAnimationFrame(tick); else resolve();
  } requestAnimationFrame(tick); });
  const sorted = times.slice().sort((a,b) => a-b);
  return { frames:times.length, averageMs:times.reduce((a,b) => a+b,0)/times.length, p95Ms:sorted[Math.floor(sorted.length*.95)], portrait:!!document.querySelector('.home-hero-photo') };
})()` });
const after = await send('Performance.getMetrics');
const metrics = (sample:any) => Object.fromEntries(sample.metrics.map((item:any) => [item.name,item.value]));
const a = metrics(before), b = metrics(after);
console.log(JSON.stringify({ frames:result.result.value, seconds:Object.fromEntries(['TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration'].map(key => [key,b[key]-a[key]])) },null,2));
socket.close();
