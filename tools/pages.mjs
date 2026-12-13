// 各栏目页面（返回 { out, depth, slug, title, desc, keywords, body, jsonLd } ）
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const site = require('../content/site.json');
const people = require('../content/people.json');
const news = require('../content/news.json');
import { CAT, esc, icon, has, fmtDate, fmtDateShort, pageHead, sectionHead, newsCard } from './ui.mjs';
import { leadership, facilities, clubs, admissions, events } from './data.mjs';
import { calendarPage, gradesPage, enrollPage } from './pages-forms.mjs';
export { calendarPage, gradesPage, enrollPage };

const newsSorted = [...news.items].sort((a, b) => (a.date < b.date ? 1 : -1));
const pinned = newsSorted.filter((n) => n.pinned);
const homeNews = [...pinned, ...newsSorted.filter((n) => !n.pinned)].slice(0, 6);
const notices = newsSorted.filter((n) => n.category === 'notice').slice(0, 4);

const TBC = '<span style="color:#cf2418">待补充</span>';
const bc = (name, url) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: '首页', item: site.siteUrl.replace(/\/+$/, '') + '/index.html' },
    { '@type': 'ListItem', position: 2, name, item: site.siteUrl.replace(/\/+$/, '') + '/' + url }
  ]
});

/* ============================ 首页 ============================ */
export function homePage() {
  const facts = [
    { i: icon.leaf, t: `江苏省示范初中 · 建校于 ${site.founded} 年` },
    { i: icon.pin, t: `${site.address}` },
    ...(has(site.phone) ? [{ i: icon.phone, t: `电话 ${site.phone}` }] : []),
    ...(has(site.email) ? [{ i: icon.mail, t: `邮箱 ${site.email}` }] : [])
  ];
  const body = `
    <section class="hero">
      <div class="wrap hero-inner">
        <div>
          <span class="hero-eyebrow"><span class="dot"></span>${esc(site.fullName)} · 非官方网站</span>
          <h1><span class="accent">向下扎根</span>，向上生长</h1>
          <div class="hero-en">${esc(site.nameEn)} · SINCE ${esc(site.founded)}</div>
          <p class="hero-lead">${esc(site.tagline)}。${esc(site.fullName)}以「${esc(
    site.philosophy
  )}」为办学理念，把根基扎进课堂与乡土，把成长交给时间与坚持。</p>
          <div class="hero-cta">
            <a class="btn btn-primary" href="admission/index.html">${icon.arrow}查看招生说明</a>
            <a class="btn btn-ghost" href="about/index.html">走进南沈灶中学</a>
          </div>
          <div class="hero-facts">
            ${facts.map((f) => `<div>${f.i}<span>${esc(f.t)}</span></div>`).join('\n            ')}
          </div>
        </div>
        <div class="hero-card">
          <div class="seal"><img src="assets/images/logo-512.png" alt="${esc(site.name)}校徽" width="190" height="190"></div>
          <div class="hc-name">${esc(site.name)}</div>
          <div class="hc-en">${esc(site.nameEn)}</div>
          <div class="hc-motto">${esc(site.motto)}</div>
        </div>
      </div>
    </section>

    <section class="section tight">
      <div class="wrap">
        <div class="stats">
          ${site.stats
            .map(
              (s) => `          <div class="stat reveal">
            <div class="sv">${esc(s.value)}<small>${esc(s.unit)}</small></div>
            <div class="sl">${esc(s.label)}</div>
            <div class="sn">${esc(s.note)}</div>
          </div>`
            )
            .join('\n')}
        </div>
        <p class="switch-note">数据来源：学校公开简介（校园占地 37886 ㎡、建筑面积 12527 ㎡、绿化面积 15766 ㎡、24 个教学班）。在校生人数、教职工人数等每年变动数据，请以学校最新公布为准。</p>
      </div>
    </section>

    <section class="section alt" id="zhagen">
      <div class="wrap">
        ${sectionHead({
          kicker: '办学主题',
          title: '一棵树的长法：根扎得深，才长得高',
          sub: '我们把育人这件事，分成两个方向：向下，把根扎稳；向上，让枝叶各得其所。'
        })}
        <div class="theme-grid">
          <article class="theme-card root reveal">
            <div class="tc-sub">${esc(site.spirit.root.sub)}</div>
            <h3>${esc(site.spirit.root.title)}</h3>
            <p>${esc(site.spirit.root.text)}</p>
            <ul>${site.spirit.root.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
          </article>
          <article class="theme-card grow reveal">
            <div class="tc-sub">${esc(site.spirit.grow.sub)}</div>
            <h3>${esc(site.spirit.grow.title)}</h3>
            <p>${esc(site.spirit.grow.text)}</p>
            <ul>${site.spirit.grow.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
          </article>
        </div>
        <div class="grid grid-3" style="margin-top:26px">
          <div class="card reveal">
            <h3>修德以规，立规以实</h3>
            <p>治校方略落细为可执行的常规：班班有公约，周周有评价，习惯养成看得见、测得出。</p>
          </div>
          <div class="card reveal">
            <h3>课堂是扎根的主阵地</h3>
            <p>以学为中心，向四十五分钟要质量，控制作业总量、提高作业质量，把减负增效做在课堂上。</p>
          </div>
          <div class="card reveal">
            <h3>乡土是最厚的土壤</h3>
            <p>扎根南沈灶，服务桑梓。让孩子认识脚下的土地，也懂得将来要回到这片土地上来。</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="news">
      <div class="wrap">
        ${sectionHead({
          kicker: '校园新闻',
          title: '学校推文',
          sub: '记录每一次扎根，也记录每一次生长。'
        })}
        <div class="news-grid">
          ${homeNews.map((n) => newsCard(n, '')).join('\n')}
        </div>
        <div style="margin-top:34px;text-align:center">
          <a class="btn btn-outline" href="news/index.html">查看全部新闻与公告${icon.arrow}</a>
        </div>
      </div>
    </section>

    <section class="section cream" id="notice">
      <div class="wrap">
        <div class="grid grid-2" style="align-items:start;gap:36px">
          <div>
            ${sectionHead({ kicker: '通知公告', title: '最新通知', sub: '招生、开学、安全等事项，第一时间发布。' })}
            <div class="list">
              ${notices
                .map(
                  (n) => `              <a class="list-item reveal" href="news/${n.id}/index.html">
                <span class="li-date">${fmtDateShort(n.date)}</span>
                <span class="li-title"><span class="cat">${esc(CAT[n.category])}</span>${esc(n.title)}</span>
                <span class="li-tag">${(n.tags || [])[0] ? '#' + esc(n.tags[0]) : ''}</span>
              </a>`
                )
                .join('\n')}
            </div>
          </div>
          <div>
            ${sectionHead({ kicker: '学校荣誉', title: '这些年，学校获得的认可', sub: '荣誉属于过去，它提醒我们继续把根基扎稳。' })}
            <div class="honor-cloud">
              ${site.honors.map((h) => `<span>${esc(h)}</span>`).join('\n              ')}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="students">
      <div class="wrap">
        ${sectionHead({
          kicker: '成长榜样',
          title: '在校学生与校友风采',
          sub: '他们从这里出发，把「扎根」两个字带到了各自的岗位上。'
        })}
        <div class="grid grid-3">
          ${people.students
            .map(
              (p) => `          <a class="card person reveal" href="campus/index.html#shetuan">
            <span class="avatar">${esc(p.name.replace(/[「」]/g, '').slice(0, 1))}</span>
            <span class="p-name">${esc(p.name)}</span>
            <span class="role">${esc(p.grade)} | ${esc(p.title)}</span>
            <span class="p-text">${esc(p.text)}</span>
            <span class="tags" style="justify-content:center;margin-top:12px"><span>${esc(p.tag)}</span></span>
          </a>`
            )
            .join('\n')}
        </div>
        <div class="grid grid-3" style="margin-top:26px">
          ${people.alumni
            .map(
              (p) => `          <a class="card person reveal" href="campus/index.html#shetuan">
            <span class="avatar">${esc(p.name.replace(/[「」]/g, '').slice(0, 1))}</span>
            <span class="p-name">${esc(p.name)}</span>
            <span class="role">${esc(p.year)} | ${esc(p.title)}</span>
            <span class="p-text">${esc(p.text)}</span>
            <span class="tags" style="justify-content:center;margin-top:12px"><span>${esc(p.tag)}</span></span>
          </a>`
            )
            .join('\n')}
        </div>
        <p class="switch-note">以上学生与校友信息为栏目示例，请在正式发布前替换为经本人及家长同意的真实材料。</p>
      </div>
    </section>

    <section class="section tight">
      <div class="wrap">
        <div class="grid grid-4">
          <a class="card reveal" href="admission/index.html" style="display:flex;flex-direction:column;gap:6px">
            <span style="font-size:24px">📋</span>
            <span style="font-size:17.5px;font-weight:700;color:var(--green-800)">招生工作</span>
            <span style="font-size:14.5px;color:var(--ink-2)">招生对象、材料清单、流程时间表与家长常见问题。</span>
            <span style="font-size:14px;font-weight:600;color:var(--green-600);margin-top:auto">查看说明 →</span>
          </a>
          <a class="card reveal" href="enroll/index.html" style="display:flex;flex-direction:column;gap:6px">
            <span style="font-size:24px">✍️</span>
            <span style="font-size:17.5px;font-weight:700;color:var(--green-800)">在线报名</span>
            <span style="font-size:14.5px;color:var(--ink-2)">在线填写新生信息登记表，生成登记编号，到校核验更省时。</span>
            <span style="font-size:14px;font-weight:600;color:var(--green-600);margin-top:auto">开始填写 →</span>
          </a>
          <a class="card reveal" href="grades/index.html" style="display:flex;flex-direction:column;gap:6px">
            <span style="font-size:24px">🔍</span>
            <span style="font-size:17.5px;font-weight:700;color:var(--green-800)">成绩查询</span>
            <span style="font-size:14.5px;color:var(--ink-2)">凭学号、姓名与监护人手机后四位，查询本人成绩与评语。</span>
            <span style="font-size:14px;font-weight:600;color:var(--green-600);margin-top:auto">前往查询 →</span>
          </a>
          <a class="card reveal" href="calendar/index.html" style="display:flex;flex-direction:column;gap:6px">
            <span style="font-size:24px">🗓</span>
            <span style="font-size:17.5px;font-weight:700;color:var(--green-800)">校历</span>
            <span style="font-size:14.5px;color:var(--ink-2)">开学、期中期末、中考、放假与校园活动，一页看全。</span>
            <span style="font-size:14px;font-weight:600;color:var(--green-600);margin-top:auto">查看校历 →</span>
          </a>
        </div>
      </div>
    </section>

    <section class="section tight">
      <div class="wrap">
        <details class="phone-tips reveal">
          <summary style="cursor:pointer;font-family:var(--font-serif);font-size:19px;color:var(--green-800);font-weight:700">
            手机上怎么看？点这里（不用装任何 App）
          </summary>
          <p style="margin:14px 0 0;color:var(--ink-2);font-size:15px">
            本站是纯网页，手机浏览器（Safari / Chrome / 微信内置浏览器 / QQ 浏览器 / UC）都能直接打开，所有栏目与功能与电脑上一致。
          </p>
          <ol>
            <li><b>手机直接看官网：</b>用手机浏览器打开学校官网网址即可（本页右上角检索、各栏目、报名表都能用）。</li>
            <li><b>微信里打开：</b>把网址发到微信，点开后按右上角「⋯」→「在浏览器打开」，功能更完整（可打印、可下载）。</li>
            <li><b>换成电脑上的样子：</b>手机浏览器菜单里选「请求桌面网站 / 电脑版」，版面会按电脑宽度排版。</li>
            <li><b>加到手机桌面：</b>Safari 点「分享」→「添加到主屏幕」；Chrome 点「⋮」→「添加到主屏幕」。之后像 App 一样一点就开，仍然是网页，无需安装。</li>
            <li><b>打印校历、报名表：</b>手机浏览器菜单里选「打印」，或选「存储为 PDF / 保存到文件」，即可得到 PDF。</li>
          </ol>
        </details>
      </div>
    </section>

    <section class="section tight">
      <div class="wrap">
        <div class="cta-band reveal">
          <div>
            <h2>想了解学校的招生与入学安排？</h2>
            <p>招生说明、材料清单与常见问题已整理成页，也可直接来电咨询。</p>
          </div>
          <div style="display:flex;gap:12px;flex-wrap:wrap">
            <a class="btn btn-primary" href="admission/index.html">${icon.arrow}招生工作</a>
            <a class="btn btn-ghost" href="contact/index.html">联系我们</a>
          </div>
        </div>
      </div>
    </section>
`;
  return {
    out: 'index.html',
    depth: 0,
    slug: 'index.html',
    title: `${site.name}官网｜${site.motto} · ${site.fullName}`,
    desc: `${site.fullName}（南沈灶中学）始建于${site.founded}年，江苏省示范初中、江苏省绿色学校。学校主题「${site.motto}」，现设24个教学班。本页提供学校概况、校园新闻、通知公告、招生说明与联系方式。`,
    keywords: ['南沈灶中学官网', '南沈灶中学招生', '向下扎根 向上生长'],
    body,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: `${site.fullName}官网`,
        url: site.siteUrl.replace(/\/+$/, '') + '/',
        inLanguage: 'zh-CN',
        publisher: { '@type': 'School', name: site.fullName }
      }
    ]
  };
}

