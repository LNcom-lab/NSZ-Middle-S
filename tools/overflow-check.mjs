// 布局自检（CDP）：横向溢出元素检测。用法：node tools/overflow-check.mjs [url] [宽度列表]
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2] || 'http://127.0.0.1:4173/';
const widths = (process.argv[3] || '390,768,1024,1440').split(',').map(Number);
const port = 9333;
const profile = path.join(process.env.TEMP || '.', 'dsh-cdp-profile');

const chrome = spawn(
  CHROME,
  [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', 'about:blank'
  ],
  { stdio: 'ignore' }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      const j = await r.json();
      if (j.webSocketDebuggerUrl) return j.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error('无法连接 Chrome 调试端口');
}

const ws = new WebSocket(await wsUrl());
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
};
const send = (method, params = {}, sessionId) =>
  new Promise((res) => {
    const mid = ++id;
    pending.set(mid, res);
    ws.send(JSON.stringify({ id: mid, method, params, sessionId }));
  });

const { result: target } = await send('Target.createTarget', { url: 'about:blank' });
const { result: attached } = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
const sessionId = attached.sessionId;
await send('Page.enable', {}, sessionId);
await send('Runtime.enable', {}, sessionId);

const PROBE = `(() => {
  const vw = innerWidth, bad = [];
  document.querySelectorAll('body *').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    if (r.right > vw + 1 || r.left < -1) {
      bad.push(el.tagName.toLowerCase() + '.' + String(el.className || '').slice(0, 44) +
        ' [left=' + Math.round(r.left) + ' right=' + Math.round(r.right) + ']');
    }
  });
  return JSON.stringify({ vw, docW: document.documentElement.scrollWidth, n: bad.length, bad: bad.slice(0, 10) });
})()`;

for (const w of widths) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 700 }, sessionId);
  await send('Page.navigate', { url }, sessionId);
  await sleep(1400);
  const r = await send('Runtime.evaluate', { expression: PROBE, returnByValue: true }, sessionId);
  console.log(`\n=== ${w}px ===`);
  try {
    const v = JSON.parse(r.result.result.value);
    console.log(`文档宽度 ${v.docW}px / 视口 ${v.vw}px　超宽元素 ${v.n} 个`);
    v.bad.forEach((b) => console.log('  ' + b));
  } catch {
    console.log('探测失败：', JSON.stringify(r.result).slice(0, 300));
  }
}

await send('Target.closeTarget', { targetId: target.targetId });
ws.close();
chrome.kill();
await sleep(600);
try {
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
} catch {
  /* 临时目录清理失败可忽略 */
}
