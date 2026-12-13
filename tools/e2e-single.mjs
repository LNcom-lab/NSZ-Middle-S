// 单文件版自检：栏目切换、检索、成绩查询、报名表单（file:// 双击打开的场景）
import { spawn } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const file = process.argv[2] || path.resolve(import.meta.dirname, '..', '南沈灶中学官网-单文件版.html');
const url = pathToFileURL(file).href;
const port = 9337;
const profile = path.join(process.env.TEMP || '.', 'dsh-cdp-single');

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
  if (!r.result || !r.result.result) return 'ERR ' + JSON.stringify(r.result || r).slice(0, 200);
  return r.result.result.value;
};
const open = async (hash = '') => {
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false }, s);
  await send('Page.navigate', { url: url + hash }, s);
  await sleep(1600);
};

const results = [];
const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✓' : '✗'} ${n}${d ? ' — ' + d : ''}`); };

/* 1. 首页渲染 */
await open();
const home = await evalJs(`JSON.stringify({
  title: document.title,
  h1: (document.querySelector('#home h1')||{}).textContent || '',
  css: getComputedStyle(document.querySelector('.hero')).backgroundImage.length > 20,
  logoLoaded: document.querySelector('.brand img').naturalWidth > 8,
  nav: document.querySelectorAll('[data-nav]').length,
  sections: document.querySelectorAll('.sf-section').length,
  visible: [...document.querySelectorAll('.sf-section')].filter(s => !s.hidden).map(s => s.id)
})`);
try {
  const v = JSON.parse(home);
  check('首页渲染 + 样式/校徽/导航', v.css && v.logoLoaded && v.nav === 10 && v.sections === 20,
    `栏目 ${v.nav} 个、区块 ${v.sections} 个，当前显示 ${v.visible.join(',')}；h1「${v.h1.trim()}」`);
} catch { check('首页渲染', false, String(home)); }

/* 2. 点导航切换栏目 */
const nav = await evalJs(`(async () => {
  document.querySelector('[data-nav="admission"]').click();
  await new Promise(r => setTimeout(r, 500));
  return JSON.stringify({
    visible: [...document.querySelectorAll('.sf-section')].filter(s => !s.hidden).map(s => s.id),
    active: [...document.querySelectorAll('[data-nav].active')].map(a => a.dataset.nav),
    title: document.title
  });
})()`);
try {
  const v = JSON.parse(nav);
  check('点击导航切换栏目', v.visible.length === 1 && v.visible[0] === 'admission' && v.active[0] === 'admission', `标题变为「${v.title}」`);
} catch { check('点击导航切换栏目', false, String(nav)); }

/* 3. 打开一篇文章 */
const art = await evalJs(`(async () => {
  document.querySelector('[data-nav="news"]').click();
  await new Promise(r => setTimeout(r, 400));
  var card = document.querySelector('#news a[href^="#n-"]');
  card.click();
  await new Promise(r => setTimeout(r, 500));
  var on = [...document.querySelectorAll('.sf-section')].filter(s => !s.hidden)[0];
  return JSON.stringify({ id: on.id, h1: on.querySelector('h1').textContent.trim(), paras: on.querySelectorAll('.article-body p').length });
})()`);
try {
  const v = JSON.parse(art);
  check('打开文章详情', v.id.startsWith('n-') && v.paras > 2, `${v.id}｜${v.h1}｜正文 ${v.paras} 段`);
} catch { check('打开文章详情', false, String(art)); }

/* 4. 站内检索（内嵌索引） */
const search = await evalJs(`(async () => {
  var i = document.getElementById('site-search');
  i.value = '招生';
  i.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 800));
  var p = document.getElementById('search-results');
  return JSON.stringify({ open: p.classList.contains('open'), n: p.querySelectorAll('a').length, first: (p.querySelector('a')||{getAttribute:()=>null}).getAttribute('href') });
})()`);
try {
  const v = JSON.parse(search);
  check('站内检索（单文件内嵌索引）', v.open && v.n > 0, `${v.n} 条，首条 ${v.first}`);
} catch { check('站内检索', false, String(search)); }

