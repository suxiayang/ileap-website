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
      ctx.fillStyle = '#062650'; ctx.fillRect(0, 0, W, H);
    }
    function pt(a, t, tm) {
      var ang = Math.PI * (1.08 + t * 0.84), x = a.cx + a.rx * Math.cos(ang), y = a.cy + a.ry * Math.sin(ang);
      var dx = x - mx, dy = y - my; y -= Math.exp(-(dx * dx + dy * dy) / 26000) * 38;
      return [x + Math.sin(tm * 0.0006 + a.k * 0.3) * 4, y];
    }
    function frame(tm) {
      if (!run) return;
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(6,38,80,0.22)'; ctx.fillRect(0, 0, W, H);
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
  /* ── 首页头图：飞跃弧线升级版——地平线光弧、周期掠过的“飞跃”光点、景深、指针视差、滚动抬升 ── */
  function leapHero(cv, opt) {
    if (!cv || !cv.getContext) return; opt = opt || { d: 1, l: 1, cx: .6, top: 1 };
    var TR = null, vmode = cv.parentElement.classList.contains('hvid'), ctx = cv.getContext('2d'), hero = cv.parentElement, W, H, arcs = [], dust = [], bok = [], K = 0;
    var mx = 0, my = 0, on = false, down = false, tx = 0, ty = 0, sx = 0, sy = 0, sc = 0, lastS = -1, run = true, t0 = null, mob = false;
    var comet = { t: -1, next: 350 }, SUN = null, em = [], neb = [], rip = [];
    var C1 = [0, 70, 135], C2 = [0, 160, 215], C3 = [205, 238, 252];
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    function size() {
      var dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mob = W < 760; K = vmode && !mob ? 0 : Math.round((mob ? 20 : 38) * opt.d); var per = mob ? 9 : 15; arcs = [];
      /* 手机首页：弧线在上、文字在下。按文字块的位置算弧线，弧脚正好落在文字上方，不压字 */
      /* 手机首页：弧线是标题与按钮之间的一道“地平线”——标题在弧上升起，按钮落在弧下。按 h1 与按钮的实际位置算 */
      var up = mob && opt.top, h1 = up && hero.querySelector('h1'), cta = up && hero.querySelector('.hcta'), hz = null;
      if (h1 && cta) {
        var hr = hero.getBoundingClientRect(), top = h1.getBoundingClientRect().bottom - hr.top, bot = cta.getBoundingClientRect().top - hr.top, gap = Math.max(160, bot - top);
        var low = top + gap * .74, spread = gap * .5, ry0 = Math.max(60, (bot - 8 - low) / .22), dr = ry0 * .018;
        hz = { low: low, ry0: ry0, dr: dr, dc: dr - spread / (K || 1) }; hero.style.setProperty('--ya', Math.round(vmode ? top + gap * .36 : low - spread * .4) + 'px');
      }
      /* 电脑首页有视频时：光弧贴着视频里星球的大气边缘（在 1280×720 原片上量得：椭圆中心 x .977、y 1.285，半轴 .703W × .708H），按 object-fit:cover 换算到屏幕 */
      var vg = null;
      /* 手机用的是同一段视频的竖向裁切（原片 x 835 起、宽 405） */
      var ve = vmode && hero.querySelector(mob ? '.hvv' : '.hvh');
      if (ve) { var hb0 = hero.getBoundingClientRect(), vr = ve.getBoundingClientRect(), vw = vr.width || W, vh = vr.height || H, sx0 = mob ? 835 : 0, sw = mob ? 405 : 1280, vs = Math.max(vw / sw, vh / 720), vox = vr.left - hb0.left + (vw - sw * vs) / 2, voy = vr.top - hb0.top + (vh - 720 * vs) / 2; vg = { cx: vox + (1250 - sx0) * vs, cy: voy + 925 * vs, rx: 900 * vs, ry: 510 * vs }; }
      for (var k = 0; k < K; k++) {
        var a = vg ? { rx: vg.rx * (1 + k * .004), ry: vg.ry + k * H * (mob ? .0016 : .0028), cy: vg.cy + k * H * .0006, cx: vg.cx, a0: mob ? 1.2 : 1.12, a1: mob ? .32 : .46 } : hz ? { rx: W * (0.8 + k * 0.012), ry: hz.ry0 + k * hz.dr, cx: W * .5, cy: hz.low + hz.ry0 + k * hz.dc }
                   : { rx: W * (0.56 + k * 0.0065), ry: H * (0.5 + k * 0.0095) * opt.l, cx: W * (mob ? 0.5 : opt.cx), cy: H * (1.02 + k * 0.004) };
        a.k = k; a.z = k / K; a.p = []; a.gx = W * .6; a.gy = H * .5; a.ga = 0; a.gs = 190; a.vx = 0; a.vy = 0; a.va = 0; a.vs = 0;
        for (var j = 0; j < per; j++) a.p.push({ t: Math.random(), v: 0.0006 + Math.random() * 0.0016, s: 0.6 + Math.random() * 1.5 });
        arcs.push(a);
      }
      /* 电脑首页：太阳在原片 (1200, 420)；从这里生出向外飘散的光尘，天空里几团缓慢呼吸的星云光雾 */
      SUN = null; em = []; neb = [];
      if (ve && !mob) {
        SUN = { x: vox + 1200 * vs, y: voy + 420 * vs };
        for (var e = 0; e < 44; e++) em.push(spawn(Math.random()));
        neb = [[.74, .30, .30, [0, 160, 215]], [.90, .50, .22, [127, 203, 235]], [.58, .14, .26, [0, 114, 177]], [.82, .10, .18, [205, 238, 252]]].map(function (n, i) { return { x: n[0], y: n[1], r: n[2], c: n[3], ph: i * 1.7 }; });
      }
      var th = hero.querySelector('h1'), hb = hero.getBoundingClientRect(); TR = th ? (function (r) { return { l: r.left - hb.left - 30, r: r.right - hb.left + 30, t: r.top - hb.top - 30, b: r.bottom - hb.top + 30 }; })(th.getBoundingClientRect()) : null;
      dust = []; for (var d = 0; d < (vmode ? (mob ? 34 : 72) : (mob ? 22 : 54)); d++) dust.push({ x: Math.random(), y: Math.random() * (vmode ? 1 : .72), ph: Math.random() * 6.28, z: .3 + Math.random() * .7, ox: 0, oy: 0, vx: 0, vy: 0 });
      bok = []; for (var b = 0; b < (K ? (mob ? 4 : 9) : 0); b++) bok.push({ a: K - 1 - (Math.random() * 10 | 0), t: Math.random(), v: 0.0003 + Math.random() * 0.0005, r: 5 + Math.random() * 9 });
    }
    function spawn(age) {
      /* 光尘：从太阳附近生出，沿光芒方向（向左、向上，约 178°–262°）飘散 */
      var an = (178 + Math.random() * 84) * Math.PI / 180, sp = .12 + Math.random() * .3, z = .3 + Math.random() * .7;
      return { x: SUN.x + (Math.random() - .5) * 70, y: SUN.y + (Math.random() - .5) * 34, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .75, z: z, life: 0, max: 900 + Math.random() * 900, ox: 0, oy: 0, wx: 0, wy: 0, ph: Math.random() * 6.28, pre: age };
    }
    function pt(a, t, tm) {
      var ang = Math.PI * ((a.a0 || 1.08) + t * (a.a1 || 0.84)), par = 1 + a.k * 0.09;
      var x = a.cx + a.rx * Math.cos(ang) + sx * 9 * par, y = a.cy + a.ry * Math.sin(ang) + sy * 6 * par - sc * H * (0.16 + a.z * 0.14);
      var dx = a.gx - x, dy = a.gy - y, d2 = dx * dx + dy * dy, dist = Math.sqrt(d2) || 1, amt = 52 * a.ga; if (amt > dist * .8) amt = dist * .8;
      var w = Math.exp(-d2 / (2 * a.gs * a.gs)) * amt / dist;
      return [x + dx * w + Math.sin(tm * 0.0006 + a.k * 0.3) * 4, y + dy * w];
    }
    function limb(tm, R) {
      var A = arcs[0], n = 64, g = ctx.createLinearGradient(A.cx - A.rx, 0, A.cx + A.rx, 0);
      (mob ? [[1.4, .12], [6, .03], [22, .014]] : [[1.2, .05], [5, .012], [16, .005]]).forEach(function (L) {
        g = ctx.createLinearGradient(A.cx - A.rx, 0, A.cx + A.rx, 0);
        g.addColorStop(0, 'rgba(0,114,177,0)'); g.addColorStop(.3, 'rgba(0,160,215,' + L[1] + ')'); g.addColorStop(.62, 'rgba(205,238,252,' + (L[1] * 1.7) + ')'); g.addColorStop(.9, 'rgba(0,160,215,' + L[1] + ')'); g.addColorStop(1, 'rgba(0,114,177,0)');
        ctx.beginPath(); for (var s = 0; s <= n * R; s++) { var q = pt(A, s / n, tm); s ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
        ctx.strokeStyle = g; ctx.lineWidth = L[0]; ctx.stroke();
      });
    }
    function frame(tm) {
      if (!run) return;
      if (t0 === null) t0 = tm; var el = tm - t0, R = reduce ? 1 : Math.min(1, el / 1900); R = 1 - Math.pow(1 - R, 3);
      sx += (tx - sx) * .05; sy += (ty - sy) * .05; sc = Math.min(1, Math.max(0, (window.pageYOffset || 0) / (H || 1)));
      if (Math.abs(sc - lastS) > .004) { lastS = sc; hero.style.setProperty('--hs', sc.toFixed(3)); }
      /* 每条弧各自是一根弹簧：被指针“引力”吸过去，按下时拉得更开，松开或移走时回弹并余振 */
      for (var g = 0; g < arcs.length; g++) {
        var G = arcs[g], st = .13 - G.z * .075, dm = .8 + G.z * .06, ta = on ? (down ? 2.3 : 1) : 0, ts = down ? 280 : 190;
        G.vx = (G.vx + (mx - G.gx) * st) * dm; G.gx += G.vx; G.vy = (G.vy + (my - G.gy) * st) * dm; G.gy += G.vy;
        G.va = (G.va + (ta - G.ga) * (st * .7)) * (dm + .06); G.ga += G.va; G.vs = (G.vs + (ts - G.gs) * .08) * .8; G.gs += G.vs;
      }
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = SUN ? '#000' : 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      if (vmode) {
        if (SUN) {
          /* 星云光雾 */
          for (var n = 0; n < neb.length; n++) {
            var N = neb[n], br = .5 + .5 * Math.sin(tm * .00035 + N.ph), nx = (N.x + Math.sin(tm * .00005 + N.ph) * .03) * W + sx * 30, ny = (N.y + Math.cos(tm * .00006 + N.ph) * .03) * H + sy * 20 - sc * H * .12, nr = N.r * W * (.9 + br * .2);
            var ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr); ng.addColorStop(0, 'rgba(' + N.c.join(',') + ',' + (.012 + .012 * br).toFixed(4) + ')'); ng.addColorStop(1, 'rgba(' + N.c.join(',') + ',0)');
            ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(nx, ny, nr, 0, 6.283); ctx.fill();
          }
          /* 光尘 */
          for (var e = 0; e < em.length; e++) {
            var Q = em[e];
            if (Q.pre) { var steps = Q.pre * Q.max | 0; Q.x += Q.vx * steps; Q.y += Q.vy * steps; Q.life = steps; Q.pre = 0; }
            if (!reduce) { Q.life++; Q.x += Q.vx * (.6 + Q.z * .7); Q.y += Q.vy * (.6 + Q.z * .7) - .02; Q.vx *= 1.0006; Q.vy *= 1.0006; }
            if (Q.life > Q.max || Q.x < -40 || Q.y < -40) { em[e] = spawn(0); continue; }
            var qx = Q.x + sx * 22 * Q.z, qy = Q.y + sy * 14 * Q.z - sc * H * .1;
            if (on) { var ex = qx + Q.ox - mx, ey = qy + Q.oy - my, ed = Math.sqrt(ex * ex + ey * ey) || 1, er = down ? 220 : 140; if (ed < er) { var ef = (1 - ed / er) * (down ? 3.4 : 1.7); Q.wx += ex / ed * ef; Q.wy += ey / ed * ef; } }
            for (var ri = 0; ri < rip.length; ri++) { var RP = rip[ri], rx2 = qx - RP.x, ry2 = qy - RP.y, rd = Math.sqrt(rx2 * rx2 + ry2 * ry2) || 1; if (Math.abs(rd - RP.r) < 26) { Q.wx += rx2 / rd * 2.2 * RP.a; Q.wy += ry2 / rd * 2.2 * RP.a; } }
            Q.wx = (Q.wx - Q.ox * .035) * .9; Q.wy = (Q.wy - Q.oy * .035) * .9; Q.ox += Q.wx; Q.oy += Q.wy;
            var lf = Q.life / Q.max, env = Math.min(1, lf * 6) * (1 - lf), spd = Math.min(1, Math.sqrt(Q.wx * Q.wx + Q.wy * Q.wy) / 3);
            var ppx = qx + Q.ox, ppy = qy + Q.oy, inT = TR && ppx > TR.l && ppx < TR.r + 40 && ppy > TR.t && ppy < TR.b ? .25 : 1;
            var al = ((.2 + .45 * Q.z) * env * (.7 + .3 * Math.sin(tm * .002 + Q.ph)) * inT + spd * .4) * Math.max(0, Math.min(1, (ppy - 70) / 110));
            ctx.fillStyle = 'rgba(' + (lf < .3 ? '235,246,255' : '170,222,245') + ',' + Math.min(1, al).toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(ppx, ppy, (.5 + Q.z * 1.1) * (1 + spd * .5), 0, 6.283); ctx.fill();
          }
          /* 涟漪 */
          for (var ri = rip.length - 1; ri >= 0; ri--) { var RP = rip[ri]; RP.r += 6; RP.a *= .955; if (RP.a < .03) { rip.splice(ri, 1); continue; }  }
        }
        if (on) { var gl = ctx.createRadialGradient(mx, my, 0, mx, my, down ? 220 : 150); gl.addColorStop(0, 'rgba(0,160,215,' + (down ? .16 : .09) + ')'); gl.addColorStop(1, 'rgba(0,160,215,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(mx, my, down ? 220 : 150, 0, 6.283); ctx.fill(); }
        for (var d = 0; d < dust.length; d++) {
          var D = dust[d]; if (!reduce) { D.y -= .00004 * (.4 + D.z); if (D.y < -.02) { D.y = 1.02; D.x = Math.random(); } }
          var px = D.x * W + sx * 18 * D.z, py = D.y * H + sy * 12 * D.z - sc * H * .1;
          if (on) { var ddx = px + D.ox - mx, ddy = py + D.oy - my, dd = Math.sqrt(ddx * ddx + ddy * ddy) || 1, rr = down ? 200 : 130; if (dd < rr) { var f = (1 - dd / rr) * (down ? 3.2 : 1.6); D.vx += ddx / dd * f; D.vy += ddy / dd * f; } }
          D.vx = (D.vx - D.ox * .04) * .9; D.vy = (D.vy - D.oy * .04) * .9; D.ox += D.vx; D.oy += D.vy;
          var tw = .5 + .5 * Math.sin(tm * .0013 + D.ph), sp = Math.min(1, Math.sqrt(D.vx * D.vx + D.vy * D.vy) / 3);
          var yy = py + D.oy, fy = Math.min(1, Math.max(0, (yy - 100) / (H * .22))), ft = TR && px > TR.l && px < TR.r && yy > TR.t && yy < TR.b ? .3 : 1;
          ctx.fillStyle = 'rgba(205,238,252,' + (((.08 + .22 * tw) * D.z) * fy * ft + sp * .45).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(px + D.ox, py + D.oy, (.6 + D.z * .9) * (1 + sp * .8), 0, 6.283); ctx.fill();
        }
      } else {
        for (var d = 0; d < dust.length; d++) { var D = dust[d], al = .05 * (.5 + .5 * Math.sin(tm * .0011 + D.ph)) * D.z; ctx.fillStyle = 'rgba(205,238,252,' + al.toFixed(3) + ')'; ctx.fillRect(D.x * W + sx * 14 * D.z, D.y * H + sy * 10 * D.z - sc * H * .08, 1.3, 1.3); }
        limb(tm, R);
      }
      var ce = -9;
      if (!reduce) {
        if (comet.t < 0 && el > comet.next) comet.t = 0;
        if (comet.t >= 0) { comet.t += 1 / 150; ce = comet.t * comet.t * (3 - 2 * comet.t); if (comet.t >= 1) { comet.t = -1; comet.next = el + 6200; ce = -9; } }
      }
      for (var k = 0; k < arcs.length; k++) {
        var A = arcs[k], near = 1 - A.z * .55;
        for (var m = 0; m < A.p.length; m++) {
          var P = A.p[m]; if (!reduce) { P.t += P.v; if (P.t > 1) P.t -= 1; }
          if (P.t > R) continue;
          var q2 = pt(A, P.t, tm), lift = Math.sin(P.t * Math.PI), bst = ce > -1 ? Math.exp(-(P.t - ce) * (P.t - ce) / .0022) * near : 0;
          var c = P.t < .55 ? mix(C1, C2, P.t / .55) : mix(C2, C3, (P.t - .55) / .45); if (bst > .02) c = mix(c, C3, Math.min(1, bst));
          var fT = TR && q2[0] > TR.l && q2[0] < TR.r + 60 && q2[1] > TR.t && q2[1] < TR.b ? .22 : 1;
          ctx.fillStyle = 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (Math.min(1, 0.22 + 0.78 * lift * near + bst * .7) * fT).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(q2[0], q2[1], P.s * (mob ? 1.3 : 1) * (0.6 + lift * 0.8) * (1 + bst * 1.3), 0, 6.283); ctx.fill();
        }
      }
      for (var b = 0; b < bok.length; b++) { var B = bok[b]; if (!reduce) { B.t += B.v; if (B.t > 1) B.t -= 1; } if (B.t > R) continue; var qb = pt(arcs[B.a], B.t, tm), gb = ctx.createRadialGradient(qb[0], qb[1], 0, qb[0], qb[1], B.r); gb.addColorStop(0, 'rgba(127,203,235,' + (.02 * Math.sin(B.t * Math.PI)).toFixed(3) + ')'); gb.addColorStop(1, 'rgba(127,203,235,0)'); ctx.fillStyle = gb; ctx.beginPath(); ctx.arc(qb[0], qb[1], B.r, 0, 6.283); ctx.fill(); }
      if (ce > -1 && K) {
        var h = pt(arcs[Math.min(5, K - 1)], ce, tm), fade = Math.sin(Math.min(1, ce * 6) * 1.5708) * Math.sin(Math.min(1, (1 - ce) * 5) * 1.5708);
        var gh = ctx.createRadialGradient(h[0], h[1], 0, h[0], h[1], 26); gh.addColorStop(0, 'rgba(205,238,252,' + (.34 * fade).toFixed(3) + ')'); gh.addColorStop(1, 'rgba(0,160,215,0)');
        ctx.fillStyle = gh; ctx.beginPath(); ctx.arc(h[0], h[1], 26, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,' + fade.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(h[0], h[1], 2.8, 0, 6.283); ctx.fill();
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    size(); addEventListener('resize', size); if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
    function mv(e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; tx = mx / r.width - .5; ty = my / r.height - .5; on = true; }
    hero.addEventListener('pointermove', mv);
    hero.addEventListener('pointerdown', function (e) { mv(e); down = true; if (SUN && rip.length < 4) rip.push({ x: mx, y: my, r: 4, a: 1 }); });
    addEventListener('pointerup', function (e) { down = false; if (e.pointerType === 'touch') on = false; });
    addEventListener('pointercancel', function () { down = false; on = false; });
    hero.addEventListener('pointerleave', function () { on = false; down = false; tx = ty = 0; });
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !run) { run = true; requestAnimationFrame(frame); } else if (!v) run = false; }).observe(cv);
    if (reduce) { for (var w = 0; w < 30; w++) frame(w * 16); } else requestAnimationFrame(frame);
  }
  leapHero($('#leap'));
  $$('.field:not([data-v])').forEach(function (c) { leapHero(c, { d: .6, l: .7, cx: .72 }); });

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
  /* 下拉面板靠近屏幕边缘时往里挪，不超出屏幕 */
  $$('.links .ni.has').forEach(function (ni) { var dd = $('.dd', ni); if (!dd) return; function fit() { dd.style.setProperty('--dx', '0px'); var r = dd.getBoundingClientRect(), dx = r.right > innerWidth - 16 ? innerWidth - 16 - r.right : r.left < 16 ? 16 - r.left : 0; dd.style.setProperty('--dx', dx + 'px'); } ni.addEventListener('mouseenter', fit); ni.addEventListener('focusin', fit); });
  $$('.drawer .dgx').forEach(function (b) { b.addEventListener('click', function () { var g = b.closest('.dg'), o = !g.classList.contains('open'); $$('.drawer .dg').forEach(function (x) { x.classList.remove('open'); $('.dgx', x).setAttribute('aria-expanded', 'false'); }); g.classList.toggle('open', o); b.setAttribute('aria-expanded', o); }); });
  var tt = $('.totop'); if (tt) tt.addEventListener('click', function () { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ── 进入视口渐显 ── */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(function (el) { io.observe(el); });

  /* ── 页内锚点跳转：图片懒加载会让平滑滚动停错位置，滚动后再校正一次 ── */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1); if (!id) return; var t = document.getElementById(id); if (!t) return;
    ev.preventDefault();
    function off() { var n = $('#nav'), s = $('.subnav'); return (n ? n.offsetHeight : 64) + (s ? s.offsetHeight : 0) + 12; }
    function y() { return t.getBoundingClientRect().top + pageYOffset - off(); }
    scrollTo({ top: y(), behavior: reduce ? 'auto' : 'smooth' });
    [650, 1300, 2000].forEach(function (ms) { setTimeout(function () { var d = t.getBoundingClientRect().top - off(); if (Math.abs(d) > 6) scrollTo({ top: y(), behavior: 'auto' }); }, ms); });
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  });

  /* ── 手机中文正文两端对齐：只处理本来左对齐的多行段落，不动居中文字 ── */
  if (/^zh/.test(document.documentElement.lang) && matchMedia('(max-width:760px)').matches) {
    $$('main p, main li > span, main li > p, main dd, main .adnb p').forEach(function (p) {
      var cs = getComputedStyle(p); if (cs.display === 'inline') return;
      if (!(cs.textAlign === 'start' || cs.textAlign === 'left') || p.querySelector('br, .w') || p.clientWidth < 250) return;
      var lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.6;
      if (p.getBoundingClientRect().height / lh >= 2.6) p.classList.add('jfy');  // 至少三行才两端对齐
    });
  }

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

  /* ── 申请表（apply.html） ── */
  var form = $('#applyForm');
  if (form) {
    var msg = $('.fmsg', form), cfg = window.ILEAP || {}, M = cfg.msg || {}, donePane = $('#applyDone');
    // 单选的选项再点一次可以取消（这些题都不是必填）
    $$('.chip input[type=radio]', form).forEach(function (r) {
      r.addEventListener('click', function () { if (r.dataset.on === '1') { r.checked = false; r.dataset.on = ''; } else { $$('input[name="' + r.name + '"]', form).forEach(function (o) { o.dataset.on = ''; }); r.dataset.on = '1'; } });
    });
    // 自绘下拉
    function ddClose(d) { var b = $('.dd1b', d), l = $('.dd1l', d); b.setAttribute('aria-expanded', 'false'); l.hidden = true; d.classList.remove('open'); }
    function othSync(scope, isOther) { var o = $('.oth', scope); if (!o) return; o.hidden = !isOther; if (isOther) o.focus(); else o.value = ''; }
    $$('.dd1', form).forEach(function (d) {
      var b = $('.dd1b', d), l = $('.dd1l', d), hid = $('input[type=hidden]', d), items = $$('li', l);
      var multi = d.hasAttribute('data-multi'), ph = $('em', b).textContent;
      function pickMulti(li) { li.setAttribute('aria-selected', li.getAttribute('aria-selected') === 'true' ? 'false' : 'true'); var on = items.filter(function (x) { return x.getAttribute('aria-selected') === 'true'; }); hid.value = on.map(function (x) { return x.dataset.v; }).join('、'); $('em', b).textContent = on.length ? on.map(function (x) { return x.textContent; }).join('、') : ph; b.classList.toggle('has', on.length > 0); var isO = /^(其他|Other)$/.test(li.dataset.v), oOn = on.some(function (x) { return /^(其他|Other)$/.test(x.dataset.v); }); if (isO && oOn) ddClose(d); othSync(d, oOn); if (!isO || !oOn) li.focus(); }
      function pickItem(li) { if (multi) { pickMulti(li); return; } hid.value = li.dataset.v; $('em', b).textContent = li.textContent; b.classList.add('has'); b.classList.remove('bad'); items.forEach(function (x) { x.setAttribute('aria-selected', x === li ? 'true' : 'false'); }); ddClose(d); b.focus(); othSync(d, /^(其他|Other)$/.test(li.dataset.v)); }
      b.addEventListener('click', function () { var open = l.hidden; $$('.dd1.open', form).forEach(ddClose); if (open) { l.hidden = false; d.classList.add('open'); b.setAttribute('aria-expanded', 'true'); (items.filter(function (x) { return x.getAttribute('aria-selected') === 'true'; })[0] || items[0]).focus(); } });
      items.forEach(function (li, k) {
        li.addEventListener('click', function () { pickItem(li); });
        li.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowDown') { e.preventDefault(); (items[k + 1] || li).focus(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); (items[k - 1] || li).focus(); }
          else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickItem(li); }
          else if (e.key === 'Escape' || e.key === 'Tab') { ddClose(d); if (e.key === 'Escape') b.focus(); }
        });
      });
    });
    document.addEventListener('click', function (e) { $$('.dd1.open', form).forEach(function (d) { if (!d.contains(e.target)) ddClose(d); }); });
    $$('.chips', form).forEach(function (fs) { if (!$('.oth', fs)) return; $$('input', fs).forEach(function (c) { if (/^(其他|Other)$/.test(c.value)) c.addEventListener('change', function () { othSync(fs, c.checked); }); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('input,select,textarea', form).filter(function (el) { el.classList.remove('bad'); return !el.checkValidity(); });
      $$('.dd1[data-req]', form).forEach(function (d) { var b = $('.dd1b', d); b.classList.remove('bad'); if (!$('input[type=hidden]', d).value) { b.classList.add('bad'); bad.push(b); } });
      bad.sort(function (x, y) { return x.compareDocumentPosition(y) & 2 ? 1 : -1; });
      bad.forEach(function (el) { el.classList.add('bad'); });
      if (bad.length) { msg.className = 'fmsg'; msg.textContent = bad[0].name === 'phone' ? M.phone : bad[0].name === 'email' ? M.email : bad[0].name === 'agree' ? M.agree : M.req; bad[0].focus(); bad[0].scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); return; }
      // 2026-12-21 并入学校技术团队上线时的两处改动：在学校域名（sustech.edu.cn）上，数据发往学校服务器，且不带隐藏的防机器人字段 website；其余域名照旧发往腾讯云
      var school = /(^|\.)sustech\.edu\.cn$/.test(location.hostname), ep = school && cfg.endpointSchool ? cfg.endpointSchool : cfg.endpoint;
      if (school) { var hp = form.querySelector('[name=website]'); if (hp) hp.value = ''; }
      var data = { lang: cfg.lang || 'zh' };
      new FormData(form).forEach(function (v, k) { if (school && k === 'website') return; v = String(v).trim(); if (!v) return; data[k] = data[k] ? data[k] + (M.join || '、') + v : v; });
      Object.keys(data).forEach(function (k) { if (!/__other$/.test(k)) return; var base = k.replace(/__other$/, ''); if (data[base]) data[base] = data[base].replace(/(^|、)(其他|Other)(?=、|$)/, '$1其他：' + data[k]); delete data[k]; });
      var btn = $('button[type=submit]', form); btn.disabled = true; msg.className = 'fmsg'; msg.textContent = M.sending || '';
      function done() { form.reset(); form.hidden = true; var hd = $('.aphd'); if (hd) hd.hidden = true; if (donePane) { donePane.hidden = false; donePane.focus(); } window.scrollTo(0, 0); btn.disabled = false; }
      if (ep) {
        fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw 0; done(); }); })
          .catch(function () { msg.className = 'fmsg'; msg.textContent = M.fail + cfg.email; btn.disabled = false; });
      } else {
        var F = M.f || {}, body = Object.keys(F).filter(function (k) { return data[k]; }).map(function (k) { return F[k] + M.sep + data[k]; }).join('\n') + '\n\nLanguage: ' + (cfg.lang || 'zh');
        location.href = 'mailto:' + (cfg.formEmail || cfg.email) + '?subject=' + encodeURIComponent(M.subj + data.name + ' · ' + data.company) + '&body=' + encodeURIComponent(body);
        msg.className = 'fmsg ok'; msg.textContent = M.mail_ok; btn.disabled = false;
      }
    });
    $$('input,select,textarea', form).forEach(function (el) { el.addEventListener('input', function () { el.classList.remove('bad'); }); });
  }
})();

