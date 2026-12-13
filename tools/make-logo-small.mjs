// 生成单文件版用的极小尺寸校徽（减小内嵌 base64 体积）
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const sharp = require('C:/Users/LeiNa/AppData/Roaming/npm/node_modules/@deepseek-ai/dsh/node_modules/sharp');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const srcDir = path.join(root, 'assets', 'images');
const outDir = srcDir;
fs.mkdirSync(outDir, { recursive: true });

/* 大图给首屏圆形徽章（190px 显示），小图给顶栏/页脚/文章头像 */
const jobs = [
  ['xiaohui-256.jpg', 256, 78],
  ['xiaohui-96.jpg', 96, 72]
];
for (const [name, size, quality] of jobs) {
  await sharp(path.join(srcDir, 'xiaohui.jpg'))
    .resize(size, size, { fit: 'cover' })
    .jpeg({ quality, mozjpeg: true, chromaSubsampling: '4:2:0' })
    .toFile(path.join(outDir, name));
  const kb = (fs.statSync(path.join(outDir, name)).size / 1024).toFixed(1);
  console.log(`✓ assets/images/${name} — ${size}px，${kb} KB（base64 后约 ${((kb * 1024 * 4) / 3 / 1024).toFixed(1)} KB）`);
}
