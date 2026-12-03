/* iLEAP 品牌官网 · 交互 */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ── 粒子场：logo 弧（飞跃轨迹）＋网络节点 ── */
  function field(cv, opt) {
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W, H, arcs = [], nodes = [], mx = -9999, my = -9999, t0 = 0, run = true;
    var C1 = [0, 70, 135], C2 = [0, 160, 215], C3 = [205, 238, 252];
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    function size() {
      var dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var mob = W < 760, K = Math.round((mob ? 20 : 36) * opt.density), per = mob ? 9 : 15;
      arcs = [];
      for (var k = 0; k < K; k++) {
        var a = { k: k, rx: W * (0.56 + k * 0.006), ry: H * (0.5 + k * 0.009) * opt.lift, cx: W * (mob ? 0.5 : opt.cx), cy: H * (1.02 + k * 0.004), p: [] };
        for (var j = 0; j < per; j++) a.p.push({ t: Math.random(), v: 0.0006 + Math.random() * 0.0016, s: 0.6 + Math.random() * 1.5 });
        arcs.push(a);
      }
      nodes = []; var N = Math.round((mob ? 24 : 56) * opt.density);
      for (var n = 0; n < N; n++) nodes.push({ x: Math.random() * W, y: Math.random() * H * 0.8, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18 });
      ctx.fillStyle = '#010D1E'; ctx.fillRect(0, 0, W, H);
    }
    function pt(a, t, tm) {
      var ang = Math.PI * (1.08 + t * 0.84), x = a.cx + a.rx * Math.cos(ang), y = a.cy + a.ry * Math.sin(ang);
      var dx = x - mx, dy = y - my; y -= Math.exp(-(dx * dx + dy * dy) / 26000) * 38;
      return [x + Math.sin(tm * 0.0006 + a.k * 0.3) * 4, y];
    }
    function frame(tm) {
      if (!run) return;
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(1,13,30,0.22)'; ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 0.6;
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i]; a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H * .85) a.vy *= -1;
        for (var j = i + 1; j < nodes.length; j++) { var b = nodes[j], ddx = a.x - b.x, ddy = a.y - b.y, d = ddx * ddx + ddy * ddy; if (d < 15000) { ctx.strokeStyle = 'rgba(0,160,215,' + (0.1 * (1 - d / 15000)) + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
        ctx.fillStyle = 'rgba(127,203,235,.35)'; ctx.fillRect(a.x - 1, a.y - 1, 2, 2);
      }
      ctx.globalCompositeOperation = 'lighter';
      for (var k = 0; k < arcs.length; k++) {
        var A = arcs[k];
        if (k % 3 === 0) { ctx.beginPath(); for (var s = 0; s <= 40; s++) { var q = pt(A, s / 40, tm); s ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.strokeStyle = 'rgba(0,120,190,0.05)'; ctx.lineWidth = 1; ctx.stroke(); }
        for (var m = 0; m < A.p.length; m++) {
          var P = A.p[m]; if (!reduce) { P.t += P.v; if (P.t > 1) P.t -= 1; }
          var q2 = pt(A, P.t, tm), lift = Math.sin(P.t * Math.PI), c = P.t < .55 ? mix(C1, C2, P.t / .55) : mix(C2, C3, (P.t - .55) / .45);
          ctx.fillStyle = 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (0.25 + 0.75 * lift * (1 - k / arcs.length * .6)).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(q2[0], q2[1], P.s * (0.6 + lift * 0.8), 0, 6.283); ctx.fill();
        }
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    size(); addEventListener('resize', size);
    var host = cv.parentElement;
    host.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    host.addEventListener('pointerleave', function () { mx = my = -9999; });
    // 不在视口时暂停，节省性能
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !run) { run = true; requestAnimationFrame(frame); } else if (!v) run = false; }).observe(cv);
    if (reduce) { for (var w = 0; w < 40; w++) frame(w * 16); } else requestAnimationFrame(frame);
  }
  field($('#leap'), { density: 1, lift: 1, cx: .6 });
  $$('.field:not([data-v])').forEach(function (c) { field(c, { density: .55, lift: .7, cx: .72 }); });

  /* ── 导航：滚动变实底、下滑隐藏上滑出现、移动端抽屉 ── */
  var nav = $('#nav'), last = 0, burger = $('.burger');
  function onScroll() {
    var y = scrollY;
    if (nav) {
      nav.classList.toggle('solid', y > 40);
      if (!nav.classList.contains('open')) nav.classList.toggle('hide', y > 400 && y > last && !$('.subnav'));
    }
    last = y;
    var mf = $('#mf');
    if (mf) {
      var r = mf.getBoundingClientRect(), p = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3), ws = mf.querySelectorAll('.w'), n = Math.round(Math.max(0, Math.min(1, p)) * ws.length);
      for (var i = 0; i < ws.length; i++) ws[i].classList.toggle('on', i < n);
    }
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (burger) burger.addEventListener('click', function () {
    var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); var en = document.documentElement.lang === 'en'; burger.setAttribute('aria-label', o ? (en ? 'Close menu' : '关闭菜单') : (en ? 'Open menu' : '打开菜单'));
    document.body.style.overflow = o ? 'hidden' : '';
  });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav && nav.classList.contains('open')) burger.click(); });
  $$('.drawer a').forEach(function (a) { a.addEventListener('click', function () { if (nav.classList.contains('open')) burger.click(); }); });
  var tt = $('.totop'); if (tt) tt.addEventListener('click', function () { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ── 进入视口渐显 ── */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(function (el) { io.observe(el); });

  /* ── 二级导航高亮 ── */
  var sub = $$('.subnav a');
  if (sub.length) {
    var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) sub.forEach(function (a) { var on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('on', on); if (on && a.scrollIntoView) a.parentNode.scrollTo({ left: a.offsetLeft - 32, behavior: 'smooth' }); }); }); }, { rootMargin: '-40% 0px -55% 0px' });
    sub.forEach(function (a) { var t = $(a.getAttribute('href')); if (t) io2.observe(t); });
  }

  /* ── 研修体系：三个 I 随段落切换 ── */
  var big = $('.iword');
  if (big) {
    var io3 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; var k = e.target.dataset.k; big.dataset.k = k; $$('.idot i').forEach(function (d, j) { d.classList.toggle('on', j == k); }); }); }, { rootMargin: '-45% 0px -45% 0px' });
    $$('.ipanel').forEach(function (p) { io3.observe(p); });
  }

  /* ── 横向滑轨 ── */
  $$('[data-rail]').forEach(function (rail) {
    var sec = rail.closest('section');
    $$('.rb', sec).forEach(function (b) { b.addEventListener('click', function () { var card = $('.lrc', rail); rail.scrollBy({ left: (+b.dataset.dir) * (card ? card.offsetWidth + 20 : 400), behavior: 'smooth' }); }); });
    var down = false, sx = 0, sl = 0;   // 桌面拖拽
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = rail.scrollLeft; rail.style.scrollSnapType = 'none'; });
    addEventListener('pointerup', function () { if (down) { down = false; rail.style.scrollSnapType = ''; } });
    rail.addEventListener('pointermove', function (e) { if (down) { rail.scrollLeft = sl - (e.clientX - sx); } });
    rail.addEventListener('click', function (e) { if (Math.abs(rail.scrollLeft - sl) > 6) e.preventDefault(); }, true);
  });

  /* ── 筛选标签（导师、社群） ── */
  function filterable(grid, itemSel, search) {
    if (!grid) return;
    var sec = grid.closest('section'), tabs = $$('.tab', sec), cur = 'all', q = '';
    function apply() {
      var shown = 0;
      $$(itemSel, grid).forEach(function (el) { var ok = (cur === 'all' || el.dataset.g === cur) && (!q || (el.dataset.q || el.textContent).toLowerCase().indexOf(q) > -1); el.classList.toggle('out', !ok); if (ok) shown++; });
      var em = $('.empty', sec); if (em) em.hidden = shown > 0;
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { tabs.forEach(function (x) { x.classList.toggle('on', x === t); }); cur = t.dataset.f; apply(); }); });
    if (search) search.addEventListener('input', function () { q = search.value.trim().toLowerCase(); apply(); });
  }
  filterable($('#pgrid'), '.pc', $('.srch input'));
  filterable($('#gal'), '.gi');

  /* ── 导师弹窗 ── */
  var pm = $('#pmodal');
  if (pm && pm.showModal) {
    $$('.pc, .po').forEach(function (b) { b.addEventListener('click', function () {
      $('.pmi', pm).style.backgroundImage = "url('" + b.dataset.img + "')";
      $('.pmt span', pm).textContent = b.dataset.group; $('.pmt h3', pm).textContent = b.dataset.name; $('.pmt p', pm).textContent = b.dataset.title;
      pm.showModal();
    }); });
    $('.mclose', pm).addEventListener('click', function () { pm.close(); });
    pm.addEventListener('click', function (e) { if (e.target === pm) pm.close(); });
  }

  /* ── 图片灯箱 ── */
  var lb = $('#lb');
  if (lb && lb.showModal) {
    var list = [], idx = 0, img = $('img', lb), cap = $('figcaption', lb);
    function show(i) { var vis = $$('.gi:not(.out) button'); list = vis; idx = (i + vis.length) % vis.length; var b = vis[idx]; img.src = b.dataset.full; img.alt = b.dataset.cap; cap.textContent = b.dataset.cap; }
    $$('.gi button').forEach(function (b) { b.addEventListener('click', function () { show($$('.gi:not(.out) button').indexOf(b)); lb.showModal(); }); });
    $('.prev', lb).addEventListener('click', function () { show(idx - 1); });
    $('.next', lb).addEventListener('click', function () { show(idx + 1); });
    $('.mclose', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
    var tx = null; lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (tx === null) return; var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) show(idx + (d < 0 ? 1 : -1)); tx = null; });
  }

  /* ── FAQ：一次只展开一个 ── */
  $$('.faq').forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) $$('.faq').forEach(function (o) { if (o !== d) o.open = false; }); }); });

  /* ── 报名表 ── */
  var form = $('#applyForm');
  if (form) {
    var msg = $('.fmsg', form), cfg = window.ILEAP || {}, M = cfg.msg || {};
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('input,select,textarea', form).filter(function (el) { el.classList.remove('bad'); return !el.checkValidity(); });
      bad.forEach(function (el) { el.classList.add('bad'); });
      if (bad.length) { msg.className = 'fmsg'; msg.textContent = bad[0].name === 'phone' ? M.phone : bad[0].name === 'agree' ? M.agree : M.req; bad[0].focus(); return; }
      var data = { lang: cfg.lang || 'zh' }; new FormData(form).forEach(function (v, k) { data[k] = v; });
      var btn = $('button[type=submit]', form); btn.disabled = true;
      function done() { form.reset(); msg.className = 'fmsg ok'; msg.textContent = M.ok; btn.disabled = false; }
      if (cfg.endpoint) {
        fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw 0; done(); })
          .catch(function () { msg.className = 'fmsg'; msg.textContent = M.fail + cfg.email; btn.disabled = false; });
      } else {
        var F = M.f, sep = cfg.lang === 'en' ? ': ' : '：', vals = [data.name, data.phone, data.company, data.title, data.email || '', data.industry, data.topic || ''], body = F.map(function (k, i) { return k + sep + vals[i]; }).join('\n') + '\n\nLanguage: ' + (cfg.lang || 'zh');
        location.href = 'mailto:' + cfg.email + '?subject=' + encodeURIComponent(M.subj + data.name + ' · ' + data.company) + '&body=' + encodeURIComponent(body);
        msg.className = 'fmsg ok'; msg.textContent = M.mail_ok; btn.disabled = false;
      }
    });
    $$('input,select,textarea', form).forEach(function (el) { el.addEventListener('input', function () { el.classList.remove('bad'); }); });
  }
})();