/* ── 真实课题轮盘：点击/悬停联动 ── */
(function () {
  var box = document.querySelector('[data-wheel]'); if (!box) return;
  var segs = box.querySelectorAll('.seg'), items = box.querySelectorAll('.tpi'), cur = 0, timer = null, manual = false;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function set(k) { cur = +k; segs.forEach(function (s) { s.classList.toggle('on', +s.dataset.k === cur); }); items.forEach(function (b) { b.classList.toggle('on', +b.dataset.k === cur); }); }
  function stop() { manual = true; clearInterval(timer); }
  segs.forEach(function (s) { s.addEventListener('click', function () { stop(); set(s.dataset.k); }); s.addEventListener('mouseenter', function () { stop(); set(s.dataset.k); }); });
  items.forEach(function (b) { b.addEventListener('click', function () { stop(); set(b.dataset.k); }); b.addEventListener('mouseenter', function () { stop(); set(b.dataset.k); }); b.addEventListener('focus', function () { stop(); set(b.dataset.k); }); });
  set(0);
  /* 不自动轮播：只在悬停或点按时切换，页面更安静 */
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
          v._in = true;
          var p = v.play(); if (p && p.catch) p.catch(function () { blocked = true; });
        } else { v._in = false; if (v.src) v.pause(); }
      });
    }, { rootMargin: '120px' });
    vids.forEach(function (v) { v.muted = true; v.setAttribute('playsinline', ''); io.observe(v); });
    /* iPhone 低电量模式会拦下自动播放：第一次触摸或滚动时补播 */
    var blocked = false;
    var retry = function () {
      if (!blocked) return; blocked = false;
      vids.forEach(function (v) { if (v._in && v.src && v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } });
    };
    ['touchstart', 'scroll', 'click'].forEach(function (t) { window.addEventListener(t, retry, { passive: true }); });
  }
})();

