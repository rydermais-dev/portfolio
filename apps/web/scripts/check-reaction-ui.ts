// Local visual smoke test against a Chromium CDP endpoint.
export {};
const endpoint = process.env.CDP_URL || 'http://127.0.0.1:9337';
const targets = await (await fetch(endpoint + '/json/list')).json() as { type:string; webSocketDebuggerUrl:string }[];
const socket = new WebSocket(targets.find(t => t.type === 'page')!.webSocketDebuggerUrl);
await new Promise<void>((resolve, reject) => { socket.onopen = () => resolve(); socket.onerror = reject; });
let id = 0;
const pending = new Map<number, { resolve:(value:any) => void; reject:(error:unknown) => void }>();
socket.onmessage = event => {
  const message = JSON.parse(String(event.data)); const request = pending.get(message.id);
  if (request) { pending.delete(message.id); message.error ? request.reject(message.error) : request.resolve(message.result); }
};
function send(method:string, params:Record<string,unknown> = {}) {
  return new Promise<any>((resolve, reject) => {
    const requestId = ++id; pending.set(requestId, { resolve, reject });
    socket.send(JSON.stringify({ id:requestId, method, params }));
  });
}
async function evaluate(expression:string) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise:true, returnByValue:true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
const url = process.env.REACTION_URL || 'http://localhost:3050/pt-BR/blog/read/?slug=electron-unificando-web-e-hardware-de-forma-simples';
for (const width of [1440, 390, 320]) {
  await send('Emulation.setDeviceMetricsOverride', { width, height:900, deviceScaleFactor:1, mobile:width < 600 });
  const targetUrl = new URL(url); targetUrl.searchParams.set('testViewport', String(width));
  await send('Page.navigate', { url:targetUrl.href });
  const ready = await evaluate(`(async () => { for (let i=0;i<100;i++) { if (location.href === ${JSON.stringify(targetUrl.href)} && document.querySelector('.reaction-trigger')) return true; await new Promise(r=>setTimeout(r,100)); } return false; })()`);
  if (!ready) throw new Error('Reaction control did not render');
  const artworkLoaded = await evaluate(`(async () => { const images=[...document.querySelectorAll('.reaction-popover .reaction-art')]; await Promise.all(images.map(img=>img.decode().catch(()=>{}))); return images.length===9 && images.every(img=>img.naturalWidth>0); })()`);
  if (!artworkLoaded) throw new Error('Reaction artwork failed to load');
  const opened = await evaluate(`(async () => { const trigger=document.querySelector('.reaction-trigger'); trigger.scrollIntoView({block:'center'}); trigger.click(); const pop=document.querySelector('.reaction-popover'); for(let i=0;i<50 && Number(getComputedStyle(pop).opacity)<.99;i++) await new Promise(r=>setTimeout(r,100)); const rect=pop.getBoundingClientRect(); return {options:pop.querySelectorAll('[data-reaction]').length, open:pop.classList.contains('is-open'), opacity:getComputedStyle(pop).opacity, withinViewport:rect.left>=0&&rect.right<=innerWidth}; })()`);
  if (process.env.REACTION_SCREENSHOT_DIR) {
    const shot = await send('Page.captureScreenshot', { format:'png' });
    await Bun.write(`${process.env.REACTION_SCREENSHOT_DIR}/reactions-${width}.png`, Buffer.from(shot.data, 'base64'));
  }
  const closed = await evaluate(`(async () => { const picker=document.querySelector('.reaction-picker'); picker.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); const pop=document.querySelector('.reaction-popover'); for(let i=0;i<50 && Number(getComputedStyle(pop).opacity)>0;i++) await new Promise(r=>setTimeout(r,100)); return {open:pop.classList.contains('is-open'), opacity:getComputedStyle(pop).opacity, inert:pop.inert}; })()`);
  console.log(JSON.stringify({ width, opened, closed }));
  if (opened.options !== 9 || !opened.open || Number(opened.opacity)<.99 || !opened.withinViewport || closed.open || Number(closed.opacity)>0 || !closed.inert) throw new Error('Reaction UI smoke test failed');
}
socket.close();