/* ── 真实课题轮盘：点击/悬停联动，自动轮播 ── */
(function () {
  var box = document.querySelector('[data-wheel]'); if (!box) return;
  var segs = box.querySelectorAll('.seg'), items = box.querySelectorAll('.tpi'), cur = 0, timer = null, manual = false;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function set(k) { cur = +k; segs.forEach(function (s) { s.classList.toggle('on', +s.dataset.k === cur); }); items.forEach(function (b) { b.classList.toggle('on', +b.dataset.k === cur); }); }
  function stop() { manual = true; clearInterval(timer); }
  segs.forEach(function (s) { s.addEventListener('click', function () { stop(); set(s.dataset.k); }); s.addEventListener('mouseenter', function () { stop(); set(s.dataset.k); }); });
  items.forEach(function (b) { b.addEventListener('click', function () { stop(); set(b.dataset.k); }); b.addEventListener('mouseenter', function () { stop(); set(b.dataset.k); }); b.addEventListener('focus', function () { stop(); set(b.dataset.k); }); });
  set(0);
  if (!reduce) new IntersectionObserver(function (es) { if (manual) return; if (es[0].isIntersecting) { clearInterval(timer); timer = setInterval(function () { set((cur + 1) % segs.length); }, 3200); } else clearInterval(timer); }, { threshold: .4 }).observe(box);
})();

