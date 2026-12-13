// 临时排查：检查单文件版各栏目 .sf-head 的 h1 是否可见
import { spawn } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = pathToFileURL(process.argv[2]).href + (process.argv[3] || '#calendar');
const port = 9338;
const profile = path.join(process.env.TEMP || '.', 'dsh-cdp-dbg');
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsu, pageWs;
for (let i = 0; i < 40 && !wsu; i++) {
  try {
    wsu = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl;
  } catch {}
  if (!wsu) await sleep(250);
}
/* 直连第一个 page 目标的 websocket，不走 attach（避免 session 上下文问题） */
for (let i = 0; i < 20 && !pageWs; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = list.find((t) => t.type === 'page');
    if (page) pageWs = page.webSocketDebuggerUrl;
  } catch {}
  if (!pageWs) await sleep(250);
}
const ws = new WebSocket(pageWs);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pend.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
await send('Page.enable');
await send('Runtime.enable');
await sleep(300);
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
await sleep(1800);
const r = await send('Runtime.evaluate', { returnByValue: true, expression: `JSON.stringify({
  hash: location.hash,
  sec: (function(){ var s = document.getElementById(location.hash.slice(1) || 'home'); if(!s) return null;
    var head = null; for (var i=0;i<s.children.length;i++){ if (s.children[i].className === 'sf-head') head = s.children[i]; }
    var h1 = head && head.querySelector('h1');
    var cs = head ? getComputedStyle(head) : null;
    var h1cs = h1 ? getComputedStyle(h1) : null;
    return {
      headFound: !!head,
      headDisplay: cs && cs.display,
      headHeight: head ? Math.round(head.getBoundingClientRect().height) : null,
      headPaddingTop: cs && cs.paddingTop,
      headBg: cs && cs.backgroundImage.slice(0, 40),
      h1: h1 && h1.textContent,
      h1Color: h1cs && h1cs.color,
      h1Font: h1cs && h1cs.fontSize,
      h1H: h1 ? Math.round(h1.getBoundingClientRect().height) : null,
      h1Top: h1 ? Math.round(h1.getBoundingClientRect().top) : null,
      headTop: head ? Math.round(head.getBoundingClientRect().top) : null
    };
  })()
})` });
const res = r.result && r.result.result;
if (res && res.value) console.log(JSON.stringify(JSON.parse(res.value), null, 1));
else console.log('ERR', JSON.stringify(r).slice(0, 500));
ws.close(); chrome.kill();
