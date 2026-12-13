// 生成单文件自包含 HTML：把栏目、样式、脚本、校徽全部内嵌进一个 .html
// 用法：node tools/single.mjs [输出文件]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { esc, icon, has, noticeBar, sectionHead, newsCard, CAT } from './ui.mjs';
import * as P from './pages.mjs';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const dist = path.join(root, 'dist');
const site = require('../content/site.json');
const outFile = path.resolve(process.argv[2] || path.join(root, '南沈灶中学官网-单文件版.html'));

/* ---------- 1. 素材 ---------- */
const css = fs.readFileSync(path.join(dist, 'assets', 'css', 'style.css'), 'utf8');
const mainJs = fs.readFileSync(path.join(dist, 'assets', 'js', 'main.js'), 'utf8');
const formsJs = fs.readFileSync(path.join(dist, 'assets', 'js', 'forms.js'), 'utf8');
const searchIndexRaw = JSON.parse(fs.readFileSync(path.join(dist, 'assets', 'search-index.json'), 'utf8'));
const gradesData = JSON.parse(fs.readFileSync(path.join(dist, 'assets', 'grades-data.json'), 'utf8'));
/* 单文件版没有独立文件，把检索结果的网址改写成页内锚点 */
const searchIndex = searchIndexRaw.map((it) => ({
  ...it,
  url: it.url.replace(/^news\/([a-z0-9-]+)\/index\.html$/, '#n-$1')
              .replace(/^news\/index\.html.*$/, '#news')
              .replace(/^([a-z-]+)\/index\.html.*$/, '#$1')
              .replace(/^index\.html.*$/, '#home')
              .replace(/^sitemap\.html$/, '#home')
}));
/* 单文件版内嵌校徽，用极小尺寸，避免把文件撑到 1MB 以上 */
const logoBig = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(dist, 'assets', 'images', 'xiaohui-256.jpg')).toString('base64');
const logoSmall = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(dist, 'assets', 'images', 'xiaohui-96.jpg')).toString('base64');
const logoData = logoBig;

/* ---------- 2. 页面片段 ---------- */
const pages = [
  { key: 'home', label: '首页', page: P.homePage() },
  { key: 'about', label: '学校概况', page: P.aboutPage() },
  { key: 'news', label: '校园新闻', page: P.newsListPage() },
  { key: 'teaching', label: '教学科研', page: P.teachingPage() },
  { key: 'admission', label: '招生工作', page: P.admissionPage() },
  { key: 'enroll', label: '在线报名', page: P.enrollPage() },
  { key: 'grades', label: '成绩查询', page: P.gradesPage() },
  { key: 'calendar', label: '校历', page: P.calendarPage() },
  { key: 'campus', label: '校园风采', page: P.campusPage() },
  { key: 'contact', label: '联系我们', page: P.contactPage() }
];
const articles = P.newsSorted.map((it) => ({ key: 'n-' + it.id, label: it.title, page: P.articlePage(it), item: it }));

const TRANSPARENT = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const TRANSPARENT_SMALL = TRANSPARENT;

/** 把站内链接改写成页内锚点（单文件版没有独立文件） */
function rewrite(html) {
  return html
    /* 单文件版没有独立文件，manifest 引用会 404，去掉 */
    .replace(/<link rel="manifest"[^>]*>\s*/g, '')
    .replace(/href="(?:\.\.\/)*news\/([a-z0-9-]+)\/index\.html[^"]*"/g, 'href="#n-$1"')
    .replace(/href="(?:\.\.\/)*news\/index\.html([^"]*)"/g, 'href="#news"')
    .replace(/href="(?:\.\.\/)*about\/index\.html([^"]*)"/g, 'href="#about"')
    .replace(/href="(?:\.\.\/)*teaching\/index\.html([^"]*)"/g, 'href="#teaching"')
    .replace(/href="(?:\.\.\/)*admission\/index\.html([^"]*)"/g, 'href="#admission"')
    .replace(/href="(?:\.\.\/)*enroll\/index\.html([^"]*)"/g, 'href="#enroll"')
    .replace(/href="(?:\.\.\/)*grades\/index\.html([^"]*)"/g, 'href="#grades"')
    .replace(/href="(?:\.\.\/)*calendar\/index\.html([^"]*)"/g, 'href="#calendar"')
    .replace(/href="(?:\.\.\/)*campus\/index\.html([^"]*)"/g, 'href="#campus"')
    .replace(/href="(?:\.\.\/)*contact\/index\.html([^"]*)"/g, 'href="#contact"')
    .replace(/href="(?:\.\.\/)*sitemap\.html"/g, 'href="#home"')
    .replace(/href="(?:\.\.\/)*index\.html"/g, 'href="#home"')
    /* 因本文件不带独立图片，占位图与校徽统一处理 */
    .replace(/src="(?:\.\.\/)*assets\/images\/[^"]*"/g, `src="${TRANSPARENT_SMALL}"`);
}

