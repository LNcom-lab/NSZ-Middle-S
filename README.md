# 南沈灶中学 · 官网

> 主题：**向下扎根，向上生长**
> 主办：东台市南沈灶镇中学（江苏省示范初中，始建于 1958 年）

参考 <https://qingmiaomiddleschool.github.io/Official-Site/> 的结构做的一版**静态官网**：纯 HTML + CSS + 原生 JS，
没有任何前端框架和第三方依赖，构建只用 Node 自带的模块。可以直接放到 GitHub Pages / Gitee Pages / 学校服务器 / 虚拟主机。

**栏目**：首页 · 学校概况 · 校园新闻 · 教学科研 · 招生工作 · **在线报名** · **成绩查询** · **校历** · 校园风采 · 联系我们

**三个实用工具**：

| 工具 | 网址 | 现状 |
| --- | --- | --- |
| 校历 | `/calendar/` | 已可用：2026 春季学期完整安排 + 每日作息，支持打印 / 存为 PDF |
| 成绩查询 | `/grades/` | 页面与校验逻辑已完成；**录入成绩数据前，任何查询都会提示"未查询到成绩记录"**，数据到位即时生效 |
| 在线报名 | `/enroll/` | 已可用：填写后生成登记编号与可打印的《新生信息登记表》 |

---

## 一、30 秒上手

```bash
# 1) 生成网站到 dist/（每次改完内容都要重新执行）
npm run build

# 2) 本地预览（默认 http://127.0.0.1:4173/）
npm run serve
```

> 只想看一次：`npm run preview`（构建 + 起服务）。

浏览器打开 <http://127.0.0.1:4173/> 即可。`dist/` 里的东西就是最终网站，**整个 dist 目录拷到服务器上就能用**。

### 想要"双击就能打开"的离线版：`npm run pack`

```bash
npm run all      # = npm run build && npm run pack
```

会在项目下生成 **`纯网页版/`**：把检索索引和成绩数据**内嵌进网页**（`assets/js/data-inline.js`），
因此**直接双击 `纯网页版/打开网站.html` 就能用全部功能**——不需要服务器、不需要联网、不需要 Node：

| 功能 | 纯网页版（file://） | 上线版（网址访问） |
| --- | --- | --- |
| 浏览各栏目、校历、新闻 | ✓ | ✓ |
| 站内检索 | ✓（数据内嵌） | ✓（读取 JSON） |
| 成绩查询 | ✓（数据内嵌） | ✓（读取 JSON） |
| 在线报名 + 打印 | ✓ | ✓ |
| 结构化数据 / sitemap（给搜索引擎） | 不需要 | ✓ |

`纯网页版/` 里的文件同时**可以直接上传当正式网站用**。发人：整个目录打包成 zip 发过去即可。

### 想要"就一个文件"：`npm run single`

```bash
npm run single      # 生成 南沈灶中学官网-单文件版.html（约 270 KB）
```

把所有栏目、文章正文、样式、脚本、校徽、检索索引、成绩数据全部内嵌进**一个 .html**：
双击即用，不用文件夹、不用联网、不用 Node。顶部导航切换栏目，也支持 `#grades`、`#calendar`、`#enroll` 这类直达链接。

> 单文件版适合"发给别人 / U 盘拷贝 / 本地留档"；**正式上线建议用 `纯网页版/` 或 `dist/`**，
> 因为每个栏目是独立网址，搜索引擎能分别收录。

| | 单文件版 | 纯网页版 | dist（上线版） |
| --- | --- | --- | --- |
| 形态 | 1 个 .html | 1 个文件夹 | 1 个文件夹 |
| 双击可看 | ✓ | ✓ | ✓ |
| 站内检索 / 成绩查询 | ✓ | ✓ | ✓ |
| 每栏目独立网址（利于收录） | ✗（同一页内切换） | ✓ | ✓ |
| 操作 | `npm run single` | `npm run pack` | `npm run build` |

### 手机端：同样"打开就能用"，不装任何 App

三条路，任选：

