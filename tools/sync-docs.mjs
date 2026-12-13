// 把 dist/ 同步到 docs/（GitHub Pages 从 main 分支的 /docs 发布）
// 用法：node tools/sync-docs.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const dist = path.join(root, 'dist');
const docs = path.join(root, 'docs');

if (!fs.existsSync(dist)) {
  console.error('✗ 找不到 dist/，请先执行 node tools/build.mjs');
  process.exit(1);
}

fs.rmSync(docs, { recursive: true, force: true });
fs.mkdirSync(docs, { recursive: true });

let n = 0;
function copy(from, to) {
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, e.name);
    const d = path.join(to, e.name);
    if (e.isDirectory()) {
      fs.mkdirSync(d, { recursive: true });
      copy(s, d);
    } else {
      fs.copyFileSync(s, d);
      n++;
    }
  }
}
copy(dist, docs);

// GitHub Pages 用 .nojekyll 跳过 Jekyll 处理
fs.writeFileSync(path.join(docs, '.nojekyll'), '', 'utf8');

console.log(`✅ docs/ 已同步：${n} 个文件`);
console.log('   下一步：git add -A && git commit -m "更新内容" && git push');