/* ── 首页“立足南科大”：照片叠层轮转、随滚动点亮的隶属链、光标跟随的卡片 ── */
(function () {
  var sec = document.querySelector('.susx'); if (!sec) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var figs = [].slice.call(sec.querySelectorAll('.sxdeck figure')), caps = [].slice.call(sec.querySelectorAll('.sxcap li')), dots = [].slice.call(sec.querySelectorAll('.sxdots button'));
  var rows = [].slice.call(sec.querySelectorAll('.sxrows li'));
  var n = figs.length, cur = 0, timer = null, DUR = 3800;
  function show(k) {
    cur = (k + n) % n;
    figs.forEach(function (f, i) { var pos = (i - cur + n) % n; f.dataset.pos = pos === n - 1 && n > 3 ? 3 : Math.min(pos, 2); });
    caps.forEach(function (c, i) { c.classList.toggle('on', i === cur); });
    dots.forEach(function (d, i) { d.classList.remove('on'); if (i === cur) { void d.offsetWidth; d.classList.add('on'); } });
    rows.forEach(function (r) { var on = r.dataset.ph.split(',').indexOf(String(cur)) >= 0; r.classList.remove('on'); if (on) { void r.offsetWidth; r.classList.add('on'); } });
  }
  function start() { stop(); if (!reduce) timer = setInterval(function () { show(cur + 1); }, DUR); }
  function stop() { clearInterval(timer); timer = null; }
  sec.style.setProperty('--sxdur', DUR + 'ms');
  dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.dataset.i); start(); }); });
  var deck = sec.querySelector('.sxdeck'); if (deck) deck.addEventListener('click', function () { show(cur + 1); start(); });
  rows.forEach(function (r) {
    var first = +r.dataset.ph.split(',')[0];
    function go() { stop(); if (r.dataset.ph.split(',').indexOf(String(cur)) < 0) show(first); }
    r.addEventListener('mouseenter', go); r.addEventListener('focus', go); r.addEventListener('click', function () { show(first); start(); });
    r.addEventListener('mouseleave', start);
  });
  show(0);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }, { threshold: .2 }).observe(sec);
  else start();

  [].slice.call(document.querySelectorAll('.susx .sbr')).forEach(function (c) {
    c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });
})();