| 场景 | 怎么做 |
| --- | --- |
| **手机直接看官网**（推荐） | 手机浏览器打开学校网址即可。已按 390px 触摸屏适配：栏目横向滑动、检索、成绩查询、在线报名、校历打印 **全部与电脑一致**（8 项手机端自动化测试，见下表命令）。 |
| **微信/QQ 里收到的链接** | 点右上角「⋯」→「在浏览器打开」，功能更完整（可打印、可存 PDF）。 |
| **把 html 文件传到手机** | 文件名 `南沈灶中学官网-单文件版.html` → 用手机「文件管理」找到它 → 选择「用浏览器打开 / 通过其他应用打开」→ 选 Chrome / Safari / 夸克 / UC 任一。**不要**用微信自带的文件预览（它会当成文本文档），也不要用"文本编辑器"打开。 |
| **像 App 一样一点就开** | Safari：「分享」→「添加到主屏幕」；Chrome：「⋮」→「添加到主屏幕」。**仍然是网页，不需要安装**，只是多一个桌面图标。 |
| **手机上看电脑版排版** | 浏览器菜单里选「请求桌面网站 / 电脑版」。 |

手机端已专门处理的地方：

- 栏目条改成**横向滑动**（10 个栏目一次可达），点了自动收起，不再需要两级菜单
- 检索结果在手机上以**底部卡片**弹出，不会超出屏幕
- 输入框 / 下拉框 / 按钮高度 ≥ 38px，适合手指点按
- 数据卡在窄屏改单列，"37886㎡"这类数字不再被挤断
- 校历、报名表在手机上「打印 / 存储为 PDF」均可正常出 PDF
- 加了 `manifest.webmanifest`，支持"添加到主屏幕"后全屏打开（无地址栏）
- 单文件版与文件夹版手机端表现一致

---

## 二、目录结构

```
nanshenzao-middle-school/
├─ content/                  ← ★ 只改这里就能更新网站内容
│  ├─ site.json              学校名称、地址、电话、邮箱、主题、荣誉、统计数字、关键词
│  ├─ news.json              新闻与通知（首页推文、新闻列表、文章页都从这里生成）
│  └─ people.json            学生标兵与校友风采（示例）
├─ assets/
│  ├─ css/style.css          全站样式（配色取自校徽：深绿 / 青绿 / 米黄 / 朱红）
│  ├─ js/main.js             导航、站内检索、筛选、入场动画
│  ├─ js/forms.js            成绩查询与在线报名表单的交互逻辑
│  ├─ grades-data.json       ★ 成绩查询数据（records 为空 = 查不到成绩）
│  └─ images/                校徽与生成的图标（logo-*.png、og-cover.jpg）
├─ images/                   ← ★ 校园实拍照片放这里（会被复制到 dist/images/）
├─ tools/
│  ├─ build.mjs              构建：页面 + sitemap + robots + 检索索引
│  ├─ ui.mjs / pages.mjs     页面骨架与各栏目内容
│  ├─ pages-forms.mjs        校历 / 成绩查询 / 在线报名 三个页面
│  ├─ calendar-data.mjs      ★ 校历与每日作息数据
│  ├─ data.mjs               办学条件、社团、招生流程、FAQ 等栏目数据
│  ├─ make-icons.mjs         用校徽生成 favicon.ico、各尺寸 logo、分享卡片
│  ├─ hash.mjs               生成成绩查询用的姓名/手机号哈希
│  ├─ serve.mjs              本地预览服务器
│  ├─ check.mjs              站内断链检查
│  ├─ overflow-check.mjs     横向溢出（手机端串版）检查
│  ├─ e2e.mjs                交互 + SEO 自动化自检（19 项）
│  └─ shot.mjs               无头浏览器截图，方便看效果
├─ content/                  新闻、人员、成绩说明等 JSON 数据
├─ favicon.ico
├─ dist/                     构建产物：上线用（可随时删除重建）
├─ 纯网页版/                 打包产物：双击即用 / 也可直接上线（npm run pack 生成）
└─ 南沈灶中学官网-单文件版.html   打包产物：就一个文件，双击即用（npm run single 生成）
```

---

## 三、最常见的内容修改

### 1. 改地址、电话、邮箱（全站自动同步）

编辑 `content/site.json`：

```json
{
  "addressFull": "江苏省盐城市东台市南沈灶镇XX路XX号",
  "phone": "0515-XXXXXXXX",
  "email": "office@example.edu.cn",
  "siteUrl": "https://你的域名",
  "icp": "苏ICP备XXXXXXXX号"
}
```

这几项会被**页脚、联系我们、结构化数据（搜索引擎读的那份）**同时引用，改一处即可。

> `siteUrl` 很重要：它决定每页的 `canonical` 与 `sitemap.xml` 里的网址。上线前务必改成真实域名。

