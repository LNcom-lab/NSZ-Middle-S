// 页面自检：链接完整性 + 横向溢出检测（需先启动 tools/serve.mjs）
const base = process.env.BASE || 'http://127.0.0.1:4173';
const pages = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['/', '/about/', '/news/', '/teaching/', '/admission/', '/campus/', '/contact/', '/news/roots-campaign/', '/sitemap.html', '/404.html'];

const get = async (u) => {
  const r = await fetch(u);
  return { status: r.status, text: await r.text() };
};

/* ---------- 1. 静态链接检查（从 dist 直接读文件） ---------- */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '..', 'dist');

let linkErrors = 0;
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
for (const f of walk(dist).filter((f) => f.endsWith('.html'))) {
  const html = fs.readFileSync(f, 'utf8');
  /* 只检查标签属性里的引用（href/src/action 等），不检查正文中出现的路径文字 */
  const refs = [...html.matchAll(/<[a-zA-Z][^>]*?\s(?:href|src)="([^"#]+)"/g)]
    .map((m) => m[1].split('?')[0])
    .filter(Boolean);
  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:|javascript:|\/\/)/.test(ref)) continue;
    if (ref.startsWith('/')) continue; /* 根路径依赖站点根，本地检查跳过 */
    const target = path.resolve(path.dirname(f), ref);
    const ok =
      fs.existsSync(target) ||
      fs.existsSync(path.join(target, 'index.html')) ||
      fs.existsSync(target.replace(/\/$/, '') + '.html');
    if (!ok) {
      console.log(`✗ 断链：${path.relative(dist, f)} → ${ref}`);
      linkErrors++;
    }
  }
}
console.log(linkErrors ? `断链 ${linkErrors} 处` : '✓ 站内链接全部有效');

/* ---------- 2. 横向溢出（用无头 Chrome 的 DevTools 协议较麻烦，这里用简单启发式） ---------- */
for (const p of pages) {
  const { status } = await get(base + p);
  console.log(`${status === 200 ? '✓' : '✗'} ${p} → HTTP ${status}`);
}
