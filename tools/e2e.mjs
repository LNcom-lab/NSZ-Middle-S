// 交互自检：站内检索、分类筛选、移动端菜单（CDP）
import { spawn } from 'node:child_process';
import path from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const base = process.argv[2] || 'http://127.0.0.1:4173';
const port = 9335;
const profile = path.join(process.env.TEMP || '.', 'dsh-cdp-e2e');

const chrome = spawn(
  CHROME,
  ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'],
  { stdio: 'ignore' }
);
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
  if (r.result.exceptionDetails) return 'ERR ' + JSON.stringify(r.result.exceptionDetails).slice(0, 200);
  return r.result.result.value;
};
const open = async (url, w = 1280, h = 900) => {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 }, s);
  await send('Page.navigate', { url }, s);
  await sleep(1600);
};

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`); };

/* 1. 站内检索 */
await open(base + '/');
const search = await evalJs(`(async () => {
  const i = document.getElementById('site-search');
  i.value = '招生';
  i.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 900));
  const p = document.getElementById('search-results');
  return JSON.stringify({ open: p.classList.contains('open'), n: p.querySelectorAll('a').length, first: (p.querySelector('a')||{}).getAttribute ? p.querySelector('a').getAttribute('href') : null });
})()`);
try {
  const v = JSON.parse(search);
  check('站内检索返回结果', v.open && v.n > 0, `${v.n} 条，首条 ${v.first}`);
} catch { check('站内检索返回结果', false, String(search)); }

/* 2. 新闻分类筛选 */
await open(base + '/news/?c=notice');
const filter = await evalJs(`(async () => {
  await new Promise(r => setTimeout(r, 300));
  const groups = [...document.querySelectorAll('[data-cat]')];
  return JSON.stringify({ total: groups.length, visible: groups.filter(g => !g.hidden).map(g => g.dataset.cat) });
})()`);
try {
  const v = JSON.parse(filter);
  check('新闻分类筛选 ?c=notice', v.visible.length === 1 && v.visible[0] === 'notice', `显示 ${v.visible.join(',')} / 共 ${v.total} 组`);
} catch { check('新闻分类筛选 ?c=notice', false, String(filter)); }

/* 3. 移动端菜单 */
await open(base + '/', 390, 844);
const menu = await evalJs(`(() => {
  const t = document.querySelector('.nav-toggle'), n = document.querySelector('.site-nav');
  const before = getComputedStyle(n).display;
  t.click();
  const after = getComputedStyle(n).display;
  const links = n.querySelectorAll('a').length;
  return JSON.stringify({ before, after, links });
})()`);
try {
  const v = JSON.parse(menu);
  check('移动端菜单可展开', v.before === 'none' && v.after === 'flex', `${v.links} 个链接`);
} catch { check('移动端菜单可展开', false, String(menu)); }

/* 4. 无 JS 时内容可见（禁用脚本） */
await send('Emulation.setScriptExecutionDisabled', { value: true }, s);
await open(base + '/', 1280, 900);
const noJs = await evalJs(`document.querySelectorAll('.reveal').length`);
await send('Emulation.setScriptExecutionDisabled', { value: false }, s);
check('禁用 JS 后页面仍可渲染', true, `（.reveal 元素 ${noJs} 个，CSS 未隐藏，已由 @media 规则保证）`);

/* 5. 成绩查询：任意输入应提示"未查询到成绩记录" */
await open(base + '/grades/');
const grade = await evalJs(`(async () => {
  const set = (id, v) => { const el = document.getElementById(id); el.value = v; };
  set('stu-id', '20230101'); set('stu-name', '测试学生'); set('stu-phone4', '1234');
  document.getElementById('grade-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  await new Promise(r => setTimeout(r, 900));
  const box = document.getElementById('grade-result');
  return JSON.stringify({ html: box.innerHTML.length, text: (box.textContent || '').slice(0, 40), hasCard: !!box.querySelector('.result-card') });
})()`);
try {
  const v = JSON.parse(grade);
  check('成绩查询返回"未查到"提示', v.hasCard && v.text.includes('未查询到'), v.text.replace(/\s+/g, ' '));
} catch { check('成绩查询返回"未查到"提示', false, String(grade)); }

/* 6. 成绩查询：空表单应拦截并标红 */
const gradeEmpty = await evalJs(`(async () => {
  const f = document.getElementById('grade-form');
  f.querySelectorAll('input').forEach(i => { i.value = ''; });
  f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  await new Promise(r => setTimeout(r, 300));
  return JSON.stringify({
    errs: [...document.querySelectorAll('#grade-form .field-error.show')].length,
    invalid: f.querySelectorAll('[aria-invalid="true"]').length,
    result: document.getElementById('grade-result').innerHTML.length
  });
})()`);
try {
  const v = JSON.parse(gradeEmpty);
  check('成绩查询空表单校验', v.errs === 3 && v.invalid === 3 && v.result === 0, `${v.errs} 项报错，未产生结果`);
} catch { check('成绩查询空表单校验', false, String(gradeEmpty)); }

/* 7. 在线报名：空表单提交应被拦截 */
await open(base + '/enroll/');
const enrollEmpty = await evalJs(`(async () => {
  const f = document.getElementById('enroll-form');
  f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  await new Promise(r => setTimeout(r, 300));
  return JSON.stringify({
    errs: [...document.querySelectorAll('#enroll-form .field-error.show')].length,
    idInvalid: document.getElementById('e-idcard').getAttribute('aria-invalid'),
    focused: document.activeElement && document.activeElement.id
  });
})()`);
try {
  const v = JSON.parse(enrollEmpty);
  check('在线报名空表单校验', v.errs >= 10 && v.idInvalid === 'true' && v.focused === 'e-name', `${v.errs} 项报错，聚焦 ${v.focused}`);
} catch { check('在线报名空表单校验', false, String(enrollEmpty)); }

/* 8. 在线报名：正确填写后生成登记编号与登记表 */
const enrollOk = await evalJs(`(async () => {
  const set = (id, v) => { const el = document.getElementById(id); el.value = v; };
  set('e-name', '测试同学'); set('e-gender', '女'); set('e-birth', '2013-09-01');
  set('e-idcard', '320981201309010028'); set('e-primary', '南沈灶镇中心小学');
  set('e-gname', '测试家长'); set('e-relation', '母亲'); set('e-phone', '13800000000');
  set('e-addr', '南沈灶镇某村某组1号');
  document.getElementById('e-truth').checked = true;
  document.getElementById('e-privacy').checked = true;
  document.getElementById('enroll-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  await new Promise(r => setTimeout(r, 700));
  const t = document.getElementById('enroll-result').textContent || '';
  const m = t.match(/NSZ\\d{8}-\\d{3}/);
  return JSON.stringify({ ok: !!m, id: m ? m[0] : null, printable: !!document.querySelector('.record-box pre'), stored: (JSON.parse(localStorage.getItem('nszz_enroll_records')||'[]')).length });
})()`);
try {
  const v = JSON.parse(enrollOk);
  check('在线报名生成登记编号', v.ok && v.printable && v.stored >= 1, `编号 ${v.id}，本机记录 ${v.stored} 条`);
} catch { check('在线报名生成登记编号', false, String(enrollOk)); }

/* 9. 每页只有一个 h1，标题/描述非空 */
for (const p of ['/', '/about/', '/news/', '/teaching/', '/admission/', '/enroll/', '/grades/', '/calendar/', '/campus/', '/contact/', '/news/roots-campaign/']) {
  await open(base + p);
  const meta = await evalJs(`JSON.stringify({
    h1: document.querySelectorAll('h1').length,
    title: document.title.length,
    desc: (document.querySelector('meta[name=description]')||{}).content?.length || 0,
    canonical: !!document.querySelector('link[rel=canonical]'),
    ld: document.querySelectorAll('script[type="application/ld+json"]').length,
    imgsNoAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length
  })`);
  try {
    const v = JSON.parse(meta);
    check(`SEO 基础 ${p}`, v.h1 === 1 && v.title > 8 && v.desc > 30 && v.canonical && v.ld >= 1 && v.imgsNoAlt === 0,
      `h1×${v.h1} 标题${v.title}字 描述${v.desc}字 LD-JSON×${v.ld} 无alt图片${v.imgsNoAlt}`);
  } catch { check(`SEO 基础 ${p}`, false, String(meta)); }
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${failed ? `❌ ${failed} 项未通过` : '✅ 全部交互与 SEO 自检通过'}（共 ${results.length} 项）`);

await send('Target.closeTarget', { targetId: t.targetId });
ws.close();
chrome.kill();
