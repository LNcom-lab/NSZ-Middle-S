// 离线（file://）功能自检：检索、成绩查询、页面渲染
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const root = process.argv[2] || path.resolve(import.meta.dirname, '..', '纯网页版');
const port = 9336;
const profile = path.join(process.env.TEMP || '.', 'dsh-cdp-file');

const fileUrl = (rel) => pathToFileURL(path.join(root, rel)).href;

const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let wsu;
for (let i = 0; i < 40 && !wsu; i++) {
  try { wsu = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl; } catch {}
  if (!wsu) await sleep(250);
}
const ws = new WebSocket(wsu);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}, s) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params, sessionId: s })); });

const { result: t } = await send('Target.createTarget', { url: 'about:blank' });
const { result: a } = await send('Target.attachToTarget', { targetId: t.targetId, flatten: true });
const s = a.sessionId;
await send('Page.enable', {}, s);
await send('Runtime.enable', {}, s);

const evalJs = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }, s);
  return r.result.result ? r.result.result.value : undefined;
};
const open = async (rel) => {
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false }, s);
  await send('Page.navigate', { url: fileUrl(rel) }, s);
  await sleep(1500);
};

const results = [];
const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✓' : '✗'} ${n}${d ? ' — ' + d : ''}`); };

/* 0. 入口页 */
await open('打开网站.html');
const entry = await evalJs(`JSON.stringify({ title: document.title, link: !!document.querySelector('a.go') })`);
check('入口页 打开网站.html', JSON.parse(entry).link, JSON.parse(entry).title);

/* 1. 首页渲染（样式已加载） */
await open('index.html');
const home = await evalJs(`JSON.stringify({
  h1: (document.querySelector('h1')||{}).textContent || '',
  css: getComputedStyle(document.querySelector('.hero')).backgroundImage.length > 20,
  logo: document.querySelector('.brand img').naturalWidth > 0,
  navLinks: document.querySelectorAll('.site-nav a').length
})`);
try {
  const v = JSON.parse(home);
  check('首页离线渲染（样式/校徽/导航）', v.css && v.logo && v.navLinks === 10, `h1「${v.h1.trim()}」，导航 ${v.navLinks} 项`);
} catch { check('首页离线渲染', false, String(home)); }

/* 2. 站内检索（离线） */
const search = await evalJs(`(async () => {
  const i = document.getElementById('site-search');
  i.value = '招生';
  i.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 800));
  const p = document.getElementById('search-results');
  return JSON.stringify({ open: p.classList.contains('open'), n: p.querySelectorAll('a').length, first: (p.querySelector('a')||{getAttribute:()=>null}).getAttribute('href') });
})()`);
try {
  const v = JSON.parse(search);
  check('离线站内检索可用', v.open && v.n > 0, `${v.n} 条，首条 ${v.first}`);
} catch { check('离线站内检索可用', false, String(search)); }

/* 3. 成绩查询（离线，数据为空 → 应提示未查到） */
await open('grades/index.html');
const grade = await evalJs(`(async () => {
  const set = (id, v) => { document.getElementById(id).value = v; };
  set('stu-id','20230101'); set('stu-name','测试学生'); set('stu-phone4','1234');
  document.getElementById('grade-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  await new Promise(r => setTimeout(r, 800));
  const box = document.getElementById('grade-result');
  return JSON.stringify({ card: !!box.querySelector('.result-card'), text: (box.textContent||'').slice(0,30) });
})()`);
try {
  const v = JSON.parse(grade);
  check('离线成绩查询有明确反馈', v.card, v.text.replace(/\s+/g, ' '));
} catch { check('离线成绩查询有明确反馈', false, String(grade)); }

/* 4. 在线报名（离线生成登记编号） */
await open('enroll/index.html');
const enroll = await evalJs(`(async () => {
  const set = (id,v) => { document.getElementById(id).value = v; };
  set('e-name','测试同学'); set('e-gender','女'); set('e-birth','2013-09-01');
  set('e-idcard','320981201309010028'); set('e-primary','南沈灶镇中心小学');
  set('e-gname','测试家长'); set('e-relation','母亲'); set('e-phone','13800000000');
  set('e-addr','南沈灶镇某村某组1号');
  document.getElementById('e-truth').checked = true;
  document.getElementById('e-privacy').checked = true;
  document.getElementById('enroll-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  await new Promise(r => setTimeout(r, 700));
  const t = document.getElementById('enroll-result').textContent || '';
  const m = t.match(/NSZ\\d{8}-\\d{3}/);
  return JSON.stringify({ ok: !!m, id: m ? m[0] : null, stored: JSON.parse(localStorage.getItem('nszz_enroll_records')||'[]').length });
})()`);
try {
  const v = JSON.parse(enroll);
  check('离线在线报名生成登记编号', v.ok && v.stored >= 1, `编号 ${v.id}`);
} catch { check('离线在线报名生成登记编号', false, String(enroll)); }

/* 5. 校历与文章页渲染 */
for (const [rel, label] of [['calendar/index.html', '校历'], ['news/roots-campaign/index.html', '文章页'], ['admission/index.html', '招生工作']]) {
  await open(rel);
  const r = await evalJs(`JSON.stringify({ h1: document.querySelectorAll('h1').length, css: getComputedStyle(document.body).backgroundColor })`);
  try {
    const v = JSON.parse(r);
    check(`离线打开 ${label}`, v.h1 === 1, `h1×${v.h1}`);
  } catch { check(`离线打开 ${label}`, false, String(r)); }
}

/* 6. 内嵌数据文件是否存在且完整 */
const inline = fs.readFileSync(path.join(root, 'assets', 'js', 'data-inline.js'), 'utf8');
check('data-inline.js 内嵌数据', inline.includes('__SEARCH_INDEX__') && inline.includes('__GRADES_DATA__'),
  `${(inline.length / 1024).toFixed(1)} KB`);

const failed = results.filter((x) => !x).length;
console.log(`\n${failed ? `❌ ${failed} 项未通过` : '✅ 离线（file://）全功能自检通过'}（共 ${results.length} 项）`);

await send('Target.closeTarget', { targetId: t.targetId });
ws.close();
chrome.kill();
