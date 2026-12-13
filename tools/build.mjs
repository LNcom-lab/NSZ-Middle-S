// 构建脚本：生成 dist/ 静态站点（无第三方依赖）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { shell, esc, CAT, NAV } from './ui.mjs';
import { allPages, articlePage, newsSorted } from './pages.mjs';

const require = createRequire(import.meta.url);
const site = require('../content/site.json');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const dist = path.join(root, 'dist');

const log = (...a) => console.log('·', ...a);

/* ---------- 清理输出目录 ---------- */
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

/* ---------- 复制静态资源 ---------- */
function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, e.name);
    const d = path.join(to, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}
copyDir(path.join(root, 'assets'), path.join(dist, 'assets'));
fs.copyFileSync(path.join(root, 'favicon.ico'), path.join(dist, 'favicon.ico'));
// 用户自备图片目录（校园照片、活动照片等）
if (fs.existsSync(path.join(root, 'images'))) copyDir(path.join(root, 'images'), path.join(dist, 'images'));
log('静态资源已复制');

/* ---------- 生成页面 ---------- */
const written = [];
function write(page) {
  const html = shell(page);
  const out = path.join(dist, page.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html, 'utf8');
  written.push({ out: page.out, loc: page.slug, noindex: !!page.noindex, title: page.title, desc: page.desc });
  log('生成', page.out);
}
for (const factory of allPages) write(factory());
for (const item of newsSorted) write(articlePage(item));

/* ---------- robots.txt ---------- */
const base = site.siteUrl.replace(/\/+$/, '');
fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: ${base}/sitemap.xml\n`,
  'utf8'
);

/* ---------- sitemap.xml ---------- */
const urls = written
  .filter((w) => !w.noindex)
  .map(
    (w) =>
      `  <url>\n    <loc>${base}/${w.out.replace(/index\.html$/, '')}</loc>\n    <changefreq>${w.loc.startsWith('news/') ? 'monthly' : 'weekly'}</changefreq>\n    <priority>${w.out === 'index.html' ? '1.0' : w.loc.startsWith('news/') ? '0.6' : '0.8'}</priority>\n  </url>`
  )
  .join('\n');
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  'utf8'
);

/* ---------- 站内检索索引 ---------- */
const index = [
  ...NAV.map((n) => ({
    title: n.label,
    url: n.url,
    category: '页面',
    keywords: n.label,
    summary:
      {
        'index.html': `${site.name}官网首页：办学主题、校园新闻、通知公告与常用入口`,
        'about/index.html': `${site.name}简介、校史沿革、领导班子分工、办学条件与荣誉称号`,
        'news/index.html': '校园新闻与通知公告，按栏目分类浏览',
        'teaching/index.html': '课程与课堂、教学常规、教研动态、学生社团',
        'admission/index.html': '招生对象、报名材料、招生流程时间表与家长常见问题',
        'enroll/index.html': '新生在线信息登记表，提交后生成登记编号与可打印登记表',
        'grades/index.html': '凭学号、姓名与监护人手机后四位查询本人成绩与教师评语',
        'calendar/index.html': '本学期校历：开学、期中期末、中考、假期与每日作息',
        'campus/index.html': '校园相册、学生社团、年度活动与后勤保障',
        'contact/index.html': `学校地址、电话与到校交通、办事指引`
      }[n.url] || `${site.name}${n.label}栏目`
  })),
  ...newsSorted.map((n) => ({
    title: n.title,
    url: `news/${n.id}/index.html`,
    category: CAT[n.category] || '校园新闻',
    date: n.date,
    keywords: (n.tags || []).join(' ') + ' ' + n.title,
    summary: n.summary,
    /* 正文纯文本，供站内检索匹配（也便于日后接入全文检索） */
    text: (n.body || [])
      .map((b) => b.text || (b.items || []).join(' '))
      .join(' ')
      .slice(0, 1200)
  }))
];
fs.writeFileSync(path.join(dist, 'assets', 'search-index.json'), JSON.stringify(index), 'utf8');

/* ---------- 站点地图页（给访客看的） ---------- */
const sitemapHtml = shell({
  depth: 0,
  slug: 'sitemap.html',
  title: `网站地图｜${site.name}`,
  desc: `${site.name}官网全部栏目与文章索引，便于快速查找通知公告、招生说明与校园新闻。`,
  noindex: true,
  body: `    <section class="page-head"><div class="wrap"><nav class="breadcrumb"><a href="index.html">首页</a><span>/</span><span style="margin:0">网站地图</span></nav><h1>网站地图</h1><p>本站全部栏目与文章索引。</p></div></section>
    <section class="section"><div class="wrap">
      <h2 style="font-family:var(--font-serif);color:var(--green-800)">栏目</h2>
      <div class="list" style="margin-top:14px">${NAV.map(
        (n) => `<a class="list-item" href="${n.url}"><span class="li-date">栏目</span><span class="li-title">${esc(n.label)}</span><span class="li-tag"></span></a>`
      ).join('')}</div>
      <h2 style="font-family:var(--font-serif);color:var(--green-800);margin-top:36px">文章</h2>
      <div class="list" style="margin-top:14px">${newsSorted
        .map(
          (n) =>
            `<a class="list-item" href="news/${n.id}/index.html"><span class="li-date">${n.date}</span><span class="li-title">${esc(
              n.title
            )}</span><span class="li-tag">${esc(CAT[n.category] || '')}</span></a>`
        )
        .join('')}</div>
    </div></section>`
});
fs.writeFileSync(path.join(dist, 'sitemap.html'), sitemapHtml, 'utf8');

/* ---------- .nojekyll（GitHub Pages 需要） ---------- */
fs.writeFileSync(path.join(dist, '.nojekyll'), '', 'utf8');

/* ---------- manifest.webmanifest（"添加到主屏幕"用，全屏无地址栏，无需安装） ---------- */
fs.writeFileSync(
  path.join(dist, 'manifest.webmanifest'),
  JSON.stringify(
    {
      name: site.fullName,
      short_name: site.name,
      description: `${site.fullName}官网 · ${site.motto}`,
      lang: 'zh-CN',
      start_url: './index.html',
      scope: './',
      display: 'standalone',
      orientation: 'portrait-primary',
      background_color: '#fdfcf5',
      theme_color: '#0b261b',
      icons: [
        { src: './assets/images/logo-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: './assets/images/logo-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }
      ],
      shortcuts: [
        { name: '招生工作', url: './admission/index.html' },
        { name: '在线报名', url: './enroll/index.html' },
        { name: '成绩查询', url: './grades/index.html' },
        { name: '校历', url: './calendar/index.html' }
      ]
    },
    null,
    2
  ),
  'utf8'
);

/* ---------- CNAME（自定义域名时取消注释并填写域名） ---------- */
// fs.writeFileSync(path.join(dist, 'CNAME'), 'www.example.edu.cn\n', 'utf8');

console.log(`\n✅ 构建完成：${written.length} 个页面 → ${path.relative(root, dist)}\\`);