/* ── 首页三个 I：悬停/点按展开，光斑、圆环与倾斜跟随光标 ── */
(function () {
  var cards = [].slice.call(document.querySelectorAll('.ig3 .icard')); if (!cards.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function open(k) { cards.forEach(function (c, i) { var on = i === k; if (on && !c.classList.contains('act')) { c.classList.remove('act'); void c.offsetWidth; } c.classList.toggle('act', on); c.setAttribute('aria-expanded', on ? 'true' : 'false'); }); }
  open(0);
  cards.forEach(function (c, i) {
    c.addEventListener('mouseenter', function () { if (fine) open(i); });
    c.addEventListener('focus', function () { open(i); });
    c.addEventListener('click', function (e) { if (!c.classList.contains('act')) { e.preventDefault(); open(i); } });
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      c.style.setProperty('--px', (x - .5).toFixed(3)); c.style.setProperty('--py', (y - .5).toFixed(3));
      if (fine && !reduce) { c.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg'); }
    });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); c.style.setProperty('--px', 0); c.style.setProperty('--py', 0); });
  });
})();

/* ── 导航下拉面板：高光跟随鼠标 ── */
(function () {
  [].forEach.call(document.querySelectorAll('.links .dd.mg .ddi'), function (el) {
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--gx', (e.clientX - r.left) + 'px'); el.style.setProperty('--gy', (e.clientY - r.top) + 'px'); });
  });
})();