/* ── 视频：进入视口才加载并播放，离开即暂停；省流量或“减少动态效果”时只显示封面 ── */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var save = navigator.connection && navigator.connection.saveData;
  var vids = [].slice.call(document.querySelectorAll('video[data-src]'));
  if (vids.length && !reduce && !save && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', function () { v.classList.add('on'); }, { once: true }); }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (v.src) v.pause();
      });
    }, { rootMargin: '120px' });
    vids.forEach(function (v) { v.muted = true; io.observe(v); });
  }
})();

/* ── 子页头图动效：同一“弧形”语言下的六种变体（2026-12-02） ──
   bridge 关于 · layers 研修体系 · matrix 前沿Lab · network 导师 · ripple 社群 · launch 招生 */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rgba(c, a) { a = Math.min(1, a * 1.9); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')'; }
  var SKY = [0, 160, 215], LT = [127, 203, 235], PALE = [205, 238, 252], MID = [0, 114, 177], BR = [40, 110, 190];
  function run(cv) {
    var kind = cv.dataset.v; if (!kind || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W, H, mx = -9999, my = -9999, live = true, st = {};
    function A(cx, cy, rx, ry, t) { var a = Math.PI * (1.06 + t * 0.88); return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }
    function lift(p) { var dx = p[0] - mx, dy = p[1] - my; return [p[0], p[1] - Math.exp(-(dx * dx + dy * dy) / 22000) * 30]; }
    function size() {
      var dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var mob = W < 760; st = { cx: W * (mob ? .5 : .68), cy: H * 1.12, rx: W * (mob ? .62 : .52), ry: H * .95, mob: mob };
      var i, k;
      if (kind === 'bridge') { st.p = []; for (i = 0; i < (mob ? 40 : 90); i++) st.p.push({ l: i % 3, t: Math.random(), v: .0012 + Math.random() * .0018, s: .8 + Math.random() * 1.4 }); }
      if (kind === 'layers') { st.p = []; for (k = 0; k < 3; k++) for (i = 0; i < (mob ? 18 : 34); i++) st.p.push({ l: k, t: Math.random(), s: .8 + Math.random() * 1.6 }); }
      if (kind === 'network') {
        st.n = []; var N = mob ? 34 : 70;
        for (i = 0; i < N; i++) { var t = Math.random(), band = (Math.random() - .5) * .34, b = A(st.cx, st.cy, st.rx * (1 + band), st.ry * (1 + band), t); st.n.push({ x: b[0], y: b[1], bx: b[0], by: b[1], ph: Math.random() * 6.28 }); }
        st.e = [];
        for (i = 0; i < N; i++) for (k = i + 1; k < N; k++) { var dx = st.n[i].x - st.n[k].x, dy = st.n[i].y - st.n[k].y; if (dx * dx + dy * dy < (mob ? 9000 : 16000)) st.e.push([i, k]); }
        st.pk = []; for (i = 0; i < (mob ? 10 : 22); i++) st.pk.push({ e: Math.random() * st.e.length | 0, t: Math.random(), v: .008 + Math.random() * .012 });
      }
      if (kind === 'launch') { st.p = []; for (i = 0; i < (mob ? 26 : 56); i++) st.p.push({ k: Math.random(), t: Math.random(), v: .002 + Math.random() * .004, s: 1 + Math.random() * 1.6 }); }
    }
    function arcPath(rx, ry, col, lw, dash) {
      ctx.beginPath();
      for (var s = 0; s <= 60; s++) { var p = lift(A(st.cx, st.cy, rx, ry, s / 60)); if (s) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
      ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); ctx.setLineDash([]);
    }
    function dot(x, y, r, c) { ctx.beginPath(); ctx.arc(x, y, Math.max(.1, r * 1.35), 0, 6.283); ctx.fillStyle = c; ctx.fill(); }
    function frame(tm) {
      if (!live) return;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      var cx = st.cx, cy = st.cy, rx = st.rx, ry = st.ry, T = tm || 0;
      if (kind === 'bridge') {
        var lanes = [[1, 1, MID], [1.06, 1.07, SKY], [1.12, 1.14, LT]];
        lanes.forEach(function (L) { arcPath(rx * L[0], ry * L[1], rgba(L[2], .16), 1.2); });
        st.p.forEach(function (P) {
          if (!reduce) { P.t += P.v; if (P.t > 1) P.t = 0; }
          var L = lanes[P.l], h = Math.sin(P.t * Math.PI);
          for (var k = 0; k < 6; k++) { var tt = Math.max(0, P.t - k * .006), q = lift(A(cx, cy, rx * L[0], ry * L[1], tt)); dot(q[0], q[1], P.s * (1 - k / 7), rgba(k ? L[2] : PALE, (.2 + .8 * h) * (1 - k / 6))); }
        });
        [0, 1].forEach(function (e) { var q = lift(A(cx, cy, rx * 1.06, ry * 1.07, e)); dot(q[0], q[1], 5 + Math.sin(T * .003 + e * 3) * 1.5, rgba(e ? SKY : PALE, .9)); });
      } else if (kind === 'layers') {
        var L3 = [[.78, .74, LT, .0024], [.94, .92, SKY, .0016], [1.1, 1.1, BR, .001]];
        L3.forEach(function (L) { arcPath(rx * L[0], ry * L[1], rgba(L[2], .14), 1, [2, 7]); });
        st.p.forEach(function (P) { var L = L3[P.l]; if (!reduce) { P.t += L[3]; if (P.t > 1) P.t -= 1; } var q = lift(A(cx, cy, rx * L[0], ry * L[1], P.t)), h = Math.sin(P.t * Math.PI); dot(q[0], q[1], P.s * (.6 + h * .7), rgba(L[2], .25 + .75 * h)); });
      } else if (kind === 'matrix') {
        var rows = st.mob ? 7 : 11, cols = st.mob ? 34 : 60, scan = reduce ? .5 : (T * .00012) % 1.3 - .15;
        for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
          var t = c / (cols - 1), f = 1 + (r - rows / 2) * .022, q = lift(A(cx, cy, rx * f, ry * f, t)), d = Math.abs(t - scan), g = Math.exp(-d * d / .004);
          dot(q[0], q[1], .7 + 1.4 * t * (1 - r / rows) + g * 2.2, rgba(g > .3 ? PALE : SKY, .14 + .7 * g + .12 * t));
        }
      } else if (kind === 'network') {
        st.n.forEach(function (n) { n.x = n.bx + Math.sin(T * .0007 + n.ph) * 5; n.y = n.by + Math.cos(T * .0006 + n.ph) * 5; var q = lift([n.x, n.y]); n.qx = q[0]; n.qy = q[1]; });
        ctx.lineWidth = 1;
        st.e.forEach(function (e) { var a = st.n[e[0]], b = st.n[e[1]]; ctx.strokeStyle = rgba(SKY, .16); ctx.beginPath(); ctx.moveTo(a.qx, a.qy); ctx.lineTo(b.qx, b.qy); ctx.stroke(); });
        st.n.forEach(function (n) { dot(n.qx, n.qy, 2.2 + Math.sin(T * .002 + n.ph) * .8, rgba(LT, .75)); });
        st.pk.forEach(function (k) {
          if (!st.e.length) return;
          if (!reduce) { k.t += k.v; if (k.t > 1) { k.t = 0; k.e = Math.random() * st.e.length | 0; } }
          var e = st.e[k.e], a = st.n[e[0]], b = st.n[e[1]]; dot(a.qx + (b.qx - a.qx) * k.t, a.qy + (b.qy - a.qy) * k.t, 2.6, rgba(PALE, .95));
        });
      } else if (kind === 'ripple') {
        var ox = st.mob ? W * .5 : W * .74, oy = H * .98, n = 9;
        for (var i = 0; i < n; i++) {
          var ph = reduce ? i / n : ((T * .00009) + i / n) % 1, R = 40 + ph * Math.max(W, H) * .75, al = (1 - ph) * .5;
          ctx.beginPath(); ctx.arc(ox, oy, R, Math.PI * 1.08, Math.PI * 1.92); ctx.setLineDash(i % 2 ? [1.5, 7] : []);
          ctx.strokeStyle = rgba(i % 3 ? SKY : LT, al); ctx.lineWidth = i % 2 ? 2.6 : 1.6; ctx.stroke(); ctx.setLineDash([]);
        }
        dot(ox, oy - 6, 6, rgba(PALE, .9));
      } else if (kind === 'launch') {
        st.p.forEach(function (P) {
          if (!reduce) { P.t += P.v * (0.6 + P.t * 1.8); if (P.t > 1) { P.t = 0; P.k = Math.random(); } }
          var f = .7 + P.k * .55, tail = 16, h = Math.sin(P.t * Math.PI);
          for (var k = 0; k < tail; k++) { var tt = P.t - k * .004; if (tt < 0) break; var q = lift(A(cx, cy, rx * f, ry * f, tt)); dot(q[0], q[1], P.s * (1 - k / tail), rgba(k < 2 ? PALE : SKY, (.15 + .85 * h) * (1 - k / tail))); }
        });
        arcPath(rx * .98, ry * .98, rgba(SKY, .1), 1);
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    size(); addEventListener('resize', size);
    var host = cv.parentElement;
    host.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    host.addEventListener('pointerleave', function () { mx = my = -9999; });
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !live) { live = true; requestAnimationFrame(frame); } else if (!v) live = false; }).observe(cv);
    requestAnimationFrame(frame);
  }
  Array.prototype.forEach.call(document.querySelectorAll('canvas[data-v]'), run);
})();

