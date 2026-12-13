/* ==========================================================================
   成绩查询 + 在线报名表单
   纯前端实现，无第三方依赖。数据文件：assets/grades-data.json
   ========================================================================== */
(function () {
  'use strict';

  var PREFIX = document.documentElement.getAttribute('data-prefix') || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* 与构建脚本一致：用于校验"姓名"等信息的哈希（非加密，仅避免明文直读） */
  function fnv1a(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  function setErr(field, on) {
    var el = document.getElementById(field.id + '-err');
    if (el) el.classList.toggle('show', !!on);
    if (field.el) field.el.setAttribute('aria-invalid', on ? 'true' : 'false');
  }

  /* ======================================================================
     一、成绩查询
     ====================================================================== */
  var gradeForm = document.getElementById('grade-form');
  if (gradeForm) {
    var resultBox = document.getElementById('grade-result');
    var data = null;

    var loadGrades = function () {
      if (data) return Promise.resolve(data);
      /* 纯网页版：成绩数据内嵌在页面里，离线双击打开也能查询 */
      if (window.__GRADES_DATA__) {
        data = window.__GRADES_DATA__;
        return Promise.resolve(data);
      }
      return fetch(PREFIX + 'assets/grades-data.json')
        .then(function (r) { return r.json(); })
        .then(function (j) { data = j; return data; })
        .catch(function () { data = { records: [] }; return data; });
    };

    var fields = {
      stuId: { el: $('#stu-id'), err: 'stu-id-err', test: function (v) { return v.length >= 4; } },
      name: { el: $('#stu-name'), err: 'stu-name-err', test: function (v) { return v.length >= 2; } },
      phone4: { el: $('#stu-phone4'), err: 'stu-phone4-err', test: function (v) { return /^\d{4}$/.test(v); } }
    };
    Object.keys(fields).forEach(function (k) { fields[k].id = k === 'stuId' ? 'stu-id' : k === 'name' ? 'stu-name' : 'stu-phone4'; });

    var emptyHtml = function (cfg) {
      return '<div class="result-card"><div class="result-empty">' +
        '<div class="re-icon">!</div>' +
        '<h3>' + cfg.title + '</h3>' +
        '<p>可能有以下几种原因：</p>' +
        '<ul>' + cfg.lines.filter(function (l) { return l.indexOf('·') === 0; })
          .map(function (l) { return '<li>' + l.replace(/^·\s*/, '') + '</li>'; }).join('') + '</ul>' +
        '<div class="re-help">' + cfg.help + '</div>' +
        '</div></div>';
    };

    var emptyCfg = { title: '暂未查询到成绩记录', lines: [], help: '请核对信息或联系教务处。' };

    loadGrades().then(function (j) {
      if (j.emptyState) emptyCfg = j.emptyState;
    });

    gradeForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      Object.keys(fields).forEach(function (k) {
        var f = fields[k];
        var good = f.test(f.el.value.trim());
        setErr(f, !good);
        if (!good) ok = false;
      });
      if (!ok) {
        resultBox.innerHTML = '';
        return;
      }

      var stuId = fields.stuId.el.value.trim();
      var name = fields.name.el.value.trim();
      var phone4 = fields.phone4.el.value.trim();

      loadGrades().then(function (j) {
        var records = (j.records || []).filter(function (r) {
          return String(r.stuId) === stuId;
        }).filter(function (r) {
          return r.nameHash ? r.nameHash === fnv1a(name) : r.name === name;
        }).filter(function (r) {
          return r.phone4Hash ? r.phone4Hash === fnv1a(phone4) : String(r.phone4) === phone4;
        });

        if (!records.length) {
          resultBox.innerHTML = emptyHtml(emptyCfg);
          resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          return;
        }
        var r = records[0];
        var subjects = r.subjects || [];
        var total = 0, full = 0;
        subjects.forEach(function (s) { total += Number(s.score) || 0; full += Number(s.full) || 100; });
        var rows = subjects.map(function (s) {
          var pct = Math.max(0, Math.min(100, Math.round((Number(s.score) / (Number(s.full) || 100)) * 100)));
          return '<tr><td>' + s.name + '</td><td><b>' + s.score + '</b> / ' + (s.full || 100) + '</td>' +
            '<td style="min-width:120px"><div class="subject-bar"><i style="width:' + pct + '%"></i></div></td>' +
            '<td>' + (s.rank ? '第 ' + s.rank + ' 名' : '—') + '</td></tr>';
        }).join('');
        resultBox.innerHTML =
          '<div class="result-card">' +
            '<div class="score-head">' +
              '<div><div class="sh-name">' + r.name + '</div>' +
              '<div class="sh-meta">' + (r.className || '') + '　' + (r.stuId || '') + '　' + (r.exam || '') + '</div></div>' +
              '<div class="score-total"><div class="st-num">' + total + '</div><div class="st-lab">总分 / ' + full + '</div></div>' +
            '</div>' +
            '<div class="table-wrap"><table><caption class="sr-only">各科成绩</caption>' +
            '<thead><tr><th>科目</th><th>得分</th><th>得分率</th><th>班级排名</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
            (r.comment ? '<div class="score-comment"><b>教师评语：</b>' + r.comment +
              '<span class="sc-sign">' + (r.teacher || '班主任') + '　' + (r.date || '') + '</span></div>' : '') +
            '<p class="switch-note">成绩仅供本人及监护人查看，请勿传播他人成绩。如对分数有疑问，请在成绩发布后三个工作日内向班主任提出复核。</p>' +
          '</div>';
        resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  /* ======================================================================
     二、在线报名表单
     ====================================================================== */
  var enrollForm = document.getElementById('enroll-form');
  if (enrollForm) {
    var STORE_KEY = 'nszz_enroll_records';
    var result = document.getElementById('enroll-result');
    var state = document.getElementById('submit-state');

    var rules = [
      { id: 'e-name', key: 'name', test: function (v) { return v.length >= 2; } },
      { id: 'e-gender', key: 'gender', test: function (v) { return !!v; } },
      { id: 'e-birth', key: 'birth', test: function (v) { return !!v; } },
      {
        id: 'e-idcard', key: 'idcard',
        test: function (v) { return /^\d{17}[\dXx]$/.test(v); }
      },
      { id: 'e-primary', key: 'primary', test: function (v) { return v.length >= 2; } },
      { id: 'e-gname', key: 'guardian', test: function (v) { return v.length >= 2; } },
      { id: 'e-relation', key: 'relation', test: function (v) { return !!v; } },
      { id: 'e-phone', key: 'phone', test: function (v) { return /^1[3-9]\d{9}$/.test(v); } },
      { id: 'e-addr', key: 'address', test: function (v) { return v.length >= 4; } }
    ];
    var marks = ['__student__', '__guardian__', '__intent__', '__submit__'];

    var markSection = function (i, cls) {
      var el = document.getElementById('form-progress');
      if (!el) return;
      var spans = el.children;
      if (spans[i]) { spans[i].classList.remove('on', 'done'); if (cls) spans[i].classList.add(cls); }
    };
    var refreshProgress = function () {
      var stu = rules.slice(0, 5).every(function (r) { return r.test(($('#' + r.id) || {}).value ? $('#' + r.id).value.trim() : ''); });
      var guard = rules.slice(5).every(function (r) { return r.test(($('#' + r.id) || {}).value ? $('#' + r.id).value.trim() : ''); });
      var checks = $('#e-truth').checked && $('#e-privacy').checked;
      markSection(0, stu ? 'done' : 'on');
      markSection(1, stu ? (guard ? 'done' : 'on') : '');
      markSection(2, stu && guard ? 'done' : '');
      markSection(3, checks ? 'done' : (stu && guard ? 'on' : ''));
    };

    var collect = function () {
      var fd = new FormData(enrollForm);
      var o = {};
      fd.forEach(function (v, k) {
        if (k === 'club') { o.club = (o.club || []).concat([v]); }
        else if (k !== 'website') { o[k] = typeof v === 'string' ? v.trim() : v; }
      });
      return o;
    };

    var makeId = function () {
      var d = new Date();
      var p = function (n, l) { return String(n).padStart(l || 2, '0'); };
      var rand = Math.floor(Math.random() * 900 + 100);
      return 'NSZ' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + rand;
    };

    var renderRecord = function (o) {
      return '登记编号：' + o.id + '\n' +
        '学生姓名：' + o.name + '（' + o.gender + '）　出生日期：' + o.birth + '\n' +
        '身份证号：' + o.idcard + '\n' +
        '毕业小学：' + o.primary + (o.xueji ? '　学籍号：' + o.xueji : '') + '\n' +
        '监护人：' + o.guardian + '（' + o.relation + '）　联系电话：' + o.phone + (o.phone2 ? ' / ' + o.phone2 : '') + '\n' +
        '现居住地址：' + o.address + '\n' +
        '住宿需求：' + (o.boarding || '待定') + '　就餐：' + (o.meal || '待定') + '\n' +
        (o.club && o.club.length ? '社团意向：' + o.club.join('、') + '\n' : '') +
        (o.note ? '特别关注：' + o.note + '\n' : '') +
        '提交时间：' + new Date().toLocaleString('zh-CN');
    };

    var save = function (rec) {
      try {
        var all = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
        all.unshift(rec);
        localStorage.setItem(STORE_KEY, JSON.stringify(all.slice(0, 20)));
      } catch (e) { /* 隐私模式下可能不可用，忽略 */ }
    };

    enrollForm.addEventListener('input', refreshProgress);
    enrollForm.addEventListener('change', refreshProgress);

    enrollForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      rules.forEach(function (r) {
        var el = $('#' + r.id);
        var good = r.test(el.value.trim());
        if (!good) {
          el.setAttribute('aria-invalid', 'true');
          var err = document.getElementById(r.id + '-err');
          if (err) err.classList.add('show');
          if (!firstBad) firstBad = el;
        } else {
          el.removeAttribute('aria-invalid');
          var err2 = document.getElementById(r.id + '-err');
          if (err2) err2.classList.remove('show');
        }
      });

      var checksOk = $('#e-truth').checked && $('#e-privacy').checked;
      document.getElementById('e-check-err').classList.toggle('show', !checksOk);

      if (firstBad) {
        firstBad.focus();
        firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (state) state.textContent = '请检查标红的必填项目。';
        return;
      }
      if (!checksOk) {
        $('#e-truth').focus();
        if (state) state.textContent = '请勾选确认项后再提交。';
        return;
      }
      if ($('input[name=website]').value) return; /* 蜜罐：拦截自动填写 */

      var o = collect();
      o.id = makeId();
      var text = renderRecord(o);
      save(o);
      if (state) state.textContent = '';

      result.innerHTML =
        '<div class="result-card">' +
          '<div class="score-head"><div><div class="sh-name">登记表已生成</div>' +
          '<div class="sh-meta">登记编号 <b>' + o.id + '</b>　提交时间 ' + new Date().toLocaleString('zh-CN') + '</div></div>' +
          '<div class="score-total"><div class="st-num" style="font-size:26px">' + o.name + '</div><div class="st-lab">' + o.primary + '</div></div></div>' +
          '<div class="record-box"><pre id="record-text">' + text.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) + '</pre></div>' +
          '<div class="form-actions no-print">' +
            '<button class="btn btn-primary" type="button" onclick="window.print()">🖨 打印 / 存为 PDF</button>' +
            '<button class="btn btn-outline" type="button" id="copy-record">复制登记信息</button>' +
            '<a class="btn btn-outline" href="../admission/index.html">查看报名材料清单</a>' +
          '</div>' +
          '<p class="switch-note">请把登记编号记下来。' +
          '本站为静态网页，信息只保存在你这台设备的浏览器中，<b>不会自动上传到学校</b>；' +
          '正式报名请以学校官方通知为准。</p>' +
        '</div>';

      var copyBtn = document.getElementById('copy-record');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          var t = document.getElementById('record-text').textContent;
          var done = function () { copyBtn.textContent = '已复制 ✓'; setTimeout(function () { copyBtn.textContent = '复制登记信息'; }, 2200); };
          if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done);
          else {
            var ta = document.createElement('textarea');
            ta.value = t; document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(ta); done();
          }
        });
      }
      result.scrollIntoView({ behavior: 'smooth', block: 'start' });
      refreshProgress();
    });

    /* 本机记录查看 */
    var showRecords = document.getElementById('show-records');
    var recordList = document.getElementById('record-list');
    if (showRecords && recordList) {
      showRecords.addEventListener('change', function () {
        if (!showRecords.checked) { recordList.hidden = true; return; }
        var all = [];
        try { all = JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch (e) {}
        recordList.hidden = false;
        recordList.innerHTML = all.length
          ? all.map(function (r) {
              return '<li>登记编号 <code>' + r.id + '</code>　' + r.name + '　' + r.primary +
                '　监护人 ' + r.guardian + ' ' + r.phone + '　' +
                '<button type="button" class="btn btn-outline btn-sm" data-print="' + r.id + '" style="margin-top:8px">查看 / 打印</button></li>';
            }).join('')
          : '<li>本机暂无提交记录。</li>';
        $$('[data-print]', recordList).forEach(function (b) {
          b.addEventListener('click', function () {
            var rec = all.filter(function (r) { return r.id === b.dataset.print; })[0];
            if (!rec) return;
            result.innerHTML = '<div class="result-card"><div class="score-head"><div><div class="sh-name">' + rec.name + '</div>' +
              '<div class="sh-meta">登记编号 <b>' + rec.id + '</b></div></div></div>' +
              '<div class="record-box"><pre>' + renderRecord(rec).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) + '</pre></div>' +
              '<div class="form-actions no-print"><button class="btn btn-primary" type="button" onclick="window.print()">🖨 打印 / 存为 PDF</button></div></div>';
            result.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        });
      });
    }

    refreshProgress();
  }
})();
