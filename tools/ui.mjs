// 页面骨架与可复用组件（纯字符串拼接，无第三方依赖）
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const site = require('../content/site.json');
const newsData = require('../content/news.json');
export { site };

export const CAT = newsData.categories;
export const NAV = [
  { url: 'index.html', label: '首页' },
  { url: 'about/index.html', label: '学校概况' },
  { url: 'news/index.html', label: '校园新闻' },
  { url: 'teaching/index.html', label: '教学科研' },
  { url: 'admission/index.html', label: '招生工作' },
  { url: 'enroll/index.html', label: '在线报名' },
  { url: 'grades/index.html', label: '成绩查询' },
  { url: 'calendar/index.html', label: '校历' },
  { url: 'campus/index.html', label: '校园风采' },
  { url: 'contact/index.html', label: '联系我们' }
];

export const esc = (s) =>
  String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const attr = esc;

/** 字段有值才渲染（联系方式/备案号留空时整行不输出） */
export const has = (v) => v != null && String(v).trim() !== '';

export const icon = {
  pin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  phone: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5c0-.6.4-1 1-1h3l2 5-2 1.4a12 12 0 0 0 6 6L15 14l5 2v3c0 .6-.4 1-1 1A16 16 0 0 1 4 5Z"/></svg>',
  mail: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>',
  calendar: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  leaf: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V9"/><path d="M12 9c0-3 2.4-6 7-6 0 4.2-2.8 7-7 7Z"/><path d="M12 14c-3.4 0-6-2.2-6-5.6C9.4 8.4 12 10.6 12 14Z"/></svg>',
  arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>',
  up: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V6"/><path d="m6 12 6-6 6 6"/></svg>'
};

export const fmtDate = (iso) => {
  const [y, m, d] = String(iso).split('-');
  return `${y}年${Number(m)}月${Number(d)}日`;
};
export const fmtDateShort = (iso) => {
  const [y, m, d] = String(iso).split('-');
  return `${y}/${m}/${d}`;
};

const abs = (p) => site.siteUrl.replace(/\/+$/, '') + '/' + String(p).replace(/^\/+/, '');

/** 站点声明条（每页顶部）：本站非官方，为个人爱好制作 */
export function noticeBar() {
  const d = site.disclaimer || {};
  if (!has(d.bar)) return '';
  return `  <div class="site-notice" role="note">
    <div class="wrap">${has(d.badge) ? `<strong>${esc(d.badge)}</strong>` : ''}<span>${esc(d.bar)}</span></div>
  </div>`;
}

/** 页面骨架 */
export function shell({ depth = 0, slug = 'index.html', title, desc, keywords = [], body, jsonLd = [], ogImage = 'assets/images/og-cover.jpg', type = 'website', published, modified, noindex = false, extraJs = [], inlineData = false }) {
  const prefix = depth === 0 ? '' : '../'.repeat(depth);
  const canonical = abs(slug);
  const kw = [...new Set([...site.keywords, ...keywords])].join(',');
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'School',
      name: site.fullName,
      alternateName: [site.shortName, '南沈灶镇中学', '东台市南沈灶中学', 'Nanshenzao Middle School'],
      url: abs(''),
      logo: abs('assets/images/logo-512.png'),
      image: abs(ogImage),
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
      areaServed: '江苏省盐城市东台市南沈灶镇',
      description: desc,
      keywords: kw,
      sameAs: site.githubUrl ? [site.githubUrl] : undefined,
      potentialAction: {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: abs('index.html') + '?q={search_term_string}' },
        'query-input': 'required name=search_term_string'
      }
    },
    ...jsonLd
  ];
  return `<!DOCTYPE html>
<html lang="zh-CN" data-prefix="${prefix}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${attr(desc)}">
<meta name="keywords" content="${attr(kw)}">
<meta name="author" content="${attr(site.fullName)}">
<meta name="robots" content="${noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large'}">
<meta name="theme-color" content="#0b261b">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${attr(site.name)}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="format-detection" content="telephone=no">
<link rel="manifest" href="${prefix}manifest.webmanifest">
<link rel="canonical" href="${attr(canonical)}">
<meta property="og:type" content="${attr(type)}">
<meta property="og:site_name" content="${attr(site.fullName)}">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(desc)}">
<meta property="og:url" content="${attr(canonical)}">
<meta property="og:image" content="${attr(abs(ogImage))}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${attr(title)}">
<meta name="twitter:description" content="${attr(desc)}">
<meta name="twitter:image" content="${attr(abs(ogImage))}">
${published ? `<meta property="article:published_time" content="${attr(published)}">\n` : ''}${modified ? `<meta property="article:modified_time" content="${attr(modified)}">\n` : ''}${inlineData ? `<script src="${prefix}assets/js/data-inline.js"></script>\n` : ''}<link rel="icon" href="${prefix}favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="192x192" href="${prefix}assets/images/logo-192.png">
<link rel="apple-touch-icon" href="${prefix}assets/images/logo-180.png">
<link rel="stylesheet" href="${prefix}assets/css/style.css">
<script>document.documentElement.classList.add('js');</script>
<script type="application/ld+json">${JSON.stringify(ld.filter(Boolean))}</script>
</head>
<body>
<a class="skip-link" href="#main">跳到主要内容</a>
${noticeBar()}
${header({ depth, slug })}
<main id="main">
${body}
</main>
${footer({ depth })}
<button class="to-top" type="button" aria-label="回到顶部">${icon.up}</button>
<script src="${prefix}assets/js/main.js" defer></script>
${extraJs.map((f) => `<script src="${prefix}assets/js/${f}" defer></script>`).join('\n')}
</body>
</html>
`;
}