/* ── 研修体系：横向翻页（每屏一块内容） ── */
(function () {
  var deck = document.getElementById('deck'); if (!deck) return;
  var track = deck.querySelector('.dtrack'), panels = [].slice.call(track.children), N = panels.length;
  var tabs = [].slice.call(deck.querySelectorAll('.dtabs button')), prev = deck.querySelector('.dprev'), next = deck.querySelector('.dnext');
  var count = deck.querySelector('.dcount b'), cur = -1, lock = 0, lastWheel = 0;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var busy = 0;
  function go(i, instant) {
    i = Math.max(0, Math.min(N - 1, i));
    busy = Date.now() + (instant || reduce ? 50 : 700); set(i);
    track.scrollTo({ left: i * track.clientWidth, behavior: instant || reduce ? 'auto' : 'smooth' });
  }
  function upd() { if (Date.now() < busy) return; set(Math.round(track.scrollLeft / Math.max(1, track.clientWidth))); }
  function set(i) {
    if (i === cur) return; var first = cur < 0; cur = i;
    tabs.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
    var on = tabs[i]; if (on && on.parentNode.scrollWidth > on.parentNode.clientWidth) on.parentNode.scrollTo({ left: on.offsetLeft - 40, behavior: 'smooth' });
    panels.forEach(function (p, j) { p.classList.toggle('cur', j === i); p.setAttribute('aria-hidden', j === i ? 'false' : 'true'); });
    deck.style.setProperty('--p', ((i + 1) / N).toFixed(3));
    count.textContent = pad(i + 1); prev.disabled = i === 0; next.disabled = i === N - 1;
    if (!first && history.replaceState) history.replaceState(null, '', '#' + panels[i].id);
  }
  track.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
  track.addEventListener('scrollend', function () { busy = 0; upd(); });
  deck.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) { e.preventDefault(); go(+b.dataset.go); } });
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  function inView() { var r = deck.getBoundingClientRect(); return r.top < innerHeight * .5 && r.bottom > innerHeight * .5; }
  addEventListener('keydown', function (e) {
    if (!inView() || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(cur + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); }
  });
  /* 鼠标滚轮上下滚动时翻页；首页向上、末页向下时交还给页面滚动 */
  deck.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;            // 触控板横向滑动：原生处理
    if (Math.abs(deck.getBoundingClientRect().top) > 4) return;     // 页面未停在翻页区顶部
    var dir = e.deltaY > 0 ? 1 : -1, pin = panels[cur] && panels[cur].querySelector('.pin');
    if (pin && pin.scrollHeight > pin.clientHeight + 2) {            // 当前页内容超出一屏（小屏）：先滚完再翻页
      if (dir > 0 && pin.scrollTop + pin.clientHeight < pin.scrollHeight - 2) return;
      if (dir < 0 && pin.scrollTop > 2) return;
    }
    if ((dir > 0 && cur === N - 1) || (dir < 0 && cur === 0)) return;
    e.preventDefault();
    var now = Date.now(), quiet = now - lastWheel > 220; lastWheel = now;
    if (now < lock && !quiet) return;
    if (Math.abs(e.deltaY) < 3) return;
    lock = now + 750; go(cur + dir);
  }, { passive: false });
  addEventListener('resize', function () { if (cur >= 0) go(cur, true); });
  /* 链接带 #锚点 时直接定位到对应页 */
  var h = location.hash.slice(1), k = panels.findIndex ? panels.findIndex(function (p) { return p.id === h; }) : -1;
  set(0);
  if (k > 0) { scrollTo(0, 0); go(k, true); }
  addEventListener('hashchange', function () { var j = panels.findIndex(function (p) { return p.id === location.hash.slice(1); }); if (j >= 0) { scrollTo(0, 0); go(j); } });

  /* 核心课程：模块切换 */
  var mb = [].slice.call(deck.querySelectorAll('.mb')), md = [].slice.call(deck.querySelectorAll('.mdet'));
  mb.forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.dataset.m;
      mb.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
      md.forEach(function (d) { d.hidden = d.dataset.m !== m; });
    });
  });
})();