### 2. 发一条通知 / 新闻

编辑 `content/news.json`，在 `items` 数组最前面加一段：

```json
{
  "id": "2026-sports-meet",          // 网址：/news/2026-sports-meet/，只能用字母数字和连字符
  "category": "notice",              // news 校园新闻 / notice 通知公告 / teaching 教学科研 / life 校园生活 / admission 招生工作
  "pinned": true,                    // 可选，置顶显示在首页
  "title": "南沈灶中学2026年秋季运动会通知",
  "summary": "一句话摘要，会出现在首页卡片、搜索结果与分享预览里。",
  "date": "2026-09-20",
  "author": "南沈灶中学德育处",
  "tags": ["运动会", "通知"],
  "cover": "sports",                 // 封面配色：theme/admission/teaching/safety/quality/reading/notice/lab/homevisit/sports/default
  "body": [
    { "type": "p", "text": "正文段落。" },
    { "type": "h", "text": "一、小标题" },
    { "type": "ul", "items": ["条目一", "条目二"] },
    { "type": "quote", "text": "需要特别提醒的话。" },
    { "type": "img", "caption": "活动照片说明（此处会显示图片占位框）" }
  ]
}
```

改完执行 `npm run build`，首页、新闻列表、文章页、网站地图、站内检索索引会**一起更新**。

### 3. 换成校园实拍照片

1. 把照片放进 `images/`（建议宽 1600px 以上，单张控制在 300KB 内）；
2. 在 `tools/pages.mjs` 里找到对应的 `.img-placeholder` 占位块，替换成：

```html
<img src="../images/xiaomen.jpg" alt="南沈灶中学校门" loading="lazy" width="1200" height="800">
```

3. 重新 `npm run build`。

> 涉及学生肖像的照片，请先取得家长书面同意再上传。

### 4. 换校徽 / 重做图标

替换 `assets/images/xiaohui.jpg`（正方形图），然后：

```bash
npm run icons     # 重新生成 favicon.ico、logo-*.png、og-cover.jpg
npm run build
```

### 5. 改校历（`/calendar/`）

校历数据在 `tools/calendar-data.mjs`：

```js
export const terms = [
  {
    id: '2026-spring',
    name: '2025—2026 学年第二学期',
    start: '2026-02-23', end: '2026-07-01', weeks: 19,
    note: '开学、期中、期末等安排以学校正式通知为准…',
    months: [
      { label: '二月', weeks: ['2/23—2/28'],
        days: [
          { d: '2/23', w: '一', t: '开学报到', k: 'key' },   // k: key 重要 / exam 考试 / act 活动 / off 假期
          { d: '2/28', w: '六', t: '班级环境布置与社团报名' }  // 不写 k 就是普通安排
        ] }
    ]
  }
];
export const dailyRoutine = [ { t: '07:40—08:10', n: '早读' }, … ];
```

- 新学期：在 `terms` 里再加一个对象即可（页面只显示第一个，换学期时把它放到数组最前，或改成按学期切换）。
- 变更作息：改 `dailyRoutine`。
- 改变安排：改对应月份的 `days`。带 `k` 的安排会同时生成为 `Event` 结构化数据，便于被搜索引擎收录。
- 页面右上角有「打印 / 存为 PDF」按钮，打印样式已单独适配。

### 6. 让成绩查询真正可用（`/grades/`）

**现状**：`content/tests.json` 的 `records` 为空数组，所以任何查询都会提示"暂未查询到成绩记录"——这是刻意设计的安全默认值。

**录入成绩**：编辑 `assets/grades-data.json`（构建后为 `dist/assets/grades-data.json`）：

```json
{
  "emptyState": { "title": "暂未查询到你的成绩记录", "lines": ["· …"], "help": "请联系教务处…" },
  "records": [
    {
      "stuId": "20230101",
      "name": "张三",
      "className": "七（1）班",
      "exam": "2026 年春季学期期中考试",
      "date": "2026-04-30",
      "teacher": "班主任 李老师",
      "comment": "本学期课堂专注度明显提升，数学计算能力进步较大，语文阅读理解需要加强。",
      "subjects": [
        { "name": "语文", "score": 88, "full": 120, "rank": 12 },
        { "name": "数学", "score": 105, "full": 120, "rank": 5 }
      ]
    }
  ]
}
```

