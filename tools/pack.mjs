// 打包"纯网页版"：把数据内嵌进页面，生成一个双击即可打开、功能完整的网站目录
// 用法：node tools/pack.mjs [输出目录]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const dist = path.join(root, 'dist');
const out = path.resolve(process.argv[2] || path.join(root, '纯网页版'));

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('✗ 找不到 dist/index.html，请先执行 npm run build');
  process.exit(1);
}

const log = (...a) => console.log('·', ...a);

/* ---------- 1. 清空并复制 ---------- */
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(dist, out, { recursive: true });
log('已复制 dist →', path.relative(root, out));

/* ---------- 2. 生成内嵌数据文件 ---------- */
const readJson = (p, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return fallback;
  }
};
const searchIndex = readJson(path.join(out, 'assets', 'search-index.json'), []);
const gradesData = readJson(path.join(out, 'assets', 'grades-data.json'), { records: [] });

const inlineJs =
  '/* 纯网页版内嵌数据：由 tools/pack.mjs 生成，供离线（file://）打开时使用。\n' +
  '   改数据请编辑源文件后重新执行 npm run pack。 */\n' +
  'window.__SEARCH_INDEX__ = ' + JSON.stringify(searchIndex) + ';\n' +
  'window.__GRADES_DATA__ = ' + JSON.stringify(gradesData) + ';\n';
fs.writeFileSync(path.join(out, 'assets', 'js', 'data-inline.js'), inlineJs, 'utf8');
log('生成 data-inline.js：检索索引', searchIndex.length, '条，成绩记录', (gradesData.records || []).length, '条');

/* ---------- 3. 给每个页面注入 <script src=".../assets/js/data-inline.js"> ---------- */
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );

let pages = 0;
for (const file of walk(out).filter((f) => f.endsWith('.html'))) {
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('assets/js/data-inline.js')) continue;
  const depth = path.relative(out, file).split(path.sep).length - 1;
  const prefix = depth === 0 ? '' : '../'.repeat(depth);
  const tag = `<script src="${prefix}assets/js/data-inline.js"></script>\n`;
  const m = html.match(/^(\s*)<link rel="stylesheet"/m);
  if (!m) {
    console.warn('  ! 未找到插入点：', path.relative(out, file));
    continue;
  }
  html = html.replace(/(<link rel="stylesheet"[^>]*>\n)/, `$1${tag}`);
  fs.writeFileSync(file, html, 'utf8');
  pages++;
}
log('已为', pages, '个页面注入内嵌数据');

/* ---------- 4. 生成入口说明页（根目录，双击即可） ---------- */
const entry = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="192x192" href="assets/images/logo-192.png">
<link rel="apple-touch-icon" href="assets/images/logo-180.png">
<title>南沈灶中学官网 · 纯网页版</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 32px 20px;
    font-family: "PingFang SC", "Microsoft YaHei", system-ui, sans-serif; color: #1b2621;
    background: radial-gradient(900px 460px at 82% -6%, rgba(70,184,189,.28), transparent 62%),
                linear-gradient(160deg, #0b261b, #17513a);
  }
  .box { width: min(100%, 620px); background: #fff; border-radius: 22px; padding: 40px 38px; box-shadow: 0 28px 70px rgba(0,0,0,.34); }
  h1 { font-size: 27px; margin: 0 0 6px; color: #10382a; letter-spacing: .04em; }
  .en { font-size: 11px; letter-spacing: .24em; color: #6b7a72; }
  .motto { margin: 18px 0 26px; padding: 14px 18px; border-radius: 12px; background: #f1f9f4;
           border-left: 4px solid #4cae7c; font-size: 15px; color: #3c4a43; }
  .go { display: block; text-align: center; padding: 16px; border-radius: 999px; font-size: 17px; font-weight: 700;
        color: #fff; text-decoration: none; background: linear-gradient(120deg, #2f8f60, #1a8c93);
        box-shadow: 0 14px 30px rgba(47,143,96,.34); }
  .go:hover { filter: brightness(1.06); }
  ul { margin: 26px 0 0; padding-left: 20px; font-size: 14.5px; color: #3c4a43; line-height: 2; }
  code { background: #f1f9f4; padding: 1px 6px; border-radius: 6px; font-size: 13.4px; }
  .foot { margin-top: 22px; font-size: 12.5px; color: #6b7a72; text-align: center; }
</style>
</head>
<body>
  <div class="box">
    <h1>南沈灶中学 · 官网</h1>
    <div class="en">NANSHENZAO MIDDLE SCHOOL · SINCE 1958</div>
    <div class="motto">向下扎根，向上生长 —— 纯网页版，双击即用，不需要联网、不需要安装任何软件。</div>
    <a class="go" href="index.html">进入网站首页 →</a>
    <ul>
      <li>本版本把数据内嵌在网页里，直接双击打开也能用<b>站内检索</b>与<b>成绩查询</b>。</li>
      <li>想发布到网上：把本目录里的<b>全部文件</b>上传到服务器或 GitHub Pages 即可。</li>
      <li>想改内容：回到源项目改 <code>content/</code> 下的文件，再执行 <code>npm run build &amp;&amp; npm run pack</code>。</li>
    </ul>
    <div class="foot">@YEAR@ 东台市南沈灶镇中学</div>
  </div>
</body>
</html>
`.replace('@YEAR@', String(new Date().getFullYear()));
fs.writeFileSync(path.join(out, '打开网站.html'), entry, 'utf8');
log('生成入口页 打开网站.html');

/* ---------- 5. 统计 ---------- */
const files = walk(out);
const size = files.reduce((s, f) => s + fs.statSync(f).size, 0);
console.log(`\n✅ 纯网页版已生成：${path.relative(root, out)}\\`);
console.log(`   文件 ${files.length} 个，共 ${(size / 1024).toFixed(0)} KB，入口：打开网站.html`);