/** 去掉深色页头（单文件版每个栏目用统一的小标题代替），并套上 section 容器 */
function toSection(frag, { key, label, sub }) {
  let html = frag.body.replace(/^\s*<section class="page-head">[\s\S]*?<\/section>\s*/, '');
  html = rewrite(html);
  return `    <section class="sf-section" id="${key}"${key === 'home' ? ' data-home="1"' : ''} hidden>
      <div class="sf-head">
        <div class="wrap">
          <h1>${esc(label)}</h1>
          ${sub ? `<p>${esc(sub)}</p>` : ''}
        </div>
      </div>
${html}
    </section>`;
}

const SUB = {
  home: '向下扎根，向上生长 —— 单文件版，双击即用',
  about: '东台市南沈灶镇中学 · 江苏省示范初中 · 始建于 1958 年',
  news: '学校的重要通知、教学活动与校园生活记录',
  teaching: '课堂是扎根的主阵地',
  admission: '免试就近入学 · 不组织任何形式的入学考试',
  enroll: '在线上填写新生信息登记表，到校报名时核对提交',
  grades: '凭学号、姓名与监护人手机号后四位查询本人成绩',
  calendar: '教学与活动安排，一页看全',
  campus: '花园式校园 · 学生社团 · 年度活动',
  contact: '学校地址、电话与办事指引'
};

const sections = [
  ...pages.map((p) => toSection(p.page, { key: p.key, label: p.label, sub: SUB[p.key] })),
  ...articles.map((a) => toSection(a.page, { key: a.key, label: a.item.title, sub: `${CAT[a.item.category]} · ${a.item.date} · ${a.item.author || site.name}` }))
].join('\n\n');

/* ---------- 3. 顶部导航 + 页脚 ---------- */
const navLinks = pages
  .map((p) => `<a class="sf-nav-link" href="#${p.key}" data-nav="${p.key}">${esc(p.label)}</a>`)
  .join('\n          ');

const footer = `  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid footer-grid-5">
        <div>
          <div class="footer-brand">
            <img src="${logoData}" alt="${esc(site.name)}校徽" width="52" height="52" style="border-radius:50%;object-fit:cover">
            <span>
              <span class="fc">${esc(site.name)}</span><br>
              <span class="fe">${esc(site.nameEn)}</span>
            </span>
          </div>
          <p class="ftext">${esc(site.fullName)}始建于 ${esc(site.founded)} 年，${esc(site.honors.slice(0, 3).join(' · '))}。学校秉持「${esc(
  site.philosophy
)}」的办学理念。</p>
          <p class="footer-motto">${esc(site.motto)}</p>
        </div>
        <div>
          <h4>学校</h4>
          <ul>
            <li><a href="#about">学校概况</a></li>
            <li><a href="#about">校史沿革</a></li>
            <li><a href="#about">学校荣誉</a></li>
            <li><a href="#campus">校园风采</a></li>
          </ul>
        </div>
        <div>
          <h4>教育教学</h4>
          <ul>
            <li><a href="#teaching">教学科研</a></li>
            <li><a href="#teaching">教学常规</a></li>
            <li><a href="#campus">学生社团</a></li>
            <li><a href="#calendar">教学与活动安排</a></li>
          </ul>
        </div>
        <div>
          <h4>学生与家长</h4>
          <ul>
            <li><a href="#admission">招生工作</a></li>
            <li><a href="#enroll">在线报名表单</a></li>
            <li><a href="#grades">成绩查询</a></li>
            <li><a href="#news">通知公告</a></li>
          </ul>
        </div>
        <div>
          <h4>联系我们</h4>
          <ul class="ftext" style="list-style:none;padding:0">
            <li>地址：${esc(site.address)}</li>
            ${has(site.phone) ? `<li>电话：${esc(site.phone)}</li>` : ''}
            ${has(site.email) ? `<li>邮箱：${esc(site.email)}</li>` : ''}
            <li><a href="#contact">查看交通与咨询方式 →</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(site.fullName)} 版权所有</span>
        <span>${esc(site.addressFull)}</span>
        <span>单文件版 · 双击即用</span>
      </div>
      ${site.disclaimer && has(site.disclaimer.long) ? `<p class="footer-disclaimer">${esc(site.disclaimer.long)}</p>` : ''}
    </div>
  </footer>`;

