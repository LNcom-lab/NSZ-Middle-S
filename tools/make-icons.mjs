// 用校徽生成各类尺寸图标与分享图（依赖 DSH 自带的 sharp，仅本地构建时使用）
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const sharp = require('C:/Users/LeiNa/AppData/Roaming/npm/node_modules/@deepseek-ai/dsh/node_modules/sharp');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const src = path.join(root, 'assets', 'images', 'xiaohui.jpg');
const outDir = path.join(root, 'assets', 'images');
fs.mkdirSync(outDir, { recursive: true });

const sizes = [
  ['logo-512.png', 512],
  ['logo-192.png', 192],
  ['logo-180.png', 180],
  ['logo-120.png', 120],
  ['logo-64.png', 64],
];

for (const [name, size] of sizes) {
  await sharp(src)
    .resize(size, size, { fit: 'cover', position: 'center' })
    .png({ compressionLevel: 9 })
    .toFile(path.join(outDir, name));
  console.log('✓', name);
}

// favicon.ico（32/16 多尺寸 ICO，手工封装 PNG 数据）
const px = async (s) => await sharp(src).resize(s, s, { fit: 'cover' }).png({ compressionLevel: 9 }).toBuffer();
const png32 = await px(32);
const png16 = await px(16);
const images = [
  { size: 32, data: png32 },
  { size: 16, data: png16 },
];
let offset = 6 + 16 * images.length;
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);
const dir = Buffer.alloc(16 * images.length);
images.forEach((img, i) => {
  const o = i * 16;
  dir.writeUInt8(img.size === 256 ? 0 : img.size, o + 0);
  dir.writeUInt8(img.size === 256 ? 0 : img.size, o + 1);
  dir.writeUInt8(0, o + 2);
  dir.writeUInt8(0, o + 3);
  dir.writeUInt16LE(1, o + 4);
  dir.writeUInt16LE(32, o + 6);
  dir.writeUInt32LE(img.data.length, o + 8);
  dir.writeUInt32LE(offset, o + 12);
  offset += img.data.length;
});
fs.writeFileSync(path.join(root, 'favicon.ico'), Buffer.concat([header, dir, ...images.map((i) => i.data)]));
console.log('✓ favicon.ico');

// 分享卡片 1200x630：校徽居中 + 校名文字
const W = 1200;
const H = 630;
const L = 232;
// 圆形遮罩，让方形校徽底在深色背景上自然融入
const mask = Buffer.from(
  `<svg width="${L}" height="${L}"><circle cx="${L / 2}" cy="${L / 2}" r="${L / 2}" fill="#fff"/></svg>`
);
const logo = await sharp(src)
  .resize(L, L, { fit: 'cover' })
  .composite([{ input: mask, blend: 'dest-in' }])
  .png()
  .toBuffer();
const text = `
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0d2a1f"/>
      <stop offset="100%" stop-color="#1d5c40"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <circle cx="1085" cy="575" r="230" fill="#ffffff" opacity="0.055"/>
  <circle cx="120" cy="70" r="150" fill="#ffffff" opacity="0.055"/>
  <circle cx="${W / 2}" cy="196" r="${L / 2 + 14}" fill="none" stroke="#7fd4a8" stroke-opacity="0.35" stroke-width="2"/>
  <text x="${W / 2}" y="436" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="78" font-weight="700" fill="#ffffff" letter-spacing="6">南沈灶中学</text>
  <text x="${W / 2}" y="492" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="27" letter-spacing="3.4" fill="#9fdcbb">NANSHENZAO MIDDLE SCHOOL · SINCE 1958</text>
  <text x="${W / 2}" y="560" text-anchor="middle" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="30" fill="#e6f6ec" letter-spacing="4">向下扎根 · 向上生长</text>
</svg>`;
await sharp(Buffer.from(text))
  .composite([{ input: logo, top: 196 - L / 2, left: W / 2 - L / 2 }])
  .jpeg({ quality: 90 })
  .toFile(path.join(outDir, 'og-cover.jpg'));
console.log('✓ og-cover.jpg');