/** 顶栏 */
export function header({ depth = 0, slug = '' }) {
  const prefix = depth === 0 ? '' : '../'.repeat(depth);
  const links = NAV.map((n) => {
    const active = n.url === slug ? ' class="active" aria-current="page"' : '';
    return `<a href="${prefix}${n.url}"${active}>${esc(n.label)}</a>`;
  }).join('\n        ');  return `  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="${prefix}index.html" aria-label="${attr(site.name)} 首页">
        <img src="${prefix}assets/images/logo-120.png" alt="${attr(site.name)}校徽" width="46" height="46">
        <span class="brand-text">
          <span class="brand-cn">${esc(site.name)}</span>
          <span class="brand-en">${esc(site.nameEn)}</span>
        </span>
      </a>
      <button class="nav-toggle" type="button" aria-label="展开导航" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="site-nav" aria-label="主导航">
        ${links}
        <span class="search-box">
          <label class="sr-only" for="site-search">站内检索</label>
          <input id="site-search" type="search" placeholder="检索站内内容" autocomplete="off">
          <div class="search-results" id="search-results" role="listbox" aria-label="检索结果"></div>
        </span>
      </nav>
    </div>
  </header>`;
}

/** 页脚 */
export function footer({ depth = 0 }) {
  const prefix = depth === 0 ? '' : '../'.repeat(depth);
  const honor = site.honors.slice(0, 3).join(' · ');
  return `  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid footer-grid-5">
        <div>
          <div class="footer-brand">
            <img src="${prefix}assets/images/logo-120.png" alt="${attr(site.name)}校徽" width="52" height="52">
            <span>
              <span class="fc">${esc(site.name)}</span><br>
              <span class="fe">${esc(site.nameEn)}</span>
            </span>
          </div>
          <p class="ftext">${esc(site.fullName)}始建于 ${esc(site.founded)} 年，${esc(honor)}。学校秉持「${esc(site.philosophy)}」的办学理念。</p>
          <p class="footer-motto">${esc(site.motto)}</p>
        </div>
        <div>
          <h4>学校</h4>
          <ul>
            <li><a href="${prefix}about/index.html">学校概况</a></li>
            <li><a href="${prefix}about/index.html#lishi">校史沿革</a></li>
            <li><a href="${prefix}about/index.html#banzi">领导班子</a></li>
            <li><a href="${prefix}about/index.html#rongyu">学校荣誉</a></li>
            <li><a href="${prefix}campus/index.html">校园风采</a></li>
          </ul>
        </div>
        <div>
          <h4>教育教学</h4>
          <ul>
            <li><a href="${prefix}teaching/index.html">教学科研</a></li>
            <li><a href="${prefix}teaching/index.html#jihua">教学常规</a></li>
            <li><a href="${prefix}campus/index.html#shetuan">学生社团</a></li>
            <li><a href="${prefix}news/index.html?c=teaching">教研动态</a></li>
            <li><a href="${prefix}calendar/index.html">教学与活动安排</a></li>
          </ul>
        </div>
        <div>
          <h4>学生与家长</h4>
          <ul>
            <li><a href="${prefix}admission/index.html">招生工作</a></li>
            <li><a href="${prefix}enroll/index.html">在线报名表单</a></li>
            <li><a href="${prefix}grades/index.html">成绩查询</a></li>
            <li><a href="${prefix}news/index.html?c=notice">通知公告</a></li>
            <li><a href="${prefix}calendar/index.html#print">校历打印版</a></li>
          </ul>
        </div>
        <div>
          <h4>联系我们</h4>
          <ul class="ftext" style="list-style:none;padding:0">
            <li>地址：${esc(site.address)}</li>
            ${has(site.phone) ? `<li>电话：${esc(site.phone)}</li>` : ''}
            ${has(site.email) ? `<li>邮箱：${esc(site.email)}</li>` : ''}
            <li><a href="${prefix}contact/index.html">查看交通与咨询方式 →</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(site.fullName)} 版权所有</span>
        <span>${esc(site.addressFull)}</span>
        <span><a href="${prefix}sitemap.html">网站地图</a>${has(site.icp) ? `　${esc(site.icp)}` : ''}</span>
      </div>
      ${site.disclaimer && has(site.disclaimer.long) ? `<p class="footer-disclaimer">${esc(site.disclaimer.long)}</p>` : ''}
    </div>
  </footer>`;
}