/* ---------- 4. 单文件专用补充样式与脚本 ---------- */
const extraCss = `
/* ===== 单文件版补充样式 ===== */
.sf-head { background: radial-gradient(760px 320px at 88% 0%, rgba(70,184,189,.3), transparent 60%), linear-gradient(150deg, var(--green-900), var(--green-700)); color: #fff; padding: 34px 0 38px; }
.sf-head h1 { font-family: var(--font-serif); font-size: clamp(24px, 3.6vw, 34px); letter-spacing: .05em; }
.sf-head p { margin: 10px 0 0; color: rgba(255,255,255,.8); font-size: 15.5px; }
/* 首页自身已有大幅首屏，不再重复一条栏目条 */
.sf-section[data-home] > .sf-head { display: none; }
/* 栏目顶部留出吸顶导航的高度，避免 #hash 定位时标题被盖住 */
.sf-section { scroll-margin-top: var(--header-h); }
.sf-nav-link.active { background: var(--green-100); color: var(--green-700); font-weight: 600; }
.sf-nav-link { flex: none; }
/* 手机端：说明卡 */
.phone-tips { background: #fff; border: 1px solid var(--line); border-radius: var(--radius-lg); padding: 24px 26px; box-shadow: var(--shadow-sm); }
.phone-tips h3 { font-family: var(--font-serif); font-size: 20px; color: var(--green-800); margin-bottom: 6px; }
.phone-tips ol { margin: 14px 0 0; padding-left: 22px; display: grid; gap: 9px; font-size: 15px; color: var(--ink-2); }
@media (max-width: 700px) { .phone-tips { padding: 20px 18px; } }
@media print { .sf-head { background: none; color: #000; } .sf-head h1 { color: #000; } }
`;

const extraJs = `
/* ===== 单文件版：栏目切换 + 校徽注入 ===== */
(function () {
  'use strict';

  /* 校徽：只内嵌两份（大图给首屏徽章，小图给其余位置），其余图片位统一赋值 */
  var BIG = window.__LOGO_BIG__, SMALL = window.__LOGO_SMALL__;
  Array.prototype.forEach.call(document.querySelectorAll('img'), function (img) {
    var w = parseInt(img.getAttribute('width') || '0', 10);
    img.src = w >= 150 ? BIG : SMALL;
  });

  var sections = Array.prototype.slice.call(document.querySelectorAll('.sf-section'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));

  function show(key, push) {
    var found = false;
    sections.forEach(function (s) {
      var on = s.id === key;
      s.hidden = !on;
      if (on) found = true;
    });
    if (!found) { sections[0].hidden = false; key = sections[0].id; }
    navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-nav') === key); });
    /* 手机端：切完栏目把导航收起，让内容占满屏幕 */
    var nav = document.querySelector('.site-nav'), tg = document.querySelector('.nav-toggle');
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      if (tg) tg.setAttribute('aria-expanded', 'false');
    }
    document.title = key === 'home'
      ? '南沈灶中学官网｜向下扎根，向上生长 · 东台市南沈灶镇中学'
      : (function () {
          var s = document.getElementById(key);
          if (!s) return '南沈灶中学';
          var n = s.querySelector('.sf-head h1');
          var t = n ? n.textContent.trim() : (s.querySelector('h1') ? s.querySelector('h1').textContent.trim() : '');
          return (t ? t + '｜' : '') + '南沈灶中学';
        })();
    if (push !== false) window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function fromHash() { return (location.hash || '#home').slice(1); }
  window.addEventListener('hashchange', function () { show(fromHash()); });
  show(fromHash(), false);

  /* 首页上的"查看详情"等锚点也走本函数 */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var key = a.getAttribute('href').slice(1);
    var el = document.getElementById(key);
    if (el && el.classList.contains('sf-section')) setTimeout(function () { show(key); }, 0);
  });
})();
`;