/* ============================ 学校概况 ============================ */
export function aboutPage() {
  const body = `
${pageHead({
  crumb: [{ url: 'about/index.html', label: '学校概况' }],
  title: '学校概况',
  sub: `${site.fullName}始建于 ${site.founded} 年，坐落于范公堤畔的南沈灶镇，是一所全日制农村初级中学。`
})}

    <section class="section">
      <div class="wrap">
        <div class="grid grid-2" style="gap:44px;align-items:start">
          <div class="reveal">
            ${sectionHead({ kicker: '学校简介', title: '扎根乡土六十余载', sub: '' })}
            <p>${esc(site.fullName)}始建于${esc(site.founded)}年，学校占地面积 37886 平方米，建筑面积 12527 平方米，绿化面积 15766 平方米。现设 24 个教学班，是一所规模适中、管理精细的农村初级中学。</p>
            <p>半个多世纪风雨兼程，学校铸就了「${esc(site.philosophy)}」的办学理念，彰显了「${esc(
    site.strategy
  )}」的治校方略，连续多年被评为「人民满意单位」。</p>
            <p>学校是江苏省示范初中、江苏省基本实现教育现代化合格学校、江苏省绿色学校，并先后获得盐城市规范化学校、依法治校示范校、德育工作先进学校、东台市文明单位、教育工作先进集体、素质教育示范校、花园式单位等称号。</p>
            <p>${esc(site.origin)}</p>
            <div class="notice-bar" style="margin-top:20px">
              <span>${icon.pin}</span>
              <span><strong>地址：</strong>${esc(site.address)}${has(site.phone) ? `　<strong>电话：</strong>${esc(site.phone)}` : ''}${has(site.email) ? `　<strong>邮箱：</strong>${esc(site.email)}` : ''}</span>
            </div>
          </div>
          <div class="reveal">
            <div class="img-placeholder" style="aspect-ratio:4/3">
              <span class="ph-inner">
                <span>校园全景 / 校门实拍图</span>
                <span class="ph-tag">把图片存入 images/ 目录，并将本段替换为图片标签（src 指向 ../images/ 下的文件，alt 写校园说明）</span>
              </span>
            </div>
            <div class="grid grid-2" style="margin-top:18px">
              <div class="stat"><div class="sv">37886<small>㎡</small></div><div class="sl">校园占地</div><div class="sn">绿化 15766 ㎡</div></div>
              <div class="stat"><div class="sv">${esc(site.founded)}<small>年</small></div><div class="sl">建校年份</div><div class="sn">办学六十余载</div></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section alt" id="lishi">
      <div class="wrap">
        ${sectionHead({ kicker: '校史沿革', title: '时间轴上的南沈灶中学', sub: '下面的节点中，标注「待补充」的年份与事件，请由校史办核实后填写。' })}
        <div class="grid grid-2" style="gap:40px;align-items:start">
          <div class="timeline reveal">
            <div class="timeline-item">
              <div class="year">1958 年</div>
              <p>学校前身创办，南沈灶镇第一所中学在此起步，从此灶火不熄、书声不绝。</p>
            </div>
            <div class="timeline-item">
              <div class="year">「待补充」</div>
              <p>校舍改建 / 扩建，办学条件逐步改善（请填写具体年份与事项）。</p>
            </div>
            <div class="timeline-item">
              <div class="year">「待补充」</div>
              <p>通过江苏省示范初中评估验收（请填写具体年份）。</p>
            </div>
            <div class="timeline-item">
              <div class="year">「待补充」</div>
              <p>获评江苏省绿色学校（请填写具体年份）。</p>
            </div>
            <div class="timeline-item">
              <div class="year">今天</div>
              <p>24 个教学班、在校学生一千余人，以「${esc(site.motto)}」为育人主线，向高质量乡村教育迈进。</p>
            </div>
          </div>
          <div class="reveal">
            <h3 style="font-size:19px;color:var(--green-800);margin-bottom:12px">校名释义</h3>
            <p>${esc(site.origin)}</p>
            <h3 style="font-size:19px;color:var(--green-800);margin:22px 0 12px">办学理念与治校方略</h3>
            <p><strong>办学理念：</strong>${esc(site.philosophy)}</p>
            <p><strong>治校方略：</strong>${esc(site.strategy)}</p>
            <p><strong>育人主线：</strong>${esc(site.motto)}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="banzi">
      <div class="wrap">
        ${sectionHead({ kicker: '管理团队', title: '领导班子与处室分工', sub: '职责公开，方便家长按事找人、一次办成。' })}
        <div class="table-wrap reveal">
          <table>
            <caption class="sr-only" style="position:absolute;left:-9999px">南沈灶中学领导班子与处室分工</caption>
            <thead><tr><th>职务</th><th>姓名</th><th>主要职责</th></tr></thead>
            <tbody>
              ${leadership
                .map((l) => `<tr><td>${esc(l.role)}</td><td>${TBC}</td><td>${esc(l.duty)}</td></tr>`)
                .join('\n              ')}
            </tbody>
          </table>
        </div>
        <p class="switch-note">请按实际情况填写姓名与联系方式；如需公示办公室电话，可在表格中加一列。</p>
      </div>
    </section>

    <section class="section alt" id="banxue">
      <div class="wrap">
        ${sectionHead({ kicker: '办学条件', title: '把设施用在离学生最近的地方', sub: '' })}
        <div class="grid grid-3">
          ${facilities
            .map(
              (f) => `          <div class="card reveal">
            <div style="font-size:26px;line-height:1">${f.icon}</div>
            <h3 style="margin-top:10px">${esc(f.title)}</h3>
            <p>${esc(f.text)}</p>
          </div>`
            )
            .join('\n')}
        </div>
      </div>
    </section>

    <section class="section" id="rongyu">
      <div class="wrap">
        ${sectionHead({ kicker: '学校荣誉', title: '荣誉称号一览', sub: '以下称号来自学校公开简介，如有更新请以最新文件为准。' })}
        <div class="honor-cloud reveal">
          ${site.honors.map((h) => `<span>${esc(h)}</span>`).join('\n          ')}
        </div>
      </div>
    </section>
`;
  return {
    out: 'about/index.html',
    depth: 1,
    slug: 'about/index.html',
    title: `学校概况｜${site.name}简介、校史与办学条件`,
    desc: `${site.fullName}简介：始建于${site.founded}年，占地37886平方米，24个教学班，江苏省示范初中、江苏省绿色学校。含校史沿革、办学理念「${site.philosophy}」、领导班子分工、办学条件与荣誉称号。`,
    keywords: ['南沈灶中学简介', '南沈灶中学校史', '南沈灶中学地址', '东台市南沈灶镇中学 荣誉'],
    body,
    jsonLd: [bc('学校概况', 'about/index.html')]
  };
}