/* ── 通用切换：容器 [data-sw] 里，带 data-hit 的元素被悬停/聚焦/点按时，同一 data-i 的元素都加上 .on ── */
(function () {
  [].forEach.call(document.querySelectorAll('[data-sw]'), function (box) {
    var all = [].slice.call(box.querySelectorAll('[data-i]'));
    function on(i) { all.forEach(function (x) { x.classList.toggle('on', x.dataset.i === i); }); }
    all.forEach(function (x) {
      var h = x.hasAttribute('data-hit') ? x : x.querySelector('[data-hit]'); if (!h) return;
      ['mouseenter', 'focus', 'click'].forEach(function (ev) { h.addEventListener(ev, function () { on(x.dataset.i); }); });
    });
  });
})();

/* ── Lab 详情页：首屏影像随滚动放大到整屏 ──
   影像其实一直铺满整屏，只是被裁成右侧一扇窗；往下滚，窗向四周打开，文字退场，最后只剩现场。 */
(function () {
  var wrap = document.querySelector('.cine'); if (!wrap || wrap.classList.contains('glow') || wrap.classList.contains('imm')) return;
  var sec = wrap.querySelector('.lx2'), ph = sec.querySelector('.lxframe'), layer = sec.querySelector('.cinel'), vid = layer.querySelector('video');
  var fade = [].slice.call(sec.querySelectorAll('.lxht, .lx2n, .lx2v figcaption')), tick = false;
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  function draw() {
    tick = false;
    if (window.innerWidth <= 1000) { document.body.classList.remove('cining'); layer.style.clipPath = ''; fade.forEach(function (x) { x.style.opacity = ''; }); return; }
    var vh = window.innerHeight, s = sec.getBoundingClientRect(), r = ph.getBoundingClientRect();
    var p = cl(-wrap.getBoundingClientRect().top / (vh * .85)), e = p * p * (3 - 2 * p), k = 1 - e;
    layer.style.clipPath = 'inset(' + ((r.top - s.top) * k).toFixed(1) + 'px ' + ((s.right - r.right) * k).toFixed(1) + 'px ' + ((s.bottom - r.bottom) * k).toFixed(1) + 'px ' + ((r.left - s.left) * k).toFixed(1) + 'px round ' + (26 * k).toFixed(1) + 'px)';
    vid.style.transform = 'translateX(' + (20 * k).toFixed(2) + 'vw) scale(' + (1.12 - .12 * e).toFixed(4) + ')';
    document.body.classList.toggle('cining', p > .02 && wrap.getBoundingClientRect().bottom > vh * .5);
    var o = 1 - cl(p / .32); fade.forEach(function (x) { x.style.opacity = o; x.style.pointerEvents = o < .05 ? 'none' : ''; });
  }
  function req() { if (!tick) { tick = true; requestAnimationFrame(draw); } }
  window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req); window.addEventListener('load', req);
  draw(); setTimeout(draw, 900);
})();

