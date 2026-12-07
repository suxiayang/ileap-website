/* ── 点选切换内容：电脑上左右对照；手机上内容就地展开在被点的那一项下面（不用再往下找） ── */
window.ileapAcc = function (btns, pans, key, hover) {
  btns = [].slice.call(btns); pans = [].slice.call(pans); if (!btns.length || !pans.length) return;
  var mq = matchMedia('(max-width:760px)'), home = pans[0].parentNode;
  function pan(b) { return pans.filter(function (p) { return p.dataset[key] === b.dataset[key]; })[0]; }
  function show(b) {
    btns.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
    pans.forEach(function (p) { p.hidden = !b || p.dataset[key] !== b.dataset[key]; });
  }
  function place() {
    document.documentElement.style.overflowAnchor = mq.matches ? 'none' : '';   // 自己控制展开后的位置，不让浏览器再挪一次
    if (mq.matches) btns.forEach(function (b) { var p = pan(b); if (p) b.after(p); });
    else { pans.forEach(function (p) { home.appendChild(p); }); if (!btns.some(function (b) { return b.classList.contains('on'); })) show(btns[0]); }
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      if (!mq.matches) { show(b); return; }
      var y0 = b.getBoundingClientRect().top, was = b.classList.contains('on');
      show(was ? null : b);
      var dy = b.getBoundingClientRect().top - y0; if (dy) scrollTo({ top: scrollY + dy, behavior: 'instant' });   // 上面那项收起时，被点的这一项留在原位
    });
    if (hover) b.addEventListener('mouseenter', function () { if (matchMedia('(pointer:fine)').matches && !mq.matches) show(b); });
  });
  if (mq.addEventListener) mq.addEventListener('change', place);
  place();
};