/* ============================ 校园新闻 ============================ */
export function newsListPage() {
  const groups = [
    { key: 'news', title: '校园新闻' },
    { key: 'notice', title: '通知公告' },
    { key: 'teaching', title: '教学科研' },
    { key: 'life', title: '校园生活' },
    { key: 'admission', title: '招生工作' }
  ];
  const body = `
${pageHead({
  crumb: [{ url: 'news/index.html', label: '校园新闻' }],
  title: '校园新闻与通知公告',
  sub: '学校的重要通知、教学活动与校园生活记录，均在此栏目发布。'
})}

    <section class="section">
      <div class="wrap">
        <div class="switch-note" style="margin-bottom:26px">
          提示：本栏目现有内容为栏目示例稿（已按学校公开信息与常规工作撰写）。请各处室核实后替换为真实通知再对外发布，避免与事实不符。
        </div>
        <div class="news-grid">
          ${newsSorted.slice(0, 6).map((n) => newsCard(n, '../')).join('\n')}
        </div>
      </div>
    </section>

    <section class="section alt">
      <div class="wrap">
        ${groups
          .map((g) => {
            const items = newsSorted.filter((n) => n.category === g.key);
            if (!items.length) return '';
            return `        <div data-cat="${esc(g.key)}" style="margin-bottom:40px">
          <h2 style="font-family:var(--font-serif);font-size:23px;color:var(--green-800);padding-left:14px;border-left:4px solid var(--green-400)">${esc(
            g.title
          )}<span style="font-size:14px;color:var(--muted);font-weight:400;margin-left:10px">${items.length} 条</span></h2>
          <div class="list" style="margin-top:16px">
            ${items
              .map(
                (n) => `            <a class="list-item" href="${n.id}/index.html">
              <span class="li-date">${fmtDateShort(n.date)}</span>
              <span class="li-title">${esc(n.title)}</span>
              <span class="li-tag">${(n.tags || [])[0] ? '#' + esc(n.tags[0]) : ''}</span>
            </a>`
              )
              .join('\n')}
          </div>
        </div>`;
          })
          .join('\n')}
      </div>
    </section>
`;
  return {
    out: 'news/index.html',
    depth: 1,
    slug: 'news/index.html',
    title: `校园新闻与通知公告｜${site.name}`,
    desc: `${site.name}校园新闻栏目：发布学校通知公告、开学安排、招生说明、教学科研动态与校园活动记录。按校园新闻、通知公告、教学科研、校园生活、招生工作分类浏览。`,
    keywords: ['南沈灶中学新闻', '南沈灶中学通知', '南沈灶中学开学通知', '南沈灶中学招生公告'],
    body,
    jsonLd: [
      bc('校园新闻', 'news/index.html'),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `${site.name}校园新闻列表`,
        itemListElement: newsSorted.map((n, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: n.title,
          url: `${site.siteUrl.replace(/\/+$/, '')}/news/${n.id}/index.html`
        }))
      }
    ]
  };
}