/* ── 真实课题：课题方向 / 全年共创 切换 ── */
(function () {
  var box = document.querySelector('.segc'); if (!box) return;
  var bs = [].slice.call(box.querySelectorAll('button')), vs = [].slice.call(document.querySelectorAll('.sv'));
  function show(k) {
    box.dataset.k = k;
    bs.forEach(function (b) { var on = b.dataset.s == k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    vs.forEach(function (v) { v.hidden = v.dataset.s != k; });
  }
  bs.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.s); }); });
  if (location.hash === '#journey') { show(1); var t = document.querySelector('.dtabs [aria-controls="project"]'); if (t) t.click(); }
})();

/* ── 实战工作坊页：头图视差倾斜 + 问题打字效果 ── */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vis = document.querySelector('[data-tilt]');
  if (vis && !reduce && matchMedia('(pointer:fine)').matches) {
    var host = vis.closest('section');
    host.addEventListener('pointermove', function (e) {
      var r = vis.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      vis.style.transform = 'perspective(1200px) rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' + (-y * 8).toFixed(2) + 'deg)';
    });
    host.addEventListener('pointerleave', function () { vis.style.transform = ''; });
  }
  var con = document.querySelector('[data-type]'); if (!con || reduce) return;
  var qs = [].slice.call(con.querySelectorAll('.tq')), texts = qs.map(function (q) { return q.textContent; });
  qs.forEach(function (q) { q.style.minHeight = q.offsetHeight + 'px'; q.textContent = ''; });
  var started = false;
  new IntersectionObserver(function (es, io) {
    if (!es[0].isIntersecting || started) return; started = true; io.disconnect();
    var qi = 0;
    (function nextQ() {
      if (qi >= qs.length) return;
      var el = qs[qi], txt = texts[qi], ci = 0; el.classList.add('typing');
      (function tick() {
        ci++; el.textContent = txt.slice(0, ci);
        if (ci < txt.length) setTimeout(tick, 38 + Math.random() * 40);
        else { setTimeout(function () { if (qi < qs.length - 1) el.classList.remove('typing'); qi++; nextQ(); }, 380); }
      })();
    })();
  }, { threshold: .4 }).observe(con);
})();

