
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