/* ============================ 文章页 ============================ */
export function articlePage(item) {
  const cat = CAT[item.category] || '校园新闻';
  const related = newsSorted.filter((n) => n.id !== item.id && n.category === item.category).slice(0, 4);
  const fallback = newsSorted.filter((n) => n.id !== item.id).slice(0, 4);
  const rel = related.length ? related : fallback;
  const body = `
${pageHead({
  crumb: [
    { url: '../../news/index.html', label: '校园新闻' },
    { url: 'index.html', label: item.title }
  ],
  title: item.title,
  sub: `${cat} · 发布于 ${fmtDate(item.date)} · ${item.author || site.name}`
})}

    <section class="section">
      <div class="wrap article-layout">
        <article class="article">
          <p class="lead-summary">${esc(item.summary)}</p>
          <div class="article-meta">
            <span>${icon.calendar} ${fmtDate(item.date)}</span>
            <span>来源：${esc(item.author || site.name)}</span>
            <span>栏目：${esc(cat)}</span>
          </div>
          <div class="article-body">
${renderArticleBody(item)}
          </div>
          <div class="article-foot">
            <div class="tags">${(item.tags || []).map((t) => `<span>#${esc(t)}</span>`).join('')}</div>
            <a class="btn btn-outline btn-sm" href="../../news/index.html">返回新闻列表</a>
          </div>
        </article>
        <aside class="sidebar">
          <div class="card">
            <h3>相关阅读</h3>
            <ul>
              ${rel
                .map(
                  (n) => `<li><a href="../${n.id}/index.html">${esc(n.title)}<span class="sd">${fmtDateShort(n.date)} · ${esc(
                    CAT[n.category]
                  )}</span></a></li>`
                )
                .join('\n              ')}
            </ul>
          </div>
          <div class="card">
            <h3>咨询与联系</h3>
            <p style="font-size:14.5px;color:var(--ink-2);margin:0 0 10px">地址：${esc(site.address)}${has(site.phone) ? `<br>电话：${esc(site.phone)}` : ''}${has(site.email) ? `<br>邮箱：${esc(site.email)}` : ''}</p>
            <a class="btn btn-primary btn-sm" href="../../contact/index.html">${icon.arrow}查看联系方式</a>
          </div>
          <div class="card">
            <h3>学校主题</h3>
            <p style="font-family:var(--font-serif);font-size:18px;letter-spacing:.16em;color:var(--green-700);margin:0">${esc(
              site.motto
            )}</p>
          </div>
        </aside>
      </div>
    </section>
`;
  return {
    out: `news/${item.id}/index.html`,
    depth: 2,
    slug: `news/${item.id}/index.html`,
    title: `${item.title}｜${site.name}`,
    desc: item.summary,
    keywords: (item.tags || []).concat([cat, site.name]),
    body,
    type: 'article',
    published: item.date,
    jsonLd: [
      bc(item.title, `news/${item.id}/index.html`),
      {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: item.title,
        description: item.summary,
        datePublished: item.date,
        dateModified: item.date,
        inLanguage: 'zh-CN',
        articleSection: cat,
        keywords: (item.tags || []).join(','),
        author: { '@type': 'Organization', name: item.author || site.fullName },
        publisher: { '@type': 'School', name: site.fullName, logo: { '@type': 'ImageObject', url: `${site.siteUrl.replace(/\/+$/, '')}/assets/images/logo-512.png` } },
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${site.siteUrl.replace(/\/+$/, '')}/news/${item.id}/index.html` }
      }
    ]
  };
}