/* 5. 点击搜索结果跳到对应内容 */
const jump = await evalJs(`(async () => {
  document.querySelector('#search-results a').click();
  await new Promise(r => setTimeout(r, 600));
  var on = [...document.querySelectorAll('.sf-section')].filter(s => !s.hidden)[0];
  return JSON.stringify({ id: on ? on.id : null });
})()`);
try {
  const v = JSON.parse(jump);
  check('检索结果可跳转', !!v.id, `跳到 ${v.id}`);
} catch { check('检索结果可跳转', false, String(jump)); }

/* 6. 成绩查询 */
await open('#grades');
const grade = await evalJs(`(async () => {
  var set = (id, v) => { document.getElementById(id).value = v; };
  set('stu-id','20230101'); set('stu-name','测试学生'); set('stu-phone4','1234');
  document.getElementById('grade-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  await new Promise(r => setTimeout(r, 900));
  var box = document.getElementById('grade-result');
  return JSON.stringify({ card: !!box.querySelector('.result-card'), text: (box.textContent||'').slice(0,28) });
})()`);
try {
  const v = JSON.parse(grade);
  check('成绩查询（单文件内嵌数据）', v.card, v.text.replace(/\s+/g, ' '));
} catch { check('成绩查询', false, String(grade)); }

/* 7. 在线报名 */
await open('#enroll');
const enroll = await evalJs(`(async () => {
  var set = (id,v) => { document.getElementById(id).value = v; };
  set('e-name','测试同学'); set('e-gender','女'); set('e-birth','2013-09-01');
  set('e-idcard','320981201309010028'); set('e-primary','南沈灶镇中心小学');
  set('e-gname','测试家长'); set('e-relation','母亲'); set('e-phone','13800000000');
  set('e-addr','南沈灶镇某村某组1号');
  document.getElementById('e-truth').checked = true;
  document.getElementById('e-privacy').checked = true;
  document.getElementById('enroll-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  await new Promise(r => setTimeout(r, 700));
  var m = (document.getElementById('enroll-result').textContent||'').match(/NSZ\\d{8}-\\d{3}/);
  return JSON.stringify({ id: m ? m[0] : null });
})()`);
try {
  const v = JSON.parse(enroll);
  check('在线报名生成登记编号', !!v.id, `编号 ${v.id}`);
} catch { check('在线报名', false, String(enroll)); }

/* 8. 直接用 #hash 打开某个栏目（双击后从收藏夹/链接进入的场景） */
for (const [hash, label] of [['#calendar', '校历'], ['#contact', '联系我们'], ['#about', '学校概况']]) {
  await open(hash);
  const r = await evalJs(`(function(){
    var on = [...document.querySelectorAll('.sf-section')].filter(s=>!s.hidden);
    return JSON.stringify({
      on: on.map(s=>s.id),
      h1: on.reduce(function(n,s){ return n + s.querySelectorAll('h1').length; }, 0),
      active: [...document.querySelectorAll('[data-nav].active')].map(a=>a.dataset.nav)
    });
  })()`);
  try {
    const v = JSON.parse(r);
    check(`直接打开 ${label}`, v.on.length === 1 && v.h1 >= 1 && v.active[0] === hash.slice(1),
      `显示 ${v.on.join(',')}，导航高亮 ${v.active.join(',')}`);
  } catch { check(`直接打开 ${label}`, false, String(r)); }
}

const failed = results.filter((x) => !x).length;
console.log(`\n${failed ? `❌ ${failed} 项未通过` : '✅ 单文件版全功能自检通过'}（共 ${results.length} 项）`);

await send('Target.closeTarget', { targetId: t.targetId });
ws.close();
chrome.kill();
