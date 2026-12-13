// 手机端（触摸小屏）完整自检：导航、检索、成绩、报名、校历打印
// 用法：node tools/e2e-mobile.mjs [file:///... | http://127.0.0.1:4173/]
import { spawn } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const arg = process.argv[2];
const isSingle = !arg || arg.endsWith('.html');
const target = arg || path.resolve(import.meta.dirname, '..', '南沈灶中学官网-单文件版.html');
const baseUrl = /^https?:/.test(target) ? target : pathToFileURL(target).href;
const port = 9340;
const profile = path.join(process.env.TEMP || '.', 'dsh-cdp-mobile');

/* iPhone 12 逻辑分辨率 */
const DEV = { width: 390, height: 844, deviceScaleFactor: 3, mobile: true };

const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let pageWs;
for (let i = 0; i < 40 && !pageWs; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const p = list.find((t) => t.type === 'page');
    if (p) pageWs = p.webSocketDebuggerUrl;
  } catch {}
  if (!pageWs) await sleep(250);
}
const ws = new WebSocket(pageWs);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', DEV);
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Emulation.setUserAgentOverride', {
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
});

const evalJs = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  const res = r.result && r.result.result;
  if (res) return res.value;
  return 'ERR ' + JSON.stringify(r.error || r.result).slice(0, 160);
};
const open = async (hash = '') => {
  await send('Page.navigate', { url: baseUrl + hash });
  await sleep(1700);
};

const results = [];
const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✓' : '✗'} ${n}${d ? ' — ' + d : ''}`); };

await open();

/* 1. 视口与横向溢出 */
const layout = await evalJs(`JSON.stringify({
  vw: innerWidth,
  docW: document.documentElement.scrollWidth,
  touch: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
  navToggleVisible: getComputedStyle(document.querySelector('.nav-toggle')).display !== 'none'
})`);
try {
  const v = JSON.parse(layout);
  check('手机视口无横向串版', v.vw === 390 && v.docW <= 391, `视口 ${v.vw}px，文档宽 ${v.docW}px，触摸支持 ${v.touch}`);
} catch { check('手机视口无横向串版', false, String(layout)); }

/* 2. 汉堡菜单 + 横向滚动的栏目条 */
const nav = await evalJs(`(async () => {
  var t = document.querySelector('.nav-toggle'), n = document.querySelector('.site-nav');
  var before = getComputedStyle(n).display;
  t.click();
  await new Promise(r => setTimeout(r, 300));
  var opened = getComputedStyle(n).display;
  var styles = getComputedStyle(n);
  var links = n.querySelectorAll('a').length;
  var scrollable = n.scrollWidth > n.clientWidth;
  /* 点当前栏目（首页）→ 导航应立刻收起；用 preventDefault 避免页面重载打断测量 */
  var first = n.querySelector('a');
  first.addEventListener('click', function (ev) { ev.preventDefault(); }, { once: true });
  first.click();
  await new Promise(r => setTimeout(r, 250));
  var closedAfterClick = getComputedStyle(n).display === 'none';
  return JSON.stringify({
    before: before, opened: opened, overflowX: styles.overflowX,
    links: links, scrollable: scrollable, closedAfterClick: closedAfterClick
  });
})()`);
try {
  const v = JSON.parse(nav);
  check('手机导航：可展开、可横向滑动、点了自动收起',
    v.before === 'none' && v.opened === 'flex' && v.overflowX === 'auto' && v.links >= 10 && v.closedAfterClick,
    `${v.links} 个栏目｜折叠→展开→收起 全部正确｜可横滑 ${v.scrollable}`);
} catch { check('手机导航', false, String(nav)); }

/* 3. 检索（手机键盘输入 + 底部结果卡） */
const search = await evalJs(`(async () => {
  var i = document.getElementById('site-search');
  i.focus();
  i.value = '招生';
  i.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 900));
  var p = document.getElementById('search-results');
  var r = p.getBoundingClientRect();
  return JSON.stringify({
    open: p.classList.contains('open'), n: p.querySelectorAll('a').length,
    w: Math.round(r.width), vw: innerWidth, inView: r.left >= 0 && r.right <= innerWidth + 1, bottom: Math.round(innerHeight - r.bottom)
  });
})()`);
try {
  const v = JSON.parse(search);
  check('手机端站内检索', v.open && v.n > 0 && v.inView, `${v.n} 条，结果卡宽 ${v.w}px 在屏内 ${v.inView}`);
} catch { check('手机端站内检索', false, String(search)); }