function renderArticleBody(item) {
  return (item.body || [])
    .map((b) => {
      if (b.type === 'h') return `            <h2>${esc(b.text)}</h2>`;
      if (b.type === 'ul') return `            <ul>\n${b.items.map((i) => `              <li>${esc(i)}</li>`).join('\n')}\n            </ul>`;
      if (b.type === 'quote') return `            <blockquote><p>${esc(b.text)}</p></blockquote>`;
      if (b.type === 'img')
        return `            <figure><div class="img-placeholder" style="aspect-ratio:16/9"><span class="ph-inner"><span>${esc(
          b.caption || '此处放置活动实拍图片'
        )}</span><span class="ph-tag">图片待补充</span></span></div>${
          b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''
        }</figure>`;
      return `            <p>${esc(b.text)}</p>`;
    })
    .join('\n');
}

/* ============================ 教学科研 ============================ */
export function teachingPage() {
  const posts = newsSorted.filter((n) => n.category === 'teaching').slice(0, 3);
  const body = `
${pageHead({
  crumb: [{ url: 'teaching/index.html', label: '教学科研' }],
  title: '教学科研',
  sub: '课堂是扎根的主阵地。我们把功夫下在备课、上课、作业与评价这四件事上。'
})}

    <section class="section">
      <div class="wrap">
        ${sectionHead({ kicker: '课程与课堂', title: '开齐开足国家课程，办出乡土特色', sub: '' })}
        <div class="grid grid-3">
          <div class="card reveal"><h3>国家课程</h3><p>严格执行国家课程方案与课程标准，开齐开足开好每一门课，不挤占体育、艺术、劳动与综合实践课时。</p></div>
          <div class="card reveal"><h3>课堂提质</h3><p>以学为中心，落实「双减」要求，向四十五分钟要质量。常态化开展推门听课、同课异构与作业设计研讨。</p></div>
          <div class="card reveal"><h3>作业管理</h3><p>控制总量、提高质量，推行分层作业与作业公示制度，把时间还给学生，把睡眠还给成长。</p></div>
          <div class="card reveal"><h3>质量监控</h3><p>期中质量分析做到「到题、到课、到人」，形成改进清单并跟踪落实，不排名、不贴标签。</p></div>
          <div class="card reveal"><h3>教师发展</h3><p>师徒结对、一课一评、一月一议；鼓励教师参加教学基本功比赛与课题研究，为教师教育人生搭建平台。</p></div>
          <div class="card reveal"><h3>乡土特色课程</h3><p>依托南沈灶镇的盐垦文化与乡土资源，开发劳动实践与地方文化类校本内容，让课程扎根脚下的土地。</p></div>
        </div>
      </div>
    </section>

    <section class="section alt" id="jihua">
      <div class="wrap">
        ${sectionHead({ kicker: '教学常规', title: '一节课背后的四件事', sub: '把常规做实，成绩是自然的结果。' })}
        <div class="grid grid-2" style="gap:34px">
          <div class="card reveal">
            <h3>1. 备：集体备课 + 个人复备</h3>
            <p>同学科每周固定时间集体备课，统一目标与重难点；教师结合本班学情二次备课，教案上要能看出「为谁而备」。</p>
          </div>
          <div class="card reveal">
            <h3>2. 教：以学为中心</h3>
            <p>减少满堂讲，增加学生说、做、练、评的时间。问题设计要有梯度，让不同层次的学生都有可答之问。</p>
          </div>
          <div class="card reveal">
            <h3>3. 批：面批与二次批改</h3>
            <p>作业全批全改，重点学生面批面改；错题要求订正并回批，教师从错题中读出教学的漏点。</p>
          </div>
          <div class="card reveal">
            <h3>4. 评：过程性评价</h3>
            <p>课堂表现、作业质量、单元过关与阶段性检测相结合，评价结果用于改进教学，而不是用于给学生排队。</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        ${sectionHead({ kicker: '教研动态', title: '最近的教研活动', sub: '' })}
        ${
          posts.length
            ? `<div class="list">${posts
                .map(
                  (n) => `<a class="list-item" href="../news/${n.id}/index.html">
                <span class="li-date">${fmtDateShort(n.date)}</span>
                <span class="li-title">${esc(n.title)}</span>
                <span class="li-tag">教科研</span>
              </a>`
                )
                .join('')}</div>`
            : '<p>暂无教研动态。</p>'
        }
        <div style="margin-top:24px"><a class="btn btn-outline" href="../news/index.html?c=teaching">查看全部教学科研动态${icon.arrow}</a></div>
      </div>
    </section>

    <section class="section alt">
      <div class="wrap">
        ${sectionHead({ kicker: '学生发展', title: '五育并举，各展所长', sub: '' })}
        <div class="grid grid-3">
          ${clubs
            .map(
              (c) => `          <div class="card reveal"><h3>${esc(c.name)}</h3><p>${esc(c.text)}</p></div>`
            )
            .join('\n')}
        </div>
      </div>
    </section>
`;
  return {
    out: 'teaching/index.html',
    depth: 1,
    slug: 'teaching/index.html',
    title: `教学科研｜${site.name}课程、课堂与教研`,
    desc: `${site.name}教学科研栏目：国家课程开齐开足、课堂提质与作业管理、期中质量分析「到题到课到人」、教师专业成长与师徒结对、社团课程与五育并举的具体做法。`,
    keywords: ['南沈灶中学 教学', '南沈灶中学 教研', '南沈灶中学 课程', '乡村初中 课堂提质'],
    body,
    jsonLd: [bc('教学科研', 'teaching/index.html')]
  };
}

