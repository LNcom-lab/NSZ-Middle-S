// 校历、成绩查询、在线报名 三个页面
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const site = require('../content/site.json');
const tests = require('../content/tests.json');
import { esc, icon, pageHead, sectionHead } from './ui.mjs';
import { terms, dailyRoutine, downloads } from './calendar-data.mjs';

const TBC = '<span style="color:#cf2418">待补充</span>';
const bc = (name, url) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: '首页', item: site.siteUrl.replace(/\/+$/, '') + '/index.html' },
    { '@type': 'ListItem', position: 2, name, item: site.siteUrl.replace(/\/+$/, '') + '/' + url }
  ]
});

const KIND = { key: '重要', exam: '考试', act: '活动', off: '假期' };

/* ============================ 校历 ============================ */
export function calendarPage() {
  const t = terms[0];
  const events = [];
  t.months.forEach((m) =>
    m.days.forEach((d) => {
      if (d.k !== 'exam' && d.k !== 'key' && d.k !== 'off') return;
      const one = d.d.match(/^(\d+)\/(\d+)$/);
      if (!one) return;
      const [, mm, dd] = one;
      events.push({
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: d.t,
        startDate: `2026-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: { '@type': 'Place', name: site.fullName, address: site.addressFull },
        organizer: { '@type': 'School', name: site.fullName, url: site.siteUrl.replace(/\/+$/, '') + '/' }
      });
    })
  );

  const monthsHtml = t.months
    .map(
      (m) => `      <div class="cal-month reveal">
        <div class="cal-month-head">
          <h3>${esc(m.label)}</h3>
          <span class="cm-weeks">教学周：${esc(m.weeks.join('、'))}</span>
        </div>
        <div class="cal-table-wrap">
          <table class="cal-table">
            <caption class="sr-only">${esc(t.shortName)}${esc(m.label)}教学与活动安排</caption>
            <thead><tr><th>日期</th><th>星期</th><th>安排</th></tr></thead>
            <tbody>
${m.days
  .map(
    (d) => `              <tr class="${d.k ? 'k-' + d.k : ''}">
                <td class="cal-date">${esc(d.d)}</td>
                <td class="cal-w">${esc(d.w || '')}</td>
                <td>${esc(d.t)}${d.k ? `<span class="cal-tag k-${d.k}">${esc(KIND[d.k])}</span>` : ''}</td>
              </tr>`
  )
  .join('\n')}
            </tbody>
          </table>
        </div>
      </div>`
    )
    .join('\n');

  const body = `
${pageHead({
  crumb: [{ url: 'calendar/index.html', label: '校历' }],
  title: '校历',
  sub: `${t.name}教学与活动安排：开学、期中期末、中考、放假与校园活动，一页看全。`
})}

    <section class="section">
      <div class="wrap">
        <div class="cal-term reveal">
          <span class="ct-name">${esc(t.shortName)}</span>
          <span class="ct-meta"><b>开学</b> ${esc(t.start.replace(/-/g, '.'))}</span>
          <span class="ct-meta"><b>学期结束</b> ${esc(t.end.replace(/-/g, '.'))}</span>
          <span class="ct-meta"><b>共</b> ${t.weeks} 个教学周</span>
          <span style="margin-left:auto;display:flex;gap:12px;flex-wrap:wrap" class="no-print">
            <button class="btn btn-outline btn-sm" type="button" onclick="window.print()">🖨 打印 / 存为 PDF</button>
            <a class="btn btn-primary btn-sm" href="../news/index.html?c=notice">${icon.arrow}查看通知公告</a>
          </span>
        </div>

        <div class="notice-bar reveal" style="margin-top:20px">
          <span>${icon.calendar}</span>
          <span><strong>说明：</strong>${esc(t.note)}本页安排如有调整，以学校通过「通知公告」栏目和班级群发布的最新通知为准。</span>
        </div>

        <div class="cal-summary" style="margin-top:26px">
          <div class="stat reveal"><div class="sv">${t.weeks}<small>周</small></div><div class="sl">教学周数</div><div class="sn">${esc(t.shortName)}</div></div>
          <div class="stat reveal"><div class="sv">2<small>次</small></div><div class="sl">期中 · 期末</div><div class="sn">4 月下旬 / 6 月下旬</div></div>
          <div class="stat reveal"><div class="sv">6<small>月</small></div><div class="sl">中考（九年级）</div><div class="sn">6 月中旬 · 以市局通知为准</div></div>
          <div class="stat reveal"><div class="sv">7.1<small></small></div><div class="sl">暑假开始</div><div class="sn">秋季学期开学时间另行通知</div></div>
        </div>

${monthsHtml}
      </div>
    </section>

    <section class="section alt" id="zuoxi">
      <div class="wrap">
        ${sectionHead({ kicker: '每日作息', title: '一天的时间安排', sub: '以下为常规作息示意，具体时间以学校最新公布的作息表为准。' })}
        <div class="routine reveal">
          ${dailyRoutine.map((r) => `          <div class="routine-row"><span class="rt">${esc(r.t)}</span><span>${esc(r.n)}</span></div>`).join('\n')}
        </div>
      </div>
    </section>

    <section class="section" id="print">
      <div class="wrap">
        ${sectionHead({ kicker: '打印与下载', title: '打印版与常用资料', sub: '点击上方「打印 / 存为 PDF」按钮，即可把整学期校历打印出来贴在书桌前。' })}
        <div class="grid grid-3">
          ${downloads
            .map(
              (d) => `          <div class="card reveal">
            <div class="tags" style="margin-bottom:10px"><span>${esc(d.tag)}</span></div>
            <h3>${esc(d.name)}</h3>
            <p>${esc(d.desc)}</p>
          </div>`
            )
            .join('\n')}
        </div>
        <p class="switch-note">如需学校统一印发的纸质校历，请到教务处领取；校历调整会同步更新本页。</p>
      </div>
    </section>
`;
  return {
    out: 'calendar/index.html',
    depth: 1,
    slug: 'calendar/index.html',
    title: `${t.shortName}校历｜${site.name}教学与活动安排`,
    desc: `${site.name}${t.shortName}校历：${t.start.replace(/-/g, '.')}开学、共 ${t.weeks} 个教学周，含期中期末考试、九年级中考、清明劳动节假期、读书节体育节等校园活动与每日作息时间。`,
    keywords: ['南沈灶中学校历', '南沈灶中学 开学时间', '南沈灶中学 作息时间', '东台市初中 校历'],
    body,
    jsonLd: [bc('校历', 'calendar/index.html'), ...events]
  };
}

/* ============================ 成绩查询 ============================ */
export function gradesPage() {
  const hasData = (tests.records || []).length > 0;
  const body = `
${pageHead({
  crumb: [{ url: 'grades/index.html', label: '成绩查询' }],
  title: '成绩查询',
  sub: '凭学号、姓名与监护人手机号后四位，查询本人考试成绩与教师评语。'
})}

    <section class="section">
      <div class="wrap">
        ${
          hasData
            ? ''
            : `        <div class="notice-bar reveal" style="max-width:820px;margin:0 auto 26px">
          <span>${icon.calendar}</span>
          <span><strong>当前成绩查询尚未开放：</strong>教务处还没有把成绩数据录入本站，现在提交信息会提示"未查询到成绩记录"。数据到位后，本功能即时生效。</span>
        </div>`
        }
        <form class="query-card reveal" id="grade-form" novalidate>
          <h2>成绩查询</h2>
          <p class="qsub">请填写与学籍一致的信息，三项全部匹配才能查到成绩</p>

          <div class="form-row">
            <label for="stu-id">学号<span class="req">*</span></label>
            <input id="stu-id" name="stuId" type="text" inputmode="numeric" autocomplete="off"
                   placeholder="例如：20230101（以学生证为准）" aria-describedby="stu-id-err">
            <div class="field-error" id="stu-id-err">请填写学号</div>
          </div>

          <div class="form-row">
            <label for="stu-name">姓名<span class="req">*</span></label>
            <input id="stu-name" name="name" type="text" autocomplete="off" placeholder="请输入学生本人姓名" aria-describedby="stu-name-err">
            <div class="field-error" id="stu-name-err">请填写姓名</div>
          </div>

          <div class="form-row">
            <label for="stu-phone4">监护人手机后四位<span class="req">*</span></label>
            <input id="stu-phone4" name="phone4" type="text" inputmode="numeric" maxlength="4" autocomplete="off"
                   placeholder="四位数字" aria-describedby="stu-phone4-err">
            <div class="hint">用于核对身份，不会显示或保存你的完整手机号。</div>
            <div class="field-error" id="stu-phone4-err">请填写 4 位数字</div>
          </div>

          <div class="form-actions">
            <button class="btn btn-primary" type="submit">${icon.arrow}查询成绩</button>
            <button class="btn btn-outline" type="reset">清空重填</button>
          </div>
        </form>

        <div id="grade-result" aria-live="polite"></div>

        <div class="grid grid-3" style="margin-top:34px">
          <div class="card reveal"><h3>成绩怎么看</h3><p>查询结果包含各科得分、总分、平均分与教师评语。分数只反映一次考试的情况，请结合平时的作业与课堂表现一起看。</p></div>
          <div class="card reveal"><h3>信息不对怎么办</h3><p>学号、姓名以学籍系统为准；监护人手机号以报名时登记的信息为准。如已更换号码，请联系班主任更新后再查询。</p></div>
          <div class="card reveal"><h3>成绩有疑问</h3><p>对分数有疑问的，请在成绩发布后三个工作日内向班主任提出，由教务处统一复核，不单独调阅他人试卷。</p></div>
        </div>

        <p class="switch-note">隐私说明：本页仅用于学生本人及监护人查询，请勿代他人查询或传播他人成绩。学校不会通过本站收集你的完整手机号、身份证号等敏感信息。</p>
      </div>
    </section>
`;
  return {
    out: 'grades/index.html',
    depth: 1,
    slug: 'grades/index.html',
    title: `成绩查询｜${site.name}`,
    desc: `${site.name}学生成绩查询入口：凭学号、姓名与监护人手机号后四位查询本人考试成绩、总分平均分与教师评语。仅限学生本人及监护人使用。`,
    keywords: ['南沈灶中学成绩查询', '南沈灶中学 考试成绩', '东台市南沈灶镇中学 成绩'],
    body,
    extraJs: ['forms.js'],
    jsonLd: [bc('成绩查询', 'grades/index.html')]
  };
}

/* ============================ 在线报名 ============================ */
export function enrollPage() {
  const body = `
${pageHead({
  crumb: [{ url: 'enroll/index.html', label: '在线报名' }],
  title: '在线报名',
  sub: '在线上填写新生信息登记表，到校报名时核对提交，减少排队等候时间。'
})}

    <section class="section">
      <div class="wrap">
        <div class="notice-bar reveal" style="margin-bottom:26px">
          <span>${icon.arrow}</span>
          <span><strong>请先读这一段：</strong>本表单是"信息登记"性质，用于学校提前了解新生情况、减少现场排队。
          <strong>填完不等于录取完成</strong>，仍须按「招生工作」页公布的时间，携带户口簿、毕业证明等材料到校现场核验。
          我校免试就近入学，不组织任何形式的入学考试。</span>
        </div>

        <div class="grid grid-2" style="gap:34px;align-items:start">
          <div class="reveal">
            ${sectionHead({ kicker: '办理流程', title: '线上登记 + 现场核验', sub: '' })}
            <div class="steps">
              <div class="step"><div><h3>在线填写并提交登记表</h3><p>填写学生与监护人信息、毕业小学与就读方式，提交后系统生成"登记编号"，并自动下载一份《新生信息登记表》。</p></div></div>
              <div class="step"><div><h3>保存或打印登记表</h3><p>建议打印一份（或截图保存），到校报名时与材料一并带齐，老师扫码/核对编号即可调取信息。</p></div></div>
              <div class="step"><div><h3>按通知时间到校现场核验</h3><p>携带户口簿、小学毕业证明、学籍信息表、预防接种证查验证明等材料，现场核验原件、登记确认。</p></div></div>
              <div class="step"><div><h3>等待录取与分班通知</h3><p>录取名单按市教育局日程公布；新生均衡编班，不设重点班、快慢班。开学前学校组织入学教育与家长会。</p></div></div>
            </div>
          </div>

          <div class="reveal">
            ${sectionHead({ kicker: '报名须知', title: '填写前请准备', sub: '' })}
            <div class="card">
              <h3>需要准备的信息</h3>
              <ul style="list-style:none;padding:0;display:grid;gap:10px;margin-top:12px">
                <li>📄 学生户口簿上的姓名、身份证号、出生日期</li>
                <li>🏫 毕业小学全称、学籍号（或学籍辅号）</li>
                <li>👨‍👩‍👦 监护人姓名、与学生关系、联系电话</li>
                <li>🏠 现居住地址（用于施教区认定参考）</li>
                <li>🛏 是否申请住宿、是否在校就餐</li>
              </ul>
            </div>
            <div class="card" style="margin-top:20px">
              <h3>提交前请确认</h3>
              <p>信息真实、准确。入学后学校将以此建立学籍与家校联系档案；如因填写错误导致联系不上，可能影响录取通知送达。</p>
            </div>
            <div class="card" style="margin-top:20px">
              <h3>不会填怎么办</h3>
              <p>可到校在教务处老师指导下填写，或致电学校咨询（见「联系我们」）。招生期间学校设现场咨询点。</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section alt" id="form">
      <div class="wrap">
        ${sectionHead({ kicker: '新生信息登记表', title: '在线填写', sub: '带 * 的项目为必填。提交后本页会生成登记编号与可打印的登记表。' })}

        <div class="form-progress no-print" id="form-progress">
          <span class="on">1 学生信息</span><span>2 监护人与居住信息</span><span>3 就读意向</span><span>4 提交确认</span>
        </div>

        <form id="enroll-form" novalidate>
          <div class="form-section reveal">
            <h2>一、学生信息 <span>必填</span></h2>
            <div class="form-grid-2">
              <div class="form-row">
                <label for="e-name">学生姓名<span class="req">*</span></label>
                <input id="e-name" name="name" type="text" autocomplete="off" placeholder="与户口簿一致" aria-describedby="e-name-err">
                <div class="field-error" id="e-name-err">请填写学生姓名</div>
              </div>
              <div class="form-row">
                <label for="e-gender">性别<span class="req">*</span></label>
                <select id="e-gender" name="gender" aria-describedby="e-gender-err">
                  <option value="">请选择</option>
                  <option value="男">男</option>
                  <option value="女">女</option>
                </select>
                <div class="field-error" id="e-gender-err">请选择性别</div>
              </div>
              <div class="form-row">
                <label for="e-birth">出生日期<span class="req">*</span></label>
                <input id="e-birth" name="birth" type="date" aria-describedby="e-birth-err">
                <div class="field-error" id="e-birth-err">请选择出生日期</div>
              </div>
              <div class="form-row">
                <label for="e-idcard">身份证号<span class="req">*</span></label>
                <input id="e-idcard" name="idcard" type="text" inputmode="text" maxlength="18" autocomplete="off"
                       placeholder="18 位身份证号" aria-describedby="e-idcard-err e-idcard-hint">
                <div class="hint" id="e-idcard-hint">用于学籍建档，请务必与户口簿一致。</div>
                <div class="field-error" id="e-idcard-err">身份证号格式不正确（18 位）</div>
              </div>
              <div class="form-row">
                <label for="e-primary">毕业小学<span class="req">*</span></label>
                <input id="e-primary" name="primary" type="text" autocomplete="off" placeholder="填写小学全称" aria-describedby="e-primary-err">
                <div class="field-error" id="e-primary-err">请填写毕业小学</div>
              </div>
              <div class="form-row">
                <label for="e-xueji">学籍号 / 学籍辅号</label>
                <input id="e-xueji" name="xueji" type="text" autocomplete="off" placeholder="选填，可向毕业小学索取">
              </div>
            </div>
          </div>

          <div class="form-section reveal">
            <h2>二、监护人与居住信息 <span>必填</span></h2>
            <div class="form-grid-2">
              <div class="form-row">
                <label for="e-gname">监护人姓名<span class="req">*</span></label>
                <input id="e-gname" name="guardian" type="text" autocomplete="off" aria-describedby="e-gname-err">
                <div class="field-error" id="e-gname-err">请填写监护人姓名</div>
              </div>
              <div class="form-row">
                <label for="e-relation">与学生关系<span class="req">*</span></label>
                <select id="e-relation" name="relation" aria-describedby="e-relation-err">
                  <option value="">请选择</option>
                  <option value="父亲">父亲</option>
                  <option value="母亲">母亲</option>
                  <option value="祖父母">祖父母</option>
                  <option value="外祖父母">外祖父母</option>
                  <option value="其他法定监护人">其他法定监护人</option>
                </select>
                <div class="field-error" id="e-relation-err">请选择与学生的关系</div>
              </div>
              <div class="form-row">
                <label for="e-phone">联系电话<span class="req">*</span></label>
                <input id="e-phone" name="phone" type="tel" inputmode="numeric" maxlength="11" autocomplete="off"
                       placeholder="11 位手机号" aria-describedby="e-phone-err e-phone-hint">
                <div class="hint" id="e-phone-hint">用于送达录取与开学通知，请填写常用号码并保持畅通。</div>
                <div class="field-error" id="e-phone-err">请填写 11 位手机号</div>
              </div>
              <div class="form-row">
                <label for="e-phone2">备用联系电话</label>
                <input id="e-phone2" name="phone2" type="tel" inputmode="numeric" maxlength="11" autocomplete="off" placeholder="选填">
              </div>
              <div class="form-row" style="grid-column:1/-1">
                <label for="e-addr">现居住地址<span class="req">*</span></label>
                <input id="e-addr" name="address" type="text" autocomplete="off"
                       placeholder="填写到村（社区）、组或小区、楼栋门牌" aria-describedby="e-addr-err">
                <div class="hint">用于施教区认定参考，请填写实际居住地。</div>
                <div class="field-error" id="e-addr-err">请填写现居住地址</div>
              </div>
            </div>
          </div>

          <div class="form-section reveal">
            <h2>三、就读意向 <span>选填</span></h2>
            <div class="form-row">
              <label>是否需要住宿</label>
              <div class="radio-row">
                <label><input type="radio" name="boarding" value="需要" checked>需要</label>
                <label><input type="radio" name="boarding" value="不需要">不需要</label>
                <label><input type="radio" name="boarding" value="待定">待定</label>
              </div>
            </div>
            <div class="form-row">
              <label>是否在校就餐</label>
              <div class="radio-row">
                <label><input type="radio" name="meal" value="在校就餐" checked>在校就餐</label>
                <label><input type="radio" name="meal" value="回家就餐">回家就餐</label>
                <label><input type="radio" name="meal" value="待定">待定</label>
              </div>
            </div>
            <div class="form-row">
              <label>需要学校特别关注的情况</label>
              <textarea id="e-note" name="note" placeholder="如：过敏史、慢性病、视力或听力情况、心理关怀需求、留守或单亲家庭情况等（选填，学校将严格保密）"></textarea>
            </div>
            <div class="form-row">
              <label>特色课程与社团意向（可多选）</label>
              <div class="radio-row">
                ${['阅读与写作', '书法', '合唱', '篮球', '科技与手工', '志愿服务']
                  .map((c) => `<label><input type="checkbox" name="club" value="${esc(c)}">${esc(c)}</label>`)
                  .join('\n                ')}
              </div>
            </div>
            <input class="hp-field" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
          </div>

          <div class="form-section reveal">
            <h2>四、提交确认 <span>必读</span></h2>
            <label class="check-line"><input type="checkbox" id="e-truth" name="truth"> 我确认以上信息真实、准确，与户口簿及学籍信息一致，如有变更将及时告知学校。<span class="req" style="color:var(--red)">*</span></label>
            <label class="check-line"><input type="checkbox" id="e-privacy" name="privacy"> 我已知悉：本表为信息登记，填写不等于录取完成，仍须按通知到校现场核验材料。<span class="req" style="color:var(--red)">*</span></label>
            <div class="field-error" id="e-check-err">请勾选以上两项后再提交</div>

            <div class="form-actions">
              <button class="btn btn-primary" type="submit">${icon.arrow}提交登记表</button>
              <button class="btn btn-outline" type="reset">重新填写</button>
              <span class="hint" style="margin:0" id="submit-state"></span>
            </div>
          </div>
        </form>

        <div id="enroll-result" aria-live="polite" style="margin-top:26px">
          <div class="record-box no-print">
            <strong>本机记录：</strong>本站是静态网站，没有学校服务器，因此提交的信息<strong>保存在你这台设备的浏览器里</strong>（localStorage），不会自动上传到学校。
            <div class="record-check">
              <label class="check-line" style="margin:12px 0 0"><input type="checkbox" id="show-records"> 查看本机已提交的登记记录（仅本设备可见）</label>
            </div>
            <ul class="record-list" id="record-list" hidden></ul>
          </div>
        </div>

        <p class="switch-note">重要说明：本站是个人制作的静态网页，没有后台服务器。你在这里填写的内容只保存在你自己的浏览器中，
        用于生成登记编号和打印登记表，<strong>不会发送到任何服务器，学校也看不到</strong>。请勿在此填写身份证号等敏感信息；
        正式报名请以学校官方通知为准。</p>
      </div>
    </section>
`;
  return {
    out: 'enroll/index.html',
    depth: 1,
    slug: 'enroll/index.html',
    title: `在线报名｜${site.name}新生信息登记表`,
    desc: `${site.name}新生在线报名登记：填写学生与监护人信息、毕业小学、就读方式，提交后生成登记编号与可打印的《新生信息登记表》，到校报名时核对提交，减少现场排队。`,
    keywords: ['南沈灶中学在线报名', '南沈灶中学新生登记', '南沈灶中学报名表', '南沈灶中学小升初报名'],
    body,
    extraJs: ['forms.js'],
    jsonLd: [
      bc('在线报名', 'enroll/index.html'),
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: `${site.name}新生在线报名登记`,
        description: '新生信息在线登记表，用于到校报名前预填信息。',
        potentialAction: {
          '@type': 'RegisterAction',
          name: '填写新生信息登记表',
          target: `${site.siteUrl.replace(/\/+$/, '')}/enroll/index.html#form`
        }
      }
    ]
  };
}