/* ── Lab 详情页：自发光的影像融进夜色，随滚动向主体深处推进 ──
   影像是纯黑底的，用“滤色”叠在页面的夜色上，所以没有窗口也没有边框，光像是从页面里长出来的。
   往下滚：文字退场，主体移到正中并不断放大，像镜头推进去；最后它化进黑暗，下一个区块接上。 */
(function () {
  var wrap = document.querySelector('.cine.glow'); if (!wrap) return;
  var sec = wrap.querySelector('.lx2'), fig = sec.querySelector('.gxv'), vid = fig.querySelector('video');
  var fade = [].slice.call(sec.querySelectorAll('.lxht, .lx2n')), tick = false;
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  function draw() {
    tick = false;
    if (window.innerWidth <= 1000) { document.body.classList.remove('cining'); vid.style.transform = ''; vid.style.opacity = ''; fade.forEach(function (x) { x.style.opacity = ''; }); return; }
    var vh = window.innerHeight, vw = document.documentElement.clientWidth, top = -wrap.getBoundingClientRect().top;
    var p = cl(top / (vh * 1.0)), e = p * p * (3 - 2 * p), r = fig.getBoundingClientRect();
    var dx = (vw / 2 - (r.left + r.width / 2)) * e, dy = (vh / 2 - (r.top + r.height / 2)) * e;
    vid.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + (1 + 1.5 * e * e).toFixed(4) + ')';
    vid.style.opacity = 1 - cl((top / vh - 1.0) / .28);
    var o = 1 - cl(p / .3); fade.forEach(function (x) { x.style.opacity = o; x.style.pointerEvents = o < .05 ? 'none' : ''; });
    document.body.classList.toggle('cining', p > .02 && wrap.getBoundingClientRect().bottom > vh * .5);
  }
  function req() { if (!tick) { tick = true; requestAnimationFrame(draw); } }
  window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req); draw();
})();

/* ── Lab 详情页：整屏沉浸（影像铺满首屏，文字压在上面）；地址加 ?v=mask 时改为“字是窗口”：影像只从巨大的标题笔画里透出来，往下滚，字放大到把整屏让给影像 ── */
(function () {
  var wrap = document.querySelector('.cine.imm'); if (!wrap) return;
  if (/[?&]v=mask/.test(location.search)) wrap.classList.add('mask');
  var mask = wrap.classList.contains('mask'), sec = wrap.querySelector('.lx2'), vid = sec.querySelector('.imv video');
  var txt = sec.querySelector('.lxhg'), nav = sec.querySelector('.lx2n'), ks = [].slice.call(sec.querySelectorAll('.imk b')), imk = sec.querySelector('.imk'), tick = false;
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  function draw() {
    tick = false;
    if (window.innerWidth <= 1000) { document.body.classList.remove('cining'); vid.style.transform = ''; vid.style.opacity = ''; txt.style.opacity = ''; txt.style.transform = ''; nav.style.opacity = ''; return; }
    var vh = window.innerHeight, top = -wrap.getBoundingClientRect().top, p = cl(top / vh), e = p * p * (3 - 2 * p);
    vid.style.opacity = 1 - cl((top / vh - 1.02) / .26); nav.style.opacity = 1 - cl(p / .25);
    if (!mask) { vid.style.transform = 'scale(' + (1 + .8 * e).toFixed(4) + ')'; txt.style.opacity = 1 - cl(p / .4); txt.style.transform = 'translateY(' + (-70 * p).toFixed(1) + 'px) scale(' + (1 + .08 * p).toFixed(4) + ')'; }
    else { var s = 1 + Math.pow(p, 3) * 30; ks.forEach(function (b) { b.style.transform = 'scale(' + s.toFixed(3) + ')'; }); var o = 1 - cl((p - .5) / .42); [].forEach.call(imk.children, function (c) { c.style.opacity = o; }); }
    document.body.classList.toggle('cining', p > .02 && wrap.getBoundingClientRect().bottom > vh * .5);
  }
  function req() { if (!tick) { tick = true; requestAnimationFrame(draw); } }
  window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req); draw();
})();

/* 工作坊页：夹板上的三页纸。点左边的步骤、点纸、或点翻页箭头，都会翻到对应的一页。 */
(function () {
  var b = document.querySelector('.wcb'); if (!b) return;
  var ps = b.querySelectorAll('.wpg'), st = document.querySelectorAll('.wsts li'), no = b.querySelector('.wcbn b'), cur = 0;
  function go(i) {
    cur = (i + ps.length) % ps.length;
    ps.forEach(function (p, j) { p.classList.toggle('on', j === cur); p.classList.toggle('past', j < cur); p.style.setProperty('--k', Math.max(0, j - cur)); });
    st.forEach(function (s, j) { s.classList.toggle('on', j === cur); });
    if (no) no.textContent = cur + 1;
  }
  st.forEach(function (s, j) { s.addEventListener('click', function () { go(j); }); s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(j); } }); });
  b.querySelector('.wshp').addEventListener('click', function () { go(cur + 1); });
  b.querySelectorAll('.wcbn button').forEach(function (x) { x.addEventListener('click', function () { go(cur + (+x.dataset.d)); }); });
  go(0);
})();

/* ── 2027 年入学：研修体系滚动分屏，右侧滚到哪段，左侧照片与小导航切到哪段 ── */
(function () {
  var sec = document.querySelector('.pgs'); if (!sec || !('IntersectionObserver' in window)) return;
  var steps = [].slice.call(sec.querySelectorAll('.pgss')), shots = [].slice.call(sec.querySelectorAll('.pgsp figure')), navs = [].slice.call(sec.querySelectorAll('.pgsn li'));
  sec.classList.add('pgs-js');
  function set(k) { [steps, shots, navs].forEach(function (list) { list.forEach(function (el) { el.classList.toggle('on', +el.dataset.i === k); }); }); }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) set(+e.target.dataset.i); }); }, { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(function (s) { io.observe(s); });
})();

/* ── 2027 年入学：多种视角表格，悬停高亮同列；手机上按抉择切换 ── */
(function () {
  var sec = document.querySelector('.pvm'); if (!sec) return;
  var tb = sec.querySelector('table');
  if (tb) {
    tb.addEventListener('mouseover', function (e) { var c = e.target.closest('[data-c]'); tb.setAttribute('data-hc', c ? c.dataset.c : ''); });
    tb.addEventListener('mouseleave', function () { tb.setAttribute('data-hc', ''); });
  }
  sec.classList.add('pvm-js');
  sec.querySelectorAll('.pvmb button').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.i;
      sec.querySelectorAll('.pvmb button, .pvr').forEach(function (el) { el.classList.toggle('on', el.dataset.i === k); });
    });
  });
})();

