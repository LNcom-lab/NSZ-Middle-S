// 用 CDP 精确模拟设备并截图：node tools/shot.mjs <url> <宽> <高> <输出文件> [fullPage]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const [url, w = '390', h = '844', out = 'shot.png', full = 'true'] = process.argv.slice(2);
const port = 9334;
const profile = path.join(process.env.TEMP || '.', 'dsh-cdp-shot');

const chrome = spawn(
  CHROME,
  ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'],
  { stdio: 'ignore' }
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let wsUrl;
for (let i = 0; i < 40 && !wsUrl; i++) {
  try {
    const r = await fetch(`http://127.0.0.1:${port}/json/version`);
    wsUrl = (await r.json()).webSocketDebuggerUrl;
  } catch {}
  if (!wsUrl) await sleep(250);
}

const ws = new WebSocket(wsUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
};
const send = (method, params = {}, sessionId) =>
  new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params, sessionId })); });

const { result: t } = await send('Target.createTarget', { url: 'about:blank' });
const { result: a } = await send('Target.attachToTarget', { targetId: t.targetId, flatten: true });
const s = a.sessionId;
await send('Page.enable', {}, s);
await send('Runtime.enable', {}, s);
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 700 }, s);
await send('Page.navigate', { url }, s);
await sleep(2200);
if (full === 'true') {
  const m = await send('Page.getLayoutMetrics', {}, s);
  const size = m.result.cssContentSize || m.result.contentSize;
  await send('Emulation.setDeviceMetricsOverride', { width: +w, height: Math.ceil(size.height), deviceScaleFactor: 1, mobile: +w < 700 }, s);
  await sleep(700);
}
const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full === 'true' }, s);
fs.writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
console.log('已保存', out, fs.statSync(out).size, 'bytes');

await send('Target.closeTarget', { targetId: t.targetId });
ws.close();
chrome.kill();