/* ============================ 招生工作 ============================ */
export function admissionPage() {
  const body = `
${pageHead({
  crumb: [{ url: 'admission/index.html', label: '招生工作' }],
  title: '招生工作',
  sub: '南沈灶镇施教区内的小学毕业生，均可免试就近入学。'
})}

    <section class="section">
      <div class="wrap">
        <div class="notice-bar reveal" style="margin-bottom:30px">
          <span>${icon.calendar}</span>
          <span><strong>重要提示：</strong>${esc(admissions.verifyNote)}我校严格执行义务教育「免试就近入学」政策，<strong>不组织任何形式的入学考试或面试</strong>，从未委托任何机构或个人代办招生，也不收取与入学挂钩的费用。</span>
        </div>
        <div class="grid grid-2" style="gap:36px;align-items:start">
          <div class="reveal">
            ${sectionHead({ kicker: '招生对象', title: '谁可以报名', sub: '' })}
            <ul style="list-style:none;padding:0;display:grid;gap:12px">
              <li>✅ 南沈灶镇施教区内的小学应届毕业生</li>
              <li>✅ 符合东台市随迁子女入学政策的适龄少年</li>
              <li>✅ 因家庭迁居等原因需转入我校的初中在读学生（按转学流程办理）</li>
            </ul>
            <p style="margin-top:16px">学校按市教育局划定的施教区范围接收新生，班额按上级规定控制。入学后实行均衡编班，不设重点班、快慢班。</p>
          </div>
          <div class="reveal">
            ${sectionHead({ kicker: '所需材料', title: '现场报名带什么', sub: '' })}
            <ul style="list-style:none;padding:0;display:grid;gap:12px">
              ${admissions.docs.map((d) => `<li>📄 ${esc(d)}</li>`).join('\n              ')}
            </ul>
            <p class="switch-note">材料清单以当年度市教育局公布的要求为准，如有变化学校将及时在「通知公告」栏目更新。</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section alt" id="liucheng">
      <div class="wrap">
        ${sectionHead({ kicker: '招生流程', title: '从关注政策到正式开学', sub: '按时间顺序办好每一步，不必来回跑。' })}
        <div class="table-wrap reveal">
          <table>
            <caption class="sr-only" style="position:absolute;left:-9999px">南沈灶中学招生工作流程</caption>
            <thead><tr><th>时间</th><th>事项</th><th>说明</th></tr></thead>
            <tbody>
              ${admissions.timeline
                .map((t) => `<tr><td>${esc(t.when)}</td><td>${esc(t.what)}</td><td>${esc(t.detail)}</td></tr>`)
                .join('\n              ')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section" id="faq">
      <div class="wrap">
        ${sectionHead({ kicker: '常见问题', title: '家长最常问的几个问题', sub: '' })}
        <div class="grid grid-2">
          ${admissions.faq
            .map(
              (f, i) => `          <div class="card reveal">
            <h3>Q${i + 1}. ${esc(f.q)}</h3>
            <p>${esc(f.a)}</p>
          </div>`
            )
            .join('\n')}
        </div>
      </div>
    </section>

    <section class="section alt" id="zixun">
      <div class="wrap">
        <div class="cta-band reveal">
          <div>
            <h2>还有问题？直接联系我们</h2>
            <p>招生期间学校设现场咨询点，也可电话咨询。工作日 8:30—11:30、14:30—17:00。</p>
          </div>
          <div style="display:flex;gap:12px;flex-wrap:wrap">
            <a class="btn btn-primary" href="../contact/index.html">${icon.arrow}联系方式与交通</a>
          </div>
        </div>
      </div>
    </section>
`;
  return {
    out: 'admission/index.html',
    depth: 1,
    slug: 'admission/index.html',
    title: `招生工作｜${site.name}小升初招生说明、材料与流程`,
    desc: `${site.name}招生说明：招生对象为南沈灶镇施教区内小学应届毕业生及符合政策的随迁子女，免试就近入学，不组织入学考试。含报名材料清单、招生流程时间表与常见问题解答。`,
    keywords: ['南沈灶中学招生', '南沈灶中学报名', '南沈灶中学小升初', '南沈灶镇中学 招生电话', '东台市初中招生'],
    body,
    jsonLd: [
      bc('招生工作', 'admission/index.html'),
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: admissions.faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      }
    ]
  };
}