/* ── 多种视角：电脑上自动轮流点亮一个抉择，鼠标移入即点亮该行并暂停 ── */
(function () {
  var sec = document.querySelector('.pvm'); if (!sec) return;
  var rows = [].slice.call(sec.querySelectorAll('.pvr')), tabs = [].slice.call(sec.querySelectorAll('.pvmb button'));
  var wide = window.matchMedia('(min-width:1101px)'), k = 0, timer = null, hover = false, seen = false;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function set(i) { k = i; rows.forEach(function (r, j) { r.classList.toggle('on', j === i); }); tabs.forEach(function (b, j) { b.classList.toggle('on', j === i); }); }
  var manual = false, bar = sec.querySelector('.pvmb');
  function tick() { if (!hover && seen && !manual) { set((k + 1) % rows.length); if (bar && !wide.matches) { var b = tabs[k]; bar.scrollTo({ left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); } } }
  tabs.forEach(function (b, j) { b.addEventListener('click', function () { manual = true; set(j); }); });
  if (!still) timer = setInterval(tick, 4200);
  rows.forEach(function (r, j) { r.addEventListener('mouseenter', function () { if (wide.matches) { hover = true; set(j); } }); });
  var w = sec.querySelector('.pvw'); if (w) w.addEventListener('mouseleave', function () { hover = false; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: .25 }).observe(sec);
})();

/* ── 研修体系：手绘路线随滚动画出，经过的站点亮起 ── */
(function () {
  var sec = document.querySelector('.pgr'); if (!sec) return;
  var w = sec.querySelector('.pgrw'), svg = sec.querySelector('.pgrl'); if (!w || !svg) return;
  var d = svg.querySelector('.d'), m = svg.querySelector('.m'), tip = svg.querySelector('.pgrtip');
  var dots = [].slice.call(w.querySelectorAll('.pgrd')), L = 0, pts = [];
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function build() {
    var r = w.getBoundingClientRect(); pts = dots.map(function (el) { var b = el.getBoundingClientRect(); return [b.left + b.width / 2 - r.left, b.top + b.height / 2 - r.top]; });
    svg.setAttribute('viewBox', '0 0 ' + r.width + ' ' + r.height);
    var s = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dy = b[1] - a[1], bow = Math.abs(b[0] - a[0]) < 30 ? (r.width < 700 ? (i % 2 ? 12 : 4) : (i % 2 ? 42 : -42)) : 0;
      s += ' C' + (a[0] + bow) + ' ' + (a[1] + dy * .55) + ' ' + (b[0] + bow) + ' ' + (b[1] - dy * .55) + ' ' + b[0] + ' ' + b[1];
    }
    d.setAttribute('d', s); m.setAttribute('d', s); L = d.getTotalLength(); draw();
  }
  function draw() {
    if (!L) return;
    var r = w.getBoundingClientRect(), p = still ? 1 : Math.max(0, Math.min(1, (innerHeight * .62 - r.top) / r.height));
    m.style.strokeDashoffset = 1 - p;
    var pt = d.getPointAtLength(p * L); tip.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')');
    sec.classList.toggle('drawing', p > 0 && p < 1);
    dots.forEach(function (el, i) { el.classList.toggle('on', pts[i] && pts[i][1] <= pt.y + 4); });
  }
  sec.classList.add('pgr-js');
  build(); addEventListener('scroll', function () { requestAnimationFrame(draw); }, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(build).observe(w); else addEventListener('resize', build);
})();

// 入学页 · i + i + i = LEAP：点一个 I，下方就地换成它的解释
document.querySelectorAll('.xq').forEach(xq => {
  const box = xq.parentElement.querySelector('.xqd');
  xq.querySelectorAll('.xqc').forEach(b => b.addEventListener('click', () => {
    xq.querySelectorAll('.xqc').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    box && box.querySelectorAll('p').forEach(p => p.classList.toggle('on', p.dataset.i === b.dataset.i));
  }));
});

/* ── 多种视角 v3：横向滑动，标签、箭头、拖拽、键盘同步 ── */
(function () {
  var sec = document.querySelector('.pvs'); if (!sec) return;
  var tr = sec.querySelector('.pvst'), sl = [].slice.call(sec.querySelectorAll('.pvsl')), tabs = [].slice.call(sec.querySelectorAll('.pvsb button'));
  var bar = sec.querySelector('.pvsb'), prev = sec.querySelector('.pvsp'), next = sec.querySelector('.pvsx'), k = 0;
  function go(i) { i = Math.max(0, Math.min(sl.length - 1, i)); tr.scrollTo({ left: sl[i].offsetLeft - sl[0].offsetLeft, behavior: 'smooth' }); }
  function mark(i) {
    if (i === k && sl[i].classList.contains('on')) return; k = i;
    sl.forEach(function (s, j) { s.classList.toggle('on', j === i); });
    tabs.forEach(function (b, j) { b.classList.toggle('on', j === i); });
    var b = tabs[i]; if (b && bar) bar.scrollTo({ left: b.offsetLeft - bar.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
    if (prev) prev.disabled = i === 0; if (next) next.disabled = i === sl.length - 1;
  }
  var raf = 0;
  tr.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () {
    var x = tr.scrollLeft, best = 0, d = 1e9; sl.forEach(function (s, j) { var dd = Math.abs(s.offsetLeft - sl[0].offsetLeft - x); if (dd < d) { d = dd; best = j; } });
    if (tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 4) best = sl.length - 1; mark(best); }); }, { passive: true });
  tabs.forEach(function (b, j) { b.addEventListener('click', function () { go(j); }); });
  if (prev) prev.addEventListener('click', function () { go(k - 1); });
  if (next) next.addEventListener('click', function () { go(k + 1); });
  sl.forEach(function (s, j) { s.addEventListener('click', function () { if (j !== k && !moved) go(j); }); });
  tr.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(k + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(k - 1); } });
  // 电脑上按住拖动
  var down = false, sx = 0, sl0 = 0, moved = false;
  tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl0 = tr.scrollLeft; });
  window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; tr.classList.add('drag'); } tr.scrollLeft = sl0 - dx; });
  window.addEventListener('pointerup', function () { if (!down) return; down = false; if (moved) { tr.classList.remove('drag'); var dx = tr.scrollLeft - sl0; go(k + (dx > 60 ? 1 : dx < -60 ? -1 : 0)); setTimeout(function () { moved = false; }, 50); } });
  mark(0); if (prev) prev.disabled = true;
})();