/* ── 导师：分组搜索、图例联动 ── */
(function () {
  var inp = document.getElementById('psearch'); var sec = document.getElementById('people');
  if (inp && sec) {
    inp.addEventListener('input', function () {
      var q = inp.value.trim().toLowerCase(), total = 0;
      [].forEach.call(sec.querySelectorAll('.pgb'), function (g) {
        var n = 0;
        [].forEach.call(g.querySelectorAll('.pc'), function (c) { var ok = !q || (c.dataset.q || c.textContent).toLowerCase().indexOf(q) > -1; c.classList.toggle('out', !ok); if (ok) n++; });
        g.hidden = n === 0; total += n;
      });
      var em = sec.querySelector('.empty'); if (em) em.hidden = total > 0;
    });
  }
  var orbit = document.querySelector('.norb');
  if (orbit) [].forEach.call(document.querySelectorAll('.lgd'), function (a) {
    a.addEventListener('mouseenter', function () { orbit.dataset.hl = a.dataset.g; });
    a.addEventListener('mouseleave', function () { delete orbit.dataset.hl; });
  });
})();

/* ── 社群影集：折叠 / 展开 ── */
(function () {
  var w = document.querySelector('.galwrap'), m = document.querySelector('.galmore'); if (!w || !m) return;
  function open() { w.classList.remove('clip'); m.hidden = true; }
  m.querySelector('button').addEventListener('click', open);
  [].forEach.call(w.closest('section').querySelectorAll('.tab'), function (t) { t.addEventListener('click', open); });
})();

