/* Portfolio enhancements: theme toggle, mobile menu, nav highlight, case-study dialog. No dependencies. */
(function () {
  'use strict';
  var root = document.documentElement;

  /* ---------- theme ---------- */
  var themeBtn = document.getElementById('theme-btn');
  var metas = document.querySelectorAll('meta[name="theme-color"]');
  var COLORS = { light: '#776358', dark: '#1d1814' };
  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function syncThemeUi() {
    var t = currentTheme();
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
    }
    if (root.getAttribute('data-theme')) {
      metas.forEach(function (m) { m.setAttribute('content', COLORS[t]); });
    }
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      syncThemeUi();
    });
  }
  syncThemeUi();

  /* ---------- mobile menu ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- nav highlight ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.menu a[href^="#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          var a = map[en.target.id];
          if (a) a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  /* ---------- copy email ---------- */
  var copyBtn = document.querySelector('[data-copy]');
  if (copyBtn) {
    copyBtn.hidden = false;
    var status = document.getElementById('copy-status');
    var label = copyBtn.textContent, timer;
    var done = function (ok) {
      copyBtn.textContent = ok ? 'Copied' : 'Copy failed';
      if (status) status.textContent = ok ? 'Email address copied to clipboard' : 'Could not copy. Select the address and copy it manually.';
      clearTimeout(timer);
      timer = setTimeout(function () { copyBtn.textContent = label; if (status) status.textContent = ''; }, 2200);
    };
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta); done(ok);
      }
    });
  }

  /* ---------- case-study dialog ---------- */
  var dlg = document.getElementById('case-dlg');
  var body = document.getElementById('case-body');
  if (!dlg || typeof dlg.showModal !== 'function') return; // fall back to work/<slug>.html pages
  var lastFocus = null;
  var title = document.getElementById('case-dlg-title');

  function open(slug, push) {
    var tpl = document.getElementById('tpl-' + slug);
    if (!tpl) return false;
    body.innerHTML = '';
    body.appendChild(tpl.content.cloneNode(true));
    var h = body.querySelector('[data-case-title]');
    if (h && title) { title.textContent = h.textContent; }
    body.scrollTop = 0;
    if (push) history.pushState({ caseSlug: slug }, '', '#case-' + slug);
    if (!dlg.open) {
      lastFocus = document.activeElement;
      dlg.showModal();
      root.classList.add('lock');
    }
    return true;
  }
  function close(fromPop) {
    if (!dlg.open) return;
    dlg.close();
    root.classList.remove('lock');
    var target = lastFocus && lastFocus !== document.body && document.contains(lastFocus) ? lastFocus : document.getElementById('work-h');
    if (target && target.focus) {
      if (target.id === 'work-h') target.setAttribute('tabindex', '-1');
      target.focus();
    }
    if (!fromPop) {
      if (history.state && history.state.caseSlug) history.back();
      else if (/^#case-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-case]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (open(a.getAttribute('data-case'), true)) e.preventDefault();
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.closest('[data-close]')) close(false);
  });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(false); });
  window.addEventListener('popstate', function () {
    var m = /^#case-(.+)$/.exec(location.hash);
    if (m) open(m[1], false); else close(true);
  });
  var first = /^#case-(.+)$/.exec(location.hash);
  if (first) open(first[1], false);
})();