/* ---------- 5. 组装 ---------- */
/* 校徽 base64 只在文件里保留 2 份（顶栏 + 页脚），其余 <img> 先用 1×1 透明占位，
   页面加载后由脚本统一赋值，避免同一份 base64 重复上百次。 */
const sectionsClean = sections.split(logoData).join(TRANSPARENT);

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'School',
    name: site.fullName,
    alternateName: [site.shortName, '南沈灶镇中学', '东台市南沈灶中学', 'Nanshenzao Middle School'],
    url: site.siteUrl.replace(/\/+$/, '') + '/',
    logo: site.siteUrl.replace(/\/+$/, '') + '/assets/images/logo-512.png',
    slogan: site.motto,
    foundingDate: site.founded,
    ...(has(site.phone) ? { telephone: site.phone } : {}),
    ...(has(site.email) ? { email: site.email } : {}),
    ...(site.disclaimer && has(site.disclaimer.badge) ? { disambiguatingDescription: site.disclaimer.badge } : {}),
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'CN',
      addressRegion: '江苏省',
      addressLocality: '盐城市东台市',
      streetAddress: '南沈灶镇',
      postalCode: site.postalCode
    },
    description: `${site.fullName}（南沈灶中学）始建于${site.founded}年，江苏省示范初中、江苏省绿色学校，主题「${site.motto}」。`
  }
];

const html = `<!DOCTYPE html>
<html lang="zh-CN" data-prefix="">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>南沈灶中学官网｜向下扎根，向上生长 · 东台市南沈灶镇中学</title>
<meta name="description" content="${esc(
  `${site.fullName}（南沈灶中学）始建于${site.founded}年，江苏省示范初中、江苏省绿色学校。主题「${site.motto}」。本站为单文件版官网，含学校概况、校园新闻、通知公告、招生工作、在线报名、成绩查询、校历与联系方式。`
)}">
<meta name="keywords" content="${esc(site.keywords.join(','))}">
<meta name="author" content="${esc(site.fullName)}">
<meta name="robots" content="index,follow">
<meta name="theme-color" content="#0b261b">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${esc(site.name)}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="${logoSmall}">
<link rel="apple-touch-icon" href="${logoSmall}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.fullName)}">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="南沈灶中学官网｜向下扎根，向上生长">
<meta property="og:description" content="${esc(`${site.fullName} · ${site.tagline}。单文件版官网，双击即用。`)}">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<script>document.documentElement.classList.add('js');</script>
<script>window.__SEARCH_INDEX__ = ${JSON.stringify(searchIndex)};
window.__GRADES_DATA__ = ${JSON.stringify(gradesData)};
window.__LOGO_BIG__ = ${JSON.stringify(logoBig)};
window.__LOGO_SMALL__ = ${JSON.stringify(logoSmall)};</script>
<style>
${css}
${extraCss}
</style>
</head>
<body>
<a class="skip-link" href="#main">跳到主要内容</a>
${noticeBar()}
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="#home" aria-label="${esc(site.name)} 首页">
        <img src="${logoSmall}" alt="${esc(site.name)}校徽" width="46" height="46">
        <span class="brand-text">
          <span class="brand-cn">${esc(site.name)}</span>
          <span class="brand-en">${esc(site.nameEn)}</span>
        </span>
      </a>
      <button class="nav-toggle" type="button" aria-label="展开导航" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="site-nav" aria-label="主导航">
        ${navLinks}
        <span class="search-box">
          <label class="sr-only" for="site-search">站内检索</label>
          <input id="site-search" type="search" placeholder="检索站内内容" autocomplete="off">
          <div class="search-results" id="search-results" role="listbox" aria-label="检索结果"></div>
        </span>
      </nav>
    </div>
  </header>
<main id="main">
${sectionsClean}
</main>
${footer}
<button class="to-top" type="button" aria-label="回到顶部">${icon.up}</button>
<script>
${mainJs}
${formsJs}
${extraJs}
</script>
</body>
</html>
`;

fs.writeFileSync(outFile, html, 'utf8');
const kb = (fs.statSync(outFile).size / 1024).toFixed(0);
console.log(`✅ 单文件版已生成：${path.relative(root, outFile)}（${kb} KB）`);
console.log(`   内含 ${pages.length} 个栏目、${articles.length} 篇文章；样式、脚本、校徽、数据全部内嵌。`);