- 查询条件是**学号 + 姓名 + 监护人手机后四位**三项全中。
- 想避免明文存放，可把 `name` 换成 `nameHash`、把手机后四位换成 `phone4Hash`（值是 FNV-1a 8 位十六进制，页面的 `fnv1a()` 函数同算法）。
- 表头、评语、排名、满分都按你填的数据渲染，`full` 不填默认 100 分。
- **务必注意**：静态网站的成绩数据是"可下载"的，仅适合校内低敏感信息。要真正安全，请看下面的「接入后端」。

### 7. 把在线报名接到"提交即送达学校"

现在提交的内容保存在**访客自己的浏览器**（localStorage），不会上传。要真正收到报名信息，任选一种：

| 方式 | 做法 | 适合 |
| --- | --- | --- |
| 在线表单服务 | 在 [腾讯问卷](https://wj.qq.com/) / 金数据 / 问卷星建一份同字段表单，把 `enroll/index.html` 的 `<form>` 换成它的嵌入链接 | 最快，当天可用 |
| Formspree 等表单后端 | 给 `<form action="https://formspree.io/f/你的ID" method="post">`，把 `assets/js/forms.js` 里的 `e.preventDefault()` 分支去掉 | 想保留本站样式 |
| 学校自建接口 | 在 `forms.js` 提交分支里改成 `fetch('https://你的接口', { method:'POST', body: JSON.stringify(o) })` | 有服务器/信息老师 |

收表后请在**招生期间**定期导出、按《个人信息保护法》要求限定访问人员，招生结束后删除。

也建议保留"可打印登记表"这条路径——很多家长更愿意打印后到校现场交。

---

## 四、部署

### 方案 A：GitHub Pages（和参考站一样）

1. 新建仓库，把本项目除 `dist/` 外的内容推上去；
2. 仓库 **Settings → Pages → Source** 选 `Deploy from a branch`，分支选 `main`，目录选 **`/docs`**；
3. 把构建输出目录改成 `docs`：在 `tools/build.mjs` 里把 `const dist = path.join(root, 'dist')` 改成 `'docs'`，然后 `npm run build` 并提交 `docs/`。

> 或者用 Actions：Source 选 `GitHub Actions`，工作流里执行 `npm run build` 后上传 `dist/` 作为 Pages 产物。

### 方案 B：Gitee Pages / 学校服务器 / 虚拟主机

把 `dist/` 里的**全部文件**上传到网站根目录即可。因为全站用的是相对路径，
放在子目录（如 `https://xxx.edu.cn/nanshenzao/`）里也能正常打开，不用改任何代码。

> 用自定义域名时，可在 `tools/build.mjs` 末尾取消 `CNAME` 那行注释并填上域名。

---

## 五、SEO（"别人搜索的时候"）

已经做好的部分：

| 项目 | 说明 |
| --- | --- |
| 每页 `title` / `description` / `keywords` | 按栏目分别撰写，含"南沈灶中学""东台市南沈灶镇中学""招生""电话""地址"等真实搜索词 |
| `canonical` | 每页唯一规范网址，避免重复内容 |
| Open Graph / Twitter Card | 分享到微信、QQ、微博时有标题、描述与封面图（`og-cover.jpg`） |
| JSON-LD 结构化数据 | `School`（校名、别名、地址、电话、建校年份、口号）+ `WebSite` + `BreadcrumbList` + `NewsArticle` + `FAQPage` + `ItemList` |
| `sitemap.xml` / `robots.txt` | 构建时自动生成，通知公告等栏目会被收录 |
| 语义化 HTML | `header/main/nav/article/aside/footer`、面包屑、表格 `caption`、图片 `alt` |
| 移动端适配 | 390px 起无横向滚动（已用无头浏览器逐档实测） |
| 无 JS 也能看 | 内容是静态 HTML，动画只是增强 |

上线后建议做三件事：

1. **提交站点地图**：百度搜索资源平台 / 必应站长工具 / Google Search Console 里提交
   `https://你的域名/sitemap.xml`，并验证站点归属（DNS 或文件验证）。
2. **完善"官方"身份信息**：把学校官网地址填进东台市教育局、学校公众号、地图 POI（百度地图/高德地图的"东台市南沈灶镇中学"地点）的官网字段，搜索引擎会据此判定官网。
3. **保持更新**：招生、开学等通知按学期发布，更新频率是排名的重要信号。

---

## 六、上线前待补充（当前页面中标注为「待补充」的地方）

| 位置 | 需要的信息 |
| --- | --- |
| `content/site.json` → `addressFull` | 学校详细门牌号 |
| `content/site.json` → `phone` / `email` | 办公室电话、学校邮箱 |
| `content/site.json` → `siteUrl` | 正式域名（影响 canonical 与 sitemap） |
| `content/site.json` → `icp` | 备案号（国内主机必须） |
| 学校概况页「时间轴」 | 校舍改建、示范初中验收、绿色学校获评的具体年份 |
| 学校概况页「领导班子」 | 姓名与职务（当前为「待补充」） |
| 首页「学生与校友风采」 | 经本人及家长同意的真实材料（当前为示例文案） |
| `content/news.json` | 各处室核实后的真实通知（当前为按学校公开信息与常规工作撰写的**示例稿**） |
| 校园风采页 | 校园实拍照片（当前为图片占位框） |
| `assets/grades-data.json` | 真实成绩数据（当前为空，因此查询一律提示"未查询到"） |
| `tools/calendar-data.mjs` | 校历需按学校实际校历核对（当前为依据 2026 年日历编排的常规安排） |

---

## 七、内容说明与免责

- 学校名称、建校年份（1958）、占地面积（37886㎡）、建筑面积（12527㎡）、绿化面积（15766㎡）、
  24 个教学班及各项荣誉称号，来自学校公开简介（[快懂百科·东台市南沈灶中学](https://www.baike.com/wikiid/4369508348354123629)）等公开资料，如有更新请以学校最新文件为准。
- 新闻推文、学生与校友案例为**栏目示例稿**，用于展示版式与栏目结构，**发布前必须替换为经核实的内容**，
  避免与事实不符。涉及个人信息的内容须取得本人（未成年人还须其监护人）同意。
- 校历为依据公历与常规教学节奏编排的**示意安排**，需由教务处按学校实际校历核对后发布；
  法定节假日以国务院办公厅通知为准。
- **成绩查询**：本站为静态网站，成绩数据（`assets/grades-data.json`）一旦发布即等同于公开文件。
  请只放低敏感信息（如分数、等第），不要放身份证号、家庭住址、完整手机号等；正式的成绩发布渠道建议仍以
  学校现有系统或班主任通知为准，或按上文「接入后端」改为接口查询。
- **在线报名**：表单提交内容默认只保存在访客本机浏览器，不会自动上传学校。学校若要求"提交即送达"，
  请按 README 接入邮箱 / 表单服务 / 自建接口，并遵守《个人信息保护法》关于未成年人信息的规定：
  最小必要收集、限定访问人员、招生结束后删除。
- 学校从未委托任何机构或个人代办招生，也不收取与入学挂钩的费用；招生信息以学校与东台市教育局发布的文件为准。

---

## 八、常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run build` | 生成 `dist/`（上线用：页面、sitemap、robots、检索索引） |
| `npm run pack` | 生成 `纯网页版/`（离线文件夹版，数据内嵌） |
| `npm run single` | 生成 `南沈灶中学官网-单文件版.html`（就一个文件） |
| `npm run all` | `build` + `pack` + `single` 一次做完 |
| `npm run serve` | 本地预览 <http://127.0.0.1:4173/> |
| `npm run preview` | 构建 + 预览 |
| `npm run icons` | 用校徽重新生成 favicon 与分享图 |
| `npm run check` | 检查站内断链与各页可访问性（需先 `npm run serve`） |
| `npm run e2e` | 上线版交互 + SEO 自动化自检（19 项，需先 `npm run serve`） |
| `npm run e2e:offline` | 纯网页版离线（file://）功能自检（9 项） |
| `npm run e2e:single` | 单文件版功能自检（10 项） |
| `npm run e2e:mobile` | **手机端**（390×844 触摸）自检（8 项）：无横向串版、导航、检索、成绩、报名、点按区域、打印样式 |
| `node tools/e2e-mobile.mjs http://127.0.0.1:4173/` | 同上，针对上线版再跑一遍 |
| `node tools/hash.mjs <姓名> [手机后四位]` | 生成成绩查询用的哈希值，避免明文存放 |
| `node tools/overflow-check.mjs http://127.0.0.1:4173/ 390,768,1280` | 检查各宽度下是否有横向串版 |
| `node tools/shot.mjs <网址> <宽> <高> <输出.png> [true]` | 无头浏览器截图，便于快速看效果 |