/** 深色页头 */
export function pageHead({ crumb = [], title, sub }) {
  const items = [{ url: 'index.html', label: '首页' }, ...crumb];
  return `    <section class="page-head">
      <div class="wrap">
        <nav class="breadcrumb" aria-label="面包屑导航">
          ${items
            .map((c, i) =>
              i === items.length - 1
                ? `<span aria-current="page" style="margin:0">${esc(c.label)}</span>`
                : `<a href="${c.url}">${esc(c.label)}</a><span>/</span>`
            )
            .join('')}
        </nav>
        <h1>${esc(title)}</h1>
        ${sub ? `<p>${esc(sub)}</p>` : ''}
      </div>
    </section>`;
}

/** 区块头 */
export function sectionHead({ kicker, title, sub, center = false }) {
  return `      <div class="section-head${center ? ' center' : ''} reveal">
        ${kicker ? `<div class="kicker">${esc(kicker)}</div>` : ''}
        <h2>${esc(title)}</h2>
        ${sub ? `<p class="section-sub">${esc(sub)}</p>` : ''}
      </div>`;
}

/** 新闻卡 */
export function newsCard(item, prefix = '') {
  const cat = CAT[item.category] || '校园新闻';
  return `        <a class="news-card reveal" href="${prefix}news/${item.id}/index.html">
          <span class="news-cover">
            <span class="cover cv-${item.cover || 'default'}" role="img" aria-label="${attr(item.title)}"></span>
            <span class="cover-pattern"></span>
            <span class="tag">${esc(cat)}</span>
            ${item.pinned ? '<span class="pin">置顶</span>' : ''}
          </span>
          <span class="news-body">
            <span class="news-date">${fmtDateShort(item.date)}</span>
            <span class="nc-title">${esc(item.title)}</span>
            <span class="excerpt">${esc(item.summary)}</span>
            <span class="news-foot">
              <span class="tags">${(item.tags || []).slice(0, 2).map((t) => `<span>#${esc(t)}</span>`).join('')}</span>
              <span class="more">查看详情 →</span>
            </span>
          </span>
        </a>`;
}

/** 正文渲染 */
export function renderBody(blocks = []) {
  return blocks
    .map((b) => {
      if (b.type === 'h') return `      <h2>${esc(b.text)}</h2>`;
      if (b.type === 'ul')
        return `      <ul>\n${b.items.map((i) => `        <li>${esc(i)}</li>`).join('\n')}\n      </ul>`;
      if (b.type === 'quote') return `      <blockquote><p>${esc(b.text)}</p></blockquote>`;
      if (b.type === 'img')
        return `      <figure><div class="img-placeholder" style="aspect-ratio:16/9"><span class="ph-inner"><span>${esc(
          b.caption || '此处放置校园实拍图片'
        )}</span><span class="ph-tag">把图片放到 images/ 目录后替换本段</span></span></div>${
          b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''
        }</figure>`;
      return `      <p>${esc(b.text)}</p>`;
    })
    .join('\n');
}