/* ── 师资体系：角色连线图（自动轮播 + 点选） ── */
(function () {
  var rg = document.querySelector('.rg'); if (!rg) return;
  var bs = [].slice.call(rg.querySelectorAll('.rb2')), lns = [].slice.call(rg.querySelectorAll('.ln')), ars = [].slice.call(rg.querySelectorAll('.arena'));
  var src = rg.querySelector('.rsrc'), name = src.querySelector('b'), cur = 0, timer = null, dur = 4500;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(i) {
    cur = i; var v = bs[i].dataset.v.split(',');
    bs.forEach(function (b, j) { var on = j === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); if (on) { var u = b.querySelector('u'); u.style.animation = 'none'; void u.offsetWidth; u.style.animation = ''; } });
    lns.forEach(function (l, k) { l.classList.toggle('lead', v[k] === '2'); l.classList.toggle('co', v[k] === '1'); });
    ars.forEach(function (a, k) { a.classList.toggle('lead', v[k] === '2'); a.classList.toggle('co', v[k] === '1'); });
    src.classList.add('sw'); setTimeout(function () { name.textContent = bs[i].querySelector('b').textContent; src.classList.remove('sw'); }, 200);
  }
  function play() { stop(); if (!reduce) timer = setInterval(function () { show((cur + 1) % bs.length); }, dur); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  bs.forEach(function (b, i) { b.addEventListener('click', function () { show(i); play(); }); b.addEventListener('mouseenter', function () { show(i); stop(); rg.classList.add('paused'); }); });
  rg.addEventListener('mouseleave', function () { rg.classList.remove('paused'); play(); });
  show(0);
  new IntersectionObserver(function (es) { if (es[0].isIntersecting) play(); else stop(); }).observe(rg);
})();