/* ============================ 校园风采 ============================ */
export function campusPage() {
  const body = `
${pageHead({
  crumb: [{ url: 'campus/index.html', label: '校园风采' }],
  title: '校园风采',
  sub: `${site.name}绿化面积 15766 平方米，是东台市「花园式单位」「最佳校园」。`
})}

    <section class="section">
      <div class="wrap">
        ${sectionHead({ kicker: '校园相册', title: '四季校园', sub: '以下为图片位：请把校园实拍照片放入 images/ 目录，并替换对应位置。' })}
        <div class="grid grid-3">
          ${['春 · 教学楼前的花木', '夏 · 操场与绿荫', '秋 · 校园主干道', '冬 · 雪后的校园', '教室一角', '运动场上的少年']
            .map(
              (t) => `          <div class="reveal"><div class="img-placeholder" style="aspect-ratio:4/3"><span class="ph-inner"><span>${esc(
                t
              )}</span><span class="ph-tag">待替换为实拍图片</span></span></div></div>`
            )
            .join('\n')}
        </div>
        <p class="switch-note">建议图片尺寸不小于 1200×800 像素，文件控制在 300KB 以内；上传前请确认已获得肖像权许可。</p>
      </div>
    </section>

    <section class="section alt" id="shetuan">
      <div class="wrap">
        ${sectionHead({ kicker: '学生社团', title: '让每个孩子都有自己的舞台', sub: '一人一项兴趣，一班一个特色，一期一次展示。' })}
        <div class="grid grid-3">
          ${clubs
            .map((c) => `          <div class="card reveal"><h3>${esc(c.name)}</h3><p>${esc(c.text)}</p></div>`)
            .join('\n')}
        </div>
      </div>
    </section>

    <section class="section" id="huodong">
      <div class="wrap">
        ${sectionHead({ kicker: '校园活动', title: '一年里的校园大事', sub: '把成长做成看得见的仪式与节日。' })}
        <div class="timeline reveal">
          ${events
            .map(
              (e) => `          <div class="timeline-item">
            <div class="year">${esc(e.name)}</div>
            <p><strong>${esc(e.when)}</strong>　${esc(e.text)}</p>
          </div>`
            )
            .join('\n')}
        </div>
      </div>
    </section>

    <section class="section alt" id="minsheng">
      <div class="wrap">
        ${sectionHead({ kicker: '后勤保障', title: '吃住行，都是育人的一部分', sub: '' })}
        <div class="grid grid-3">
          <div class="card reveal"><h3>食堂</h3><p>食品卫生等级 A 级单位，定点采购、索证索票、每餐留样，实行校领导与教师陪餐制度，定期邀请家长参与监督。</p></div>
          <div class="card reveal"><h3>住宿</h3><p>为有需要的学生提供住宿条件，配备生活指导老师，实行夜间巡查与就寝点名制度，保障住宿生安全。</p></div>
          <div class="card reveal"><h3>安全</h3><p>东台市「平安校园」单位。定期组织应急疏散演练与安全隐患排查，落实门卫管理、来访登记与护学岗制度。</p></div>
        </div>
      </div>
    </section>
`;
  return {
    out: 'campus/index.html',
    depth: 1,
    slug: 'campus/index.html',
    title: `校园风采｜${site.name}校园环境、社团与活动`,
    desc: `${site.name}校园风采：绿化面积15766平方米的花园式校园，东台市「最佳校园」。含校园相册、学生社团（阅读、书法、合唱、篮球、科技、志愿服务）、年度校园活动日历与食堂住宿安全等后勤保障说明。`,
    keywords: ['南沈灶中学校园', '南沈灶中学社团', '南沈灶中学图片', '花园式校园'],
    body,
    jsonLd: [bc('校园风采', 'campus/index.html')]
  };
}