/* 4. 成绩查询（触摸填表 → 提示） */
await open(isSingle ? '#grades' : '/grades/');
const grade = await evalJs(`(async () => {
  var set = (id, v) => { var el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  set('stu-id','20230101'); set('stu-name','测试学生'); set('stu-phone4','1234');
  document.getElementById('grade-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  await new Promise(r => setTimeout(r, 900));
  var box = document.getElementById('grade-result');
  return JSON.stringify({ card: !!box.querySelector('.result-card'), text: (box.textContent||'').slice(0, 26) });
})()`);
try {
  const v = JSON.parse(grade);
  check('手机端成绩查询', v.card, v.text.replace(/\s+/g, ' '));
} catch { check('手机端成绩查询', false, String(grade)); }

/* 5. 在线报名（手机端逐项填写 → 生成登记编号） */
await open(isSingle ? '#enroll' : '/enroll/');
const enroll = await evalJs(`(async () => {
  var set = (id,v) => { var el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  set('e-name','测试同学'); set('e-gender','女'); set('e-birth','2013-09-01');
  set('e-idcard','320981201309010028'); set('e-primary','南沈灶镇中心小学');
  set('e-gname','测试家长'); set('e-relation','母亲'); set('e-phone','13800000000');
  set('e-addr','南沈灶镇某村某组1号');
  document.getElementById('e-truth').checked = true;
  document.getElementById('e-privacy').checked = true;
  document.getElementById('enroll-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  await new Promise(r => setTimeout(r, 800));
  var m = (document.getElementById('enroll-result').textContent||'').match(/NSZ\\d{8}-\\d{3}/);
  var saved = 0; try { saved = JSON.parse(localStorage.getItem('nszz_enroll_records')||'[]').length; } catch(e){}
  return JSON.stringify({ id: m ? m[0] : null, saved: saved });
})()`);
try {
  const v = JSON.parse(enroll);
  check('手机端在线报名', !!v.id && v.saved >= 1, `编号 ${v.id}，本机已存 ${v.saved} 条`);
} catch { check('手机端在线报名', false, String(enroll)); }

/* 6. 表单控件点按高度（触摸友好）—— 只量当前可见栏目里的元素 */
const tap = await evalJs(`(function(){
  var scope = null;
  var secs = document.querySelectorAll('.sf-section');
  if (secs.length) { for (var i=0;i<secs.length;i++){ if (!secs[i].hidden) { scope = secs[i]; break; } } }
  scope = scope || document;
  var out = {};
  ['.btn', 'input[type=text]', 'select', 'textarea'].forEach(function(sel){
    var el = scope.querySelector(sel);
    if (!el) { out[sel] = 'n/a'; return; }
    out[sel] = Math.round(el.getBoundingClientRect().height);
  });
  var n = document.querySelector('.nav-toggle');
  out['导航按钮'] = n ? Math.round(n.getBoundingClientRect().height) : 'n/a';
  return JSON.stringify(out);
})()`);
try {
  const v = JSON.parse(tap);
  const nums = Object.values(v).filter((x) => typeof x === 'number');
  const ok = nums.length >= 3 && nums.every((n) => n >= 38);
  check('触摸点按区域足够大（≥38px）', ok, Object.entries(v).map(([k, n]) => `${k}=${n}px`).join('，'));
} catch { check('触摸点按区域足够大', false, String(tap)); }

/* 7. 打印样式（手机"存储为 PDF"路径） */
const printCss = await evalJs(`(function(){
  var found = false;
  for (var i = 0; i < document.styleSheets.length; i++) {
    var rules = document.styleSheets[i].cssRules || [];
    for (var j = 0; j < rules.length; j++) {
      if (rules[j].type === CSSRule.MEDIA_RULE && rules[j].conditionText.indexOf('print') > -1) { found = true; break; }
    }
    if (found) break;
  }
  return JSON.stringify({ printRules: found });
})()`);
try {
  const v = JSON.parse(printCss);
  check('打印 / 存 PDF 样式存在', v.printRules);
} catch { check('打印 / 存 PDF 样式存在', false, String(printCss)); }

/* 8. 手机上打开某个栏目（带 hash / 直接网址） */
const direct = isSingle ? '#calendar' : '/calendar/';
await open(direct);
const cal = await evalJs(`JSON.stringify({
  docW: document.documentElement.scrollWidth,
  vw: innerWidth,
  tables: document.querySelectorAll('.cal-table').length,
  printBtn: !!document.querySelector('[onclick*="print"]')
})`);
try {
  const v = JSON.parse(cal);
  check('手机端打开校历', v.docW <= 391 && v.tables >= 5 && v.printBtn, `${v.tables} 个月份表，无横向溢出（${v.docW}px）`);
} catch { check('手机端打开校历', false, String(cal)); }

const failed = results.filter((x) => !x).length;
console.log(`\n${failed ? `❌ ${failed} 项未通过` : '✅ 手机端（390×844 触摸）全功能自检通过'}（共 ${results.length} 项，对象：${isSingle ? '单文件版' : target}）`);

ws.close();
chrome.kill();
