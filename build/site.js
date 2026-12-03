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
