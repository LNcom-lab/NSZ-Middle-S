// 生成成绩查询所需的 FNV-1a 哈希（与页面 assets/js/forms.js 中的算法一致）
// 用法：node tools/hash.mjs <姓名> [手机后四位]
const fnv1a = (str) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return ('0000000' + h.toString(16)).slice(-8);
};

const [name, phone4] = process.argv.slice(2);
if (!name) {
  console.log(`用法：node tools/hash.mjs <姓名> [手机后四位]

示例：
  node tools/hash.mjs 张三 8888
  → nameHash:   xxxxxxxx
    phone4Hash: yyyyyyyy

把这两个值填进 assets/grades-data.json 的对应记录里，即可代替明文。`);
  process.exit(0);
}
console.log(`nameHash:   ${fnv1a(name.trim())}`);
if (phone4) console.log(`phone4Hash: ${fnv1a(String(phone4).trim())}`);