/* ── 关于：价值观展开面板 + 历程时间线 ── */
(function () {
  var ps = [].slice.call(document.querySelectorAll('.vp'));
  function on(p) { ps.forEach(function (x) { x.classList.toggle('on', x === p); }); }
  ps.forEach(function (p) {
    p.addEventListener('mouseenter', function () { if (matchMedia('(pointer:fine)').matches) on(p); });
    p.addEventListener('click', function () { on(p); });
    p.addEventListener('focus', function () { on(p); });
  });
  var tl = document.querySelector('.tline');
  if (tl) new IntersectionObserver(function (es, io) { if (es[0].isIntersecting) { tl.querySelector('.tbar i').classList.add('go'); io.disconnect(); } }, { threshold: .3 }).observe(tl);
})();

/* ── 动态 LOGO：进入视野播放，悬停可重播 ── */
(function () {
  var ls = [].slice.call(document.querySelectorAll('.alogo')); if (!ls.length) return;
  function play(el) { el.classList.remove('play'); void el.offsetWidth; el.classList.add('play'); el._t = Date.now(); }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !e.target._t) play(e.target); }); }, { threshold: .4 });
  ls.forEach(function (el) {
    io.observe(el);
    el.addEventListener('mouseenter', function () { if (Date.now() - (el._t || 0) > 2600) play(el); });
  });
})();

/* ── 前沿 Lab 页：行业选择器 + 研学步骤随滚动点亮 ── */
(function () {
  var ts = [].slice.call(document.querySelectorAll('.lxt')), qs = [].slice.call(document.querySelectorAll('.lxq'));
  ts.forEach(function (b) {
    function pick() { ts.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); }); qs.forEach(function (q) { q.hidden = q.dataset.i !== b.dataset.i; }); }
    b.addEventListener('click', pick); b.addEventListener('mouseenter', function () { if (matchMedia('(pointer:fine)').matches) pick(); });
  });
  var st = document.querySelector('.lxsteps'); if (!st) return;
  var items = [].slice.call(st.querySelectorAll('.lxs')), line = st.querySelector('.lxline');
  function upd() {
    var r = st.getBoundingClientRect(), mid = innerHeight * .6, p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
    line.style.setProperty('--lp', (p * 100).toFixed(1) + '%');
    items.forEach(function (it) { it.classList.toggle('on', it.getBoundingClientRect().top < mid); });
  }
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
})();

/* ── 全站：滚动进度条、页面切换淡出、Lab 总览方向展示 ── */
(function () {
  var bar = document.querySelector('.sprog');
  function sp() { var h = document.documentElement.scrollHeight - innerHeight; if (bar) bar.style.setProperty('--sp', h > 0 ? (scrollY / h).toFixed(4) : 0); }
  addEventListener('scroll', sp, { passive: true }); addEventListener('resize', sp); sp();
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || a.target === '_blank') return;
    var href = a.getAttribute('href'); if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|https?:)/.test(href)) return;
    var u = new URL(a.href); if (u.pathname === location.pathname) return;
    e.preventDefault(); document.body.classList.add('leaving'); setTimeout(function () { location.href = a.href; }, 200);
  });
  addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });
  var its = [].slice.call(document.querySelectorAll('.lsi')), ims = [].slice.call(document.querySelectorAll('.lsf img')), cnt = document.querySelector('.lsc b');
  its.forEach(function (it) {
    function on() { var i = it.dataset.i; its.forEach(function (x) { x.classList.toggle('on', x === it); }); ims.forEach(function (m) { m.classList.toggle('on', m.dataset.i === i); }); if (cnt) cnt.textContent = ('0' + (+i + 1)).slice(-2); }
    it.addEventListener('mouseenter', on); it.addEventListener('focus', on);
  });
})();

/* ── 手机菜单：点任一链接后收起（含本页锚点） ── */
(function () {
  var nav = document.getElementById('nav'), dr = document.getElementById('drawer'), bg = nav && nav.querySelector('.burger'); if (!dr) return;
  dr.addEventListener('click', function (e) { if (!e.target.closest('a')) return; nav.classList.remove('open'); document.body.style.overflow = ''; if (bg) bg.setAttribute('aria-expanded', 'false'); });
})();
