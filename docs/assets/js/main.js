/* 南沈灶中学官网 · 前端交互 */
(function () {
  'use strict';

  var PREFIX = (document.documentElement.getAttribute('data-prefix') || '');

  /* ---------- 移动端导航 ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    /* 手机端点了栏目就收起导航，避免挡住内容（含点当前页链接的情况） */
    nav.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (!a) return;
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  }

  /* ---------- 站内检索 ---------- */
  var input = document.getElementById('site-search');
  var panel = document.getElementById('search-results');
  var index = null;
  var loading = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function loadIndex(cb) {
    if (index) { cb(); return; }
    if (loading) return;
    loading = true;
    /* 纯网页版：数据已内嵌在页面里（data-inline.js），无需读取文件，file:// 下也能用 */
    if (window.__SEARCH_INDEX__) {
      index = window.__SEARCH_INDEX__;
      loading = false;
      cb();
      return;
    }
    fetch(PREFIX + 'assets/search-index.json')
      .then(function (r) { return r.json(); })
      .then(function (data) { index = data; loading = false; cb(); })
      .catch(function () { loading = false; index = []; cb(); });
  }

  function render(list, q) {
    if (!panel) return;
    if (!list.length) {
      panel.innerHTML = '<div class="sr-empty">未找到与「' + esc(q) + '」相关的内容</div>';
    } else {
      panel.innerHTML = list.slice(0, 10).map(function (it) {
        return '<a href="' + PREFIX + esc(it.url) + '">' +
          '<div class="sr-title">' + esc(it.title) + '</div>' +
          '<div class="sr-meta">' + esc(it.category || '') + (it.date ? ' · ' + esc(it.date) : '') + '</div>' +
          '</a>';
      }).join('');
    }
    panel.classList.add('open');
  }

  if (input && panel) {
    input.addEventListener('input', function () {
      var q = input.value.trim();
      if (!q) { panel.classList.remove('open'); panel.innerHTML = ''; return; }
      loadIndex(function () {
        var lower = q.toLowerCase();
        var hits = index.filter(function (it) {
          var hay = (it.title || '') + ' ' + (it.keywords || '') + ' ' + (it.summary || '') + ' ' + (it.text || '');
          return hay.toLowerCase().indexOf(lower) > -1;
        });
        render(hits, q);
      });
    });
    document.addEventListener('click', function (e) {
      if (!panel.contains(e.target) && e.target !== input) panel.classList.remove('open');
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { panel.classList.remove('open'); input.blur(); }
      if (e.key === 'Enter') {
        var first = panel.querySelector('a');
        if (first) location.href = first.getAttribute('href');
      }
    });
    /* ?q= 直达检索（供搜索结果页与外部链接使用） */
    var m = location.search.match(/[?&]q=([^&]+)/);
    if (m) {
      input.value = decodeURIComponent(m[1].replace(/\+/g, ' '));
      loadIndex(function () {
        var q = input.value.trim().toLowerCase();
        var hits = index.filter(function (it) {
          var hay = (it.title || '') + ' ' + (it.keywords || '') + ' ' + (it.summary || '') + ' ' + (it.text || '');
          return hay.toLowerCase().indexOf(q) > -1;
        });
        render(hits, input.value.trim());
      });
    }
  }

  /* ---------- 列表分类筛选（news/index.html?c=notice） ---------- */
  var groups = document.querySelectorAll('[data-cat]');
  if (groups.length) {
    var params = new URLSearchParams(location.search);
    var want = params.get('c');
    if (want) {
      var hit = 0;
      groups.forEach(function (g) {
        var on = g.getAttribute('data-cat') === want;
        g.hidden = !on;
        if (on) hit++;
      });
      if (!hit) groups.forEach(function (g) { g.hidden = false; });
    }
  }

  /* ---------- 滚动入场 ---------- */
  var revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revealables.forEach(function (el) { io.observe(el); });
    /* 兜底：任何情况下 2.5 秒后全部显示，避免内容被动画"藏住" */
    setTimeout(function () {
      revealables.forEach(function (el) { el.classList.add('in'); });
    }, 2500);
  } else {
    revealables.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 回到顶部 ---------- */
  var toTop = document.querySelector('.to-top');
  if (toTop) {
    var onScroll = function () {
      toTop.classList.toggle('show', window.scrollY > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
})();