/* ============================ 联系我们 ============================ */
export function contactPage() {
  const body = `
${pageHead({
  crumb: [{ url: 'contact/index.html', label: '联系我们' }],
  title: '联系我们',
  sub: '按事找人，一次办成。以下为学校地址、联系方式与办事指引。'
})}

    <section class="section">
      <div class="wrap">
        <div class="grid grid-2" style="gap:36px;align-items:start">
          <div class="reveal">
            ${sectionHead({ kicker: '基本信息', title: '学校地址与联系方式', sub: '' })}
            <div class="table-wrap">
              <table>
                <tbody>
                  <tr><th style="width:110px">学校名称</th><td>${esc(site.fullName)}（简称：${esc(site.name)}）</td></tr>
                  <tr><th>学校地址</th><td>${esc(site.addressFull)}</td></tr>
                  <tr><th>邮政编码</th><td>${esc(site.postalCode)}</td></tr>
                  <tr><th>联系电话</th><td>${has(site.phone) ? esc(site.phone) : '—'}</td></tr>
                  ${has(site.email) ? `<tr><th>电子邮箱</th><td>${esc(site.email)}</td></tr>` : ''}
                  <tr><th>咨询时间</th><td>工作日 8:30—11:30、14:30—17:00（节假日及寒暑假除外）</td></tr>
                  <tr><th>办学性质</th><td>公办全日制初级中学（江苏省示范初中）</td></tr>
                </tbody>
              </table>
            </div>
            <p class="switch-note">本站为个人爱好制作的网页作品，非学校官方站点；地址、电话等联系方式请以学校官方公布为准。</p>
          </div>
          <div class="reveal">
            ${sectionHead({ kicker: '到校路线', title: '怎么来学校', sub: '' })}
            <div class="img-placeholder" style="aspect-ratio:16/10">
              <span class="ph-inner">
                <span>校园位置示意图 / 地图截图</span>
                <span class="ph-tag">可截图后在 images/ 中替换，或在此嵌入在线地图</span>
              </span>
            </div>
            <ul style="list-style:none;padding:0;display:grid;gap:12px;margin-top:20px">
              <li>🚌 公交：南沈灶镇内公交至「南沈灶镇政府」站，步行即到（具体线路请以当地公交信息为准）。</li>
              <li>🚗 自驾：导航搜索「东台市南沈灶镇中学」，校门外设临时停车区域，请勿在校门口长时间停留。</li>
              <li>🚶 步行：镇区学生建议步行上下学，注意交通信号与来往车辆。</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section alt" id="banshi">
      <div class="wrap">
        ${sectionHead({ kicker: '办事指引', title: '家长最常办的事，找谁办', sub: '' })}
        <div class="table-wrap reveal">
          <table>
            <thead><tr><th>办理事项</th><th>负责处室</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>招生报名与学籍咨询</td><td>教务处</td><td>施教区认定、报名材料、转学与休复学办理</td></tr>
              <tr><td>学生在校表现与心理关怀</td><td>德育处</td><td>班级管理、家校沟通、心理健康与资助申请</td></tr>
              <tr><td>食堂、住宿与校舍报修</td><td>总务处</td><td>就餐安排、住宿申请、设施报修与安全反映</td></tr>
              <tr><td>教学建议与教师沟通</td><td>教务处 / 年级组</td><td>课程与作业意见、教学常规反馈</td></tr>
              <tr><td>宣传投稿与信息发布</td><td>校长办公室</td><td>校园新闻投稿、公众号信息核对</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        ${sectionHead({ kicker: '沟通建议', title: '家校沟通，这样更顺畅', sub: '' })}
        <div class="grid grid-3">
          <div class="card reveal"><h3>先找班主任</h3><p>孩子在校的具体情况，班主任最清楚。日常沟通建议先通过班级群或电话联系班主任，避免多头反映。</p></div>
          <div class="card reveal"><h3>预约再面谈</h3><p>需与处室或校领导面谈，请提前电话预约时间，学校将安排专门场所与人员接待，保证沟通质量。</p></div>
          <div class="card reveal"><h3>实名反映问题</h3><p>对学校工作的意见与建议，欢迎实名反映。学校承诺件件有回音，涉及学生隐私的信息一律保密。</p></div>
        </div>
      </div>
    </section>
`;
  return {
    out: 'contact/index.html',
    depth: 1,
    slug: 'contact/index.html',
    title: `联系我们｜${site.name}地址、电话与办事指引`,
    desc: `${site.name}联系方式：地址${site.address}，含招生报名、学籍转学、德育与心理关怀、食堂住宿报修等事项的负责处室与办事指引，以及到校交通路线说明。`,
    keywords: ['南沈灶中学电话', '南沈灶中学地址', '南沈灶中学怎么走', '南沈灶镇中学 联系方式'],
    body,
    jsonLd: [
      bc('联系我们', 'contact/index.html'),
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: `${site.name}联系方式`,
        description: `${site.fullName}地址、电话与办事指引`,
        about: {
          '@type': 'School',
          name: site.fullName,
          ...(has(site.phone) ? { telephone: site.phone } : {}),
          ...(has(site.email) ? { email: site.email } : {})
        }
      }
    ]
  };
}

/* ============================ 404 ============================ */
export function notFoundPage() {
  const body = `
    <section class="section" style="min-height:52vh;display:grid;place-items:center;text-align:center">
      <div class="wrap">
        <div style="font-family:var(--font-serif);font-size:76px;color:var(--green-400);line-height:1">404</div>
        <h1 style="font-family:var(--font-serif);font-size:30px;color:var(--green-800);margin:10px 0 14px">这页没有找到</h1>
        <p style="color:var(--muted)">也许链接写错了，或者页面已经调整。回到首页，或用上方的检索框找找看。</p>
        <div style="margin-top:22px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <a class="btn btn-primary" href="/index.html">${icon.arrow}返回首页</a>
          <a class="btn btn-outline" href="/news/index.html">校园新闻</a>
        </div>
      </div>
    </section>`;
  return {
    out: '404.html',
    depth: 0,
    slug: '404.html',
    title: `页面未找到｜${site.name}`,
    desc: '您访问的页面不存在，请返回首页或使用站内检索。',
    keywords: ['404'],
    body,
    noindex: true
  };
}

export const allPages = [
  homePage,
  aboutPage,
  newsListPage,
  teachingPage,
  admissionPage,
  enrollPage,
  gradesPage,
  calendarPage,
  campusPage,
  contactPage,
  notFoundPage
];
export { newsSorted };