/* ── 研修体系：横向翻页（每屏一块内容） ── */
(function () {
  var deck = document.getElementById('deck'); if (!deck) return;
  var track = deck.querySelector('.dtrack'), panels = [].slice.call(track.children), N = panels.length;
  var tabs = [].slice.call(deck.querySelectorAll('.dtabs button')), prev = deck.querySelector('.dprev'), next = deck.querySelector('.dnext');
  var count = deck.querySelector('.dcount b'), cur = -1, lock = 0, lastWheel = 0;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var busy = 0;
  /* 手机（≤760px）：各页上下排开，随页面滚动；标签点按后滚到对应一段 */
  var stackMq = matchMedia('(max-width:760px)');
  function stacked() { return true; }   // 全部屏幕都上下排开：每一段不再受一屏高度限制（原来电脑上是左右翻页）
  function stackOff() { var nav = document.getElementById('nav'), bar = deck.querySelector('.dbar'); return (nav ? nav.offsetHeight : 0) + (bar ? bar.offsetHeight : 0) - 1; }
  function stackUpd() {
    if (!stacked() || Date.now() < busy) return;
    var off = stackOff() + 80, k = 0;
    panels.forEach(function (p, j) { if (p.getBoundingClientRect().top <= off) k = j; });
    set(k);
  }
  addEventListener('scroll', function () { if (stacked()) requestAnimationFrame(stackUpd); }, { passive: true });
  function go(i, instant) {
    i = Math.max(0, Math.min(N - 1, i));
    if (stacked()) {
      busy = Date.now() + (instant || reduce ? 50 : 700); set(i);
      scrollTo({ top: Math.max(0, panels[i].getBoundingClientRect().top + scrollY - stackOff()), behavior: instant || reduce ? 'auto' : 'smooth' });
      return;
    }
    busy = Date.now() + (instant || reduce ? 50 : 700); set(i);
    track.scrollTo({ left: i * track.clientWidth, behavior: instant || reduce ? 'auto' : 'smooth' });
  }
  function upd() { if (stacked() || Date.now() < busy) return; set(Math.round(track.scrollLeft / Math.max(1, track.clientWidth))); }
  function set(i) {
    if (i === cur) return; var first = cur < 0; cur = i;
    tabs.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
    var on = tabs[i]; if (on && on.parentNode.scrollWidth > on.parentNode.clientWidth) on.parentNode.scrollTo({ left: on.offsetLeft - 40, behavior: 'smooth' });
    panels.forEach(function (p, j) { p.classList.toggle('cur', j === i); p.setAttribute('aria-hidden', j === i || stacked() ? 'false' : 'true'); });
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
    if (stacked()) return;                                          // 手机上下排开：不接管滚轮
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
  addEventListener('resize', function () { if (cur >= 0 && !stacked()) go(cur, true); });
  /* 链接带 #锚点 时直接定位到对应页 */
  var h = location.hash.slice(1), k = panels.findIndex ? panels.findIndex(function (p) { return p.id === h; }) : -1;
  set(0);
  if (k > 0) { if (stacked()) setTimeout(function () { go(k, true); }, 60); else { scrollTo(0, 0); go(k, true); } }
  addEventListener('hashchange', function () { var j = panels.findIndex(function (p) { return p.id === location.hash.slice(1); }); if (j >= 0) { if (!stacked()) scrollTo(0, 0); go(j); } });

  /* 总览：中心的课题在五类课题方向间轮换 */
  (function () {
    var q = deck.querySelector('.oq'); if (!q || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var list = []; try { list = JSON.parse(q.dataset.q); } catch (e) {} if (list.length < 2) return; var k = 0;
    setInterval(function () { if (document.hidden) return; q.classList.add('sw'); setTimeout(function () { k = (k + 1) % list.length; q.textContent = list[k]; q.classList.remove('sw'); }, 420); }, 2800);
  })();
  /* Lab 研学：六道窗，移到（或点到）哪一道就推开哪一道；只播放推开那一道的影像 */
  (function () {
    var rail = deck.querySelector('[data-flx]'); if (!rail) return;
    var ps = [].slice.call(rail.querySelectorAll('.flx-p')), fine = matchMedia('(pointer:fine)');
    function on(p) {
      ps.forEach(function (x) {
        var is = x === p, v = x.querySelector('video'); x.classList.toggle('on', is);
        if (!v) return;
        if (is) { if (!v.src) { v.src = v.dataset.src || v.dataset.vsrc; v.muted = true; v.addEventListener('playing', function () { v.classList.add('on'); }, { once: true }); } var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else if (v.src) v.pause();
      });
    }
    ps.forEach(function (p) {
      p.addEventListener('mouseenter', function () { if (fine.matches && innerWidth > 760) on(p); });
      p.addEventListener('focus', function () { on(p); });
      p.addEventListener('click', function (e) { if (!p.classList.contains('on')) { e.preventDefault(); on(p); } });
    });
    var first = ps[0] && ps[0].querySelector('video'); if (first) first.addEventListener('playing', function () { first.classList.add('on'); }, { once: true });
  })();
  /* 课题共创：主线随滚动点亮，经过的阶段亮起 */
  (function () {
    var line = deck.querySelector('[data-cjx]'); if (!line) return;
    var ss = [].slice.call(line.querySelectorAll('.cjx-s')), tick = 0;
    function upd() {
      tick = 0; var r = line.getBoundingClientRect(), mid = innerHeight * .58, p = Math.max(0, Math.min(1, (mid - r.top) / Math.max(1, r.height)));
      line.style.setProperty('--cj', p.toFixed(4));
      ss.forEach(function (s) { var b = s.getBoundingClientRect(); s.classList.toggle('past', b.top + b.height / 2 < mid + 4); });
    }
    addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(upd); }, { passive: true });
    addEventListener('resize', upd); upd();
  })();
  /* 系统课程：手机上点模块标题展开/收起关键问题与课程主题；电脑上全部展开 */
  [].slice.call(deck.querySelectorAll('.mrow .mk')).forEach(function (b) {
    b.addEventListener('click', function () { var r = b.parentNode, o = !r.classList.contains('open'); r.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  });
  /* 从别的页面点某个模块进来（#m1–#m5）：展开那一个 */
  var hm = location.hash.match(/^#m([1-5])$/);
  if (hm) { var tr = document.getElementById('m' + hm[1]); if (tr) { tr.classList.add('open'); var tb = tr.querySelector('.mk'); if (tb) tb.setAttribute('aria-expanded', 'true'); } }
})();

/* ── 研修体系 · 实战工作坊：悬停哪一行，右边换成哪一场的大图和说明 ── */
(function () {
  var box = document.querySelector('[data-wkl]'); if (!box) return;
  var rows = [].slice.call(box.querySelectorAll('.wr')), ims = [].slice.call(box.querySelectorAll('.wkf img')), ps = [].slice.call(box.querySelectorAll('.wkd p')), no = box.querySelector('.wkno');
  function on(i) { [rows, ims, ps].forEach(function (g) { g.forEach(function (x) { x.classList.toggle('on', x.dataset.i === i); }); }); no.textContent = ('0' + (+i + 1)).slice(-2); }
  rows.forEach(function (r) { r.addEventListener('mouseenter', function () { on(r.dataset.i); }); r.addEventListener('focus', function () { on(r.dataset.i); }); });
})();

/* ── 研修体系 · 真实课题：弧线上的四个阶段，悬停或点按哪个，右侧展开哪个，弧线亮到那里 ── */
(function () {
  var box = document.querySelector('[data-lq]'); if (!box) return;
  var ns = [].slice.call(box.querySelectorAll('.lqs')), xs = [].slice.call(box.querySelectorAll('.lqx'));
  function on(k) { ns.forEach(function (n) { n.classList.toggle('on', n.dataset.k === k); n.classList.toggle('past', +n.dataset.k < +k); }); xs.forEach(function (x) { x.classList.toggle('on', x.dataset.k === k); }); box.style.setProperty('--px', ns[+k].style.getPropertyValue('--x')); }
  ns.forEach(function (n) { n.addEventListener('mouseenter', function () { on(n.dataset.k); }); n.addEventListener('focus', function () { on(n.dataset.k); }); n.addEventListener('click', function () { on(n.dataset.k); }); });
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
  window.ileapAcc(ts, qs, 'i', true);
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
  var lsq = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || (navigator.connection && navigator.connection.saveData);
  var its = [].slice.call(document.querySelectorAll('.lsi')), ims = [].slice.call(document.querySelectorAll('.lsf .lsp')), cnt = document.querySelector('.lsc b');
  its.forEach(function (it) {
    function on() { var i = it.dataset.i; its.forEach(function (x) { x.classList.toggle('on', x === it); }); ims.forEach(function (m) { var a = m.dataset.i === i, v = m.querySelector('video'); m.classList.toggle('on', a); if (!v) return; if (a && !lsq) { if (!v.src) { v.src = v.dataset.src || v.dataset.vsrc; v.addEventListener('playing', function () { v.classList.add('on'); }, { once: true }); } var p = v.play(); if (p && p.catch) p.catch(function () {}); } else if (v.src) v.pause(); }); if (cnt) cnt.textContent = ('0' + (+i + 1)).slice(-2); }
    it.addEventListener('mouseenter', on); it.addEventListener('focus', on);
  });
})();

/* ── 手机菜单：点任一链接后收起（含本页锚点） ── */
(function () {
  var nav = document.getElementById('nav'), dr = document.getElementById('drawer'), bg = nav && nav.querySelector('.burger'); if (!dr) return;
  dr.addEventListener('click', function (e) { if (!e.target.closest('a')) return; nav.classList.remove('open'); document.body.style.overflow = ''; if (bg) bg.setAttribute('aria-expanded', 'false'); });
})();
