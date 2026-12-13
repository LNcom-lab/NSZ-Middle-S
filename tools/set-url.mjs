// 设置正式网址并一次性重新构建三份产物
// 用法：node tools/set-url.mjs https://用户名.github.io/仓库名
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const sitePath = path.join(root, 'content', 'site.json');

const input = (process.argv[2] || '').trim();
if (!input) {
  console.log('用法：node tools/set-url.mjs https://用户名.github.io/仓库名');
  console.log('示例：node tools/set-url.mjs https://zhangsan.github.io/nanshenzao-middle-school');
  process.exit(1);
}

let u;
try {
  u = new URL(input);
} catch {
  console.error('✗ 网址格式不对：' + input);
  console.error('  应形如 https://zhangsan.github.io/nanshenzao-middle-school');
  process.exit(1);
}
if (u.protocol !== 'https:' && u.protocol !== 'http:') {
  console.error('✗ 只支持 http/https 开头的网址');
  process.exit(1);
}

// 去掉末尾斜杠；根站点（用户名.github.io）也保留，不额外加路径
const clean = (u.origin + (u.pathname === '/' ? '' : u.pathname)).replace(/\/+$/, '');

const raw = fs.readFileSync(sitePath, 'utf8');
if (!/"siteUrl"\s*:/.test(raw)) {
  console.error('✗ content/site.json 里找不到 siteUrl 字段');
  process.exit(1);
}
fs.writeFileSync(sitePath, raw.replace(/("siteUrl"\s*:\s*)"[^"]*"/, `$1"${clean}"`), 'utf8');
console.log('· siteUrl 已写入 →', clean);

const steps = [
  { name: '构建站点', args: [path.join(here, 'build.mjs')] },
  { name: '打包纯网页版', args: [path.join(here, 'pack.mjs')] },
  { name: '生成单文件版', args: [path.join(here, 'single.mjs'), path.join(root, '南沈灶中学官网.html')] }
];

for (const s of steps) {
  console.log('\n— ' + s.name + ' —');
  const r = spawnSync(process.execPath, s.args, { stdio: 'inherit', cwd: root });
  if (r.status !== 0) {
    console.error('\n✗ ' + s.name + ' 失败，网址已写入但构建未完成');
    process.exit(r.status || 1);
  }
}

console.log('\n✅ 全站网址已换成：' + clean);
console.log('   canonical / og:url / sitemap.xml / robots.txt 都已同步。');