/* ── 子页头图动效：同一“弧形”语言下的六种变体（2026-12-02） ──
   bridge 关于 · layers 研修体系 · matrix 前沿Lab · network 导师 · ripple 社群 · launch 招生 */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rgba(c, a) { a = Math.min(1, a * 1.9); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')'; }
  var SKY = [0, 160, 215], LT = [127, 203, 235], PALE = [205, 238, 252], MID = [0, 114, 177], BR = [40, 110, 190];
  function run(cv) {
    var kind = cv.dataset.v; if (!kind || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W, H, mx = 0, my = 0, on = false, down = false, live = true, st = {};
    /* 两根弹簧（快/慢），按点离弧心的远近在两者之间取值：近处跟得快，远处跟得慢，松开后回弹余振 */
    var sp = [{ x: 0, y: 0, a: 0, s: 190, vx: 0, vy: 0, va: 0, vs: 0, k: .13, d: .8 }, { x: 0, y: 0, a: 0, s: 190, vx: 0, vy: 0, va: 0, vs: 0, k: .055, d: .86 }];
    function step() { var ta = on ? (down ? 2.3 : 1) : 0, ts = down ? 280 : 190; sp.forEach(function (G) { G.vx = (G.vx + (mx - G.x) * G.k) * G.d; G.x += G.vx; G.vy = (G.vy + (my - G.y) * G.k) * G.d; G.y += G.vy; G.va = (G.va + (ta - G.a) * G.k * .7) * (G.d + .06); G.a += G.va; G.vs = (G.vs + (ts - G.s) * .08) * .8; G.s += G.vs; }); }
    function A(cx, cy, rx, ry, t) { var a = Math.PI * (1.06 + t * 0.88); return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }
    function lift(p) {
      var ex = (p[0] - st.cx) / (st.rx || 1), ey = (p[1] - st.cy) / (st.ry || 1), z = Math.min(1, Math.max(0, (Math.sqrt(ex * ex + ey * ey) - .7) / .6)), A0 = sp[0], B0 = sp[1];
      var gx = A0.x + (B0.x - A0.x) * z, gy = A0.y + (B0.y - A0.y) * z, ga = A0.a + (B0.a - A0.a) * z, gs = A0.s + (B0.s - A0.s) * z;
      var dx = gx - p[0], dy = gy - p[1], d2 = dx * dx + dy * dy, dist = Math.sqrt(d2) || 1, amt = 52 * ga; if (amt > dist * .8) amt = dist * .8;
      var w = Math.exp(-d2 / (2 * gs * gs)) * amt / dist; return [p[0] + dx * w, p[1] + dy * w];
    }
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
      if (kind === 'converge') {
        var F = st.F = mob ? [W * .7, H * .3] : [W * .73, H * .47]; st.L = []; var nl = mob ? 4 : 7;
        for (i = 0; i < nl; i++) { var u = i / (nl - 1);
          st.L.push({ g: 0, S: [W * (.02 + .36 * u), -30], C: [W * (.2 + .34 * u), F[1] - H * (.3 - .12 * u)] });
          st.L.push({ g: 1, S: [-30, H * (.04 + .3 * u)], C: [F[0] - W * .3, H * (.06 + .34 * u)] });
          st.L.push({ g: 2, S: [W * (.6 + .38 * u), H + 30], C: [F[0] + W * (.02 + .16 * u), F[1] + H * .3] }); }
        st.O = { S: F, C: [F[0] + W * .13, F[1] - H * .02], E: [W + 40, H * .1] };
        st.p = []; for (i = 0; i < st.L.length * (mob ? 3 : 4); i++) st.p.push({ l: i % st.L.length, t: Math.random(), v: .0016 + Math.random() * .0022, s: .8 + Math.random() * 1.3 });
        st.o = []; for (i = 0; i < (mob ? 5 : 9); i++) st.o.push({ t: Math.random(), v: .003 + Math.random() * .003, s: 1.2 + Math.random() * 1.4 });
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
      step(); ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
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
      } else if (kind === 'converge') {
        var GC = [MID, SKY, LT], F2 = st.F;
        var bz = function (S, C, E, t) { var m = 1 - t; return lift([m * m * S[0] + 2 * m * t * C[0] + t * t * E[0], m * m * S[1] + 2 * m * t * C[1] + t * t * E[1]]); };
        var path = function (S, C, E, col, lw) { ctx.beginPath(); for (var s = 0; s <= 48; s++) { var p = bz(S, C, E, s / 48); if (s) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); } ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); };
        st.L.forEach(function (L) { path(L.S, L.C, F2, rgba(GC[L.g], .1), 1); });
        path(st.O.S, st.O.C, st.O.E, rgba(LT, .2), 1.6); path(st.O.S, st.O.C, st.O.E, rgba(SKY, .05), 7);
        st.p.forEach(function (P) {
          if (!reduce) { P.t += P.v * (.55 + P.t * 1.3); if (P.t > 1) P.t = 0; }
          var L = st.L[P.l];
          for (var k = 0; k < 9; k++) { var tt = P.t - k * .007; if (tt < 0) break; var q = bz(L.S, L.C, F2, tt); dot(q[0], q[1], P.s * (1 - k / 10), rgba(k ? GC[L.g] : PALE, (.12 + .5 * tt) * (1 - k / 9))); }
        });
        st.o.forEach(function (P) {
          if (!reduce) { P.t += P.v; if (P.t > 1) P.t = 0; }
          for (var k = 0; k < 14; k++) { var tt = P.t - k * .006; if (tt < 0) break; var q = bz(st.O.S, st.O.C, st.O.E, tt); dot(q[0], q[1], P.s * (1 - k / 15), rgba(k < 2 ? PALE : SKY, .5 * (1 - k / 14) * (1 - tt * .5))); }
        });
        var fq = lift(F2), pu = .5 + .5 * Math.sin(T * .002), gg = ctx.createRadialGradient(fq[0], fq[1], 0, fq[0], fq[1], 90);
        gg.addColorStop(0, rgba(SKY, .16 + .05 * pu)); gg.addColorStop(1, rgba(SKY, 0)); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(fq[0], fq[1], 90, 0, 6.283); ctx.fill();
        for (var rr = 0; rr < 2; rr++) { var ph2 = reduce ? .4 : ((T * .00028) + rr / 2) % 1; ctx.beginPath(); ctx.arc(fq[0], fq[1], 10 + ph2 * 46, 0, 6.283); ctx.strokeStyle = rgba(LT, .22 * (1 - ph2)); ctx.lineWidth = 1; ctx.stroke(); }
        dot(fq[0], fq[1], 4.2 + pu * 1.2, rgba(PALE, .9));
      } else if (kind === 'launch') {
        st.p.forEach(function (P) {
          if (!reduce) { P.t += P.v * (0.26 + P.t * 0.62); if (P.t > 1) { P.t = 0; P.k = Math.random(); } }
          var f = .7 + P.k * .55, tail = 16, h = Math.sin(P.t * Math.PI);
          for (var k = 0; k < tail; k++) { var tt = P.t - k * .004; if (tt < 0) break; var q = lift(A(cx, cy, rx * f, ry * f, tt)); dot(q[0], q[1], P.s * (1 - k / tail), rgba(k < 2 ? PALE : SKY, (.15 + .85 * h) * (1 - k / tail))); }
        });
        arcPath(rx * .98, ry * .98, rgba(SKY, .1), 1);
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    size(); addEventListener('resize', size);
    var host = cv.parentElement;
    function mv(e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; on = true; }
    host.addEventListener('pointermove', mv);
    host.addEventListener('pointerdown', function (e) { mv(e); down = true; });
    addEventListener('pointerup', function (e) { down = false; if (e.pointerType === 'touch') on = false; });
    addEventListener('pointercancel', function () { down = false; on = false; });
    host.addEventListener('pointerleave', function () { on = false; down = false; });
    sp.forEach(function (G) { G.x = W * .6; G.y = H * .5; }); mx = W * .6; my = H * .5;
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !live) { live = true; requestAnimationFrame(frame); } else if (!v) live = false; }).observe(cv);
    requestAnimationFrame(frame);
  }
  Array.prototype.forEach.call(document.querySelectorAll('canvas[data-v]'), run);
})();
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
