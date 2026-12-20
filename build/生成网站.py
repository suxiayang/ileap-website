# -*- coding: utf-8 -*-
"""iLEAP 品牌官网生成器：python3 build/生成网站.py → site/（纯静态，可直接部署）"""
import math, re, shutil, json, datetime
from pathlib import Path
import importlib.util

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "site"
def load(fn):
    sp = importlib.util.spec_from_file_location(fn, HERE / fn); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
CZ, CE = load("内容.py"), load("内容_en.py")
CE.SITE.update({k: CZ.SITE[k] for k in ("domain", "form_endpoint", "form_email")})
L, C, S = "zh", CZ, CZ.SITE
def t(zh, en): return en if L == "en" else zh
VER = datetime.datetime.now().strftime("%Y%m%d%H%M")

def rv(d=0, extra=""): return f' class="rv{(" " + extra) if extra else ""}" style="--d:{d}ms"'
def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")

# ── 品牌辅助图形：VIS 六种弧 ──
def glyph(kind, col="#00A0D7", cls="gly"):
    g = []; cx, cy, R = 100, 150, 112
    P = lambda r, a: (cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)))
    if kind == "lines":
        for k in range(5):
            r = R - k * 7; x0, y0 = P(r, 205); x1, y1 = P(r, 335)
            g.append(f'<path d="M{x0:.1f},{y0:.1f} A{r},{r} 0 0 1 {x1:.1f},{y1:.1f}" fill="none" stroke="{col}" stroke-width="2"/>')
    elif kind == "dots":
        for row in range(6):
            for a in range(205, 336, 5):
                x, y = P(R - row * 7, a); g.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{0.6 + 2.4 * (a - 205) / 130 * (1 - row / 7):.2f}" fill="{col}"/>')
    elif kind == "net":
        pts = []
        for i, a in enumerate(range(205, 336, 10)):
            for r in (R - 4, R - 30): pts.append(P(r + (7 if i % 2 else -5), a + (3 if r < R - 10 else 0)))
        for i, (x, y) in enumerate(pts):
            for j in range(i + 1, min(i + 4, len(pts))): g.append(f'<path d="M{x:.1f},{y:.1f} L{pts[j][0]:.1f},{pts[j][1]:.1f}" stroke="{col}" stroke-width="1" opacity=".7"/>')
        g += [f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3" fill="{col}"/>' for x, y in pts]
    elif kind == "wave":
        for k in range(4):
            pts = [P(R - 6 - k * 9 + 7 * math.sin(math.radians((a - 205) * (5.5 - k * .6) + k * 50)) * (a - 205) / 130, a) for a in range(205, 336, 2)]
            g.append('<path d="M' + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + f'" fill="none" stroke="{col}" stroke-width="{2.2 - k * .4:.1f}" stroke-linecap="round" opacity="{1 - k * .18:.2f}"/>')
    elif kind == "ticks":
        for a in range(205, 336, 5):
            w = 1 + 4 * math.sin(math.radians((a - 205) / 130 * 180)); x0, y0 = P(R - 26, a); x1, y1 = P(R, a)
            g.append(f'<path d="M{x0:.1f},{y0:.1f} L{x1:.1f},{y1:.1f}" stroke="{col}" stroke-width="{w:.1f}" stroke-linecap="round"/>')
    return f'<svg class="{cls}" viewBox="0 0 200 110" aria-hidden="true">{"".join(g)}</svg>'

ICONS = {"chev": "M6 9l6 6 6-6", "grow": "M8 36l10-10 7 7 15-15M31 18h9v9", "core": "M24 6l15 8.5v17L24 40 9 31.5v-17zM9 14.5l15 8.5 15-8.5M24 23v17",
         "arrow": "M5 12h14M13 6l6 6-6 6", "dl": "M12 4v11M7 10l5 5 5-5M5 20h14", "plus": "M12 5v14M5 12h14", "check": "M5 12.5l4.5 4.5L19 7", "mail": "M3 6h18v12H3zM3 7l9 6 9-6",
         "pin": "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", "search": "M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM16 16l5 5",
         "close": "M6 6l12 12M18 6L6 18", "up": "M12 19V5M6 11l6-6 6 6"}
def ico(k, vb=24, cls="i"): return f'<svg class="{cls}" viewBox="0 0 {vb} {vb}" aria-hidden="true"><path d="{ICONS[k]}"/></svg>'

# ── 公共框架 ──
def nav_menus():
    # 顶部导航的下拉菜单：{页面: [(分组标题, [(链接, 文字), ...]), ...]}
    return {
      "about.html": [("", [("about.html#mission", t("使命", "Mission")), ("about.html#name", t("理念", "Philosophy")), ("about.html#position", t("定位", "Positioning")), ("about.html#history", t("发展历程", "Our origins"))])],
      # 研修体系按三层学习方式分三栏：系统课程、前沿 Lab 研学、实战共创（课题共创与实战工作坊）。真实课题是贯穿三层的主线，不只属于第三层。三个 I 是贯穿三层的能力，不与某一层对应
      "program.html": [("", [("program.html#system", t("体系总览", "Overview"))]),
                       (t("第一层 · 构建框架", "Layer 1 · Framework"), [("program.html#core", t("系统课程", "Course modules"))]),
                       (t("第二层 · 深入前沿", "Layer 2 · Frontier"), [("program.html#lab", t("前沿 Lab 研学", "Frontier Lab"))]),
                       (t("第三层 · 共创破题", "Layer 3 · Practice"), [("program.html#project", t("课题共创", "Group project")), ("program.html#workshops", t("实战工作坊", "Workshops"))] + [(f"workshop-{k}.html", C.WORKSHOPS[i][1].removesuffix("工作坊").removesuffix(" Workshop").strip()) for i, k in enumerate(C.WORKSHOP_KEYS)])],  # 已在“实战工作坊”标题下，名字不再重复“工作坊”
      "lab.html": [("", [("lab.html", t("研学方式与方向", "Method and directions"))] + [(f"lab-{k}.html", n) for k, n, e, d in C.LABS])],
      "community.html": [("", [("community.html", t("企业家社群", "The community")), ("community.html#moments", t("往期影像", "Past moments")), ("community.html#partners", t("创新合作伙伴", "Innovation partners"))])],
    }

DOODLE = {  # 下拉导航里的手绘小图：.db 底色团、[pathLength] 线条会被一笔笔画出
  "ai": ('0 0 48 48', '<circle class="db" cx="28" cy="27" r="11"/><path pathLength="1" d="M14 13.5c6-.6 14-.4 20 .2.7 6 .6 14-.1 20.6-6.4.5-13.6.6-20 0-.6-6.6-.5-14.2.1-20.8z"/><path pathLength="1" d="M19 13V8.5M25 13.3V8.5M31 13V8.5M19 35v4.5M25 34.8v4.7M31 35v4.5M13 19H8.5M13.4 25H8.5M13 31H8.5M35 19h4.5M34.8 25h4.7M35 31h4.5"/><path class="ac" pathLength="1" d="M24 18.5c.6 3.2 2 4.6 5.2 5.3-3.2.7-4.6 2.1-5.2 5.4-.6-3.3-2-4.7-5.2-5.4 3.2-.7 4.6-2.1 5.2-5.3z"/>'),
  "scene": ('0 0 48 48', '<circle class="db" cx="31" cy="21" r="10"/><path pathLength="1" d="M8 16V9.2h7M33 9h7.2v7M40 32.5v6.8h-7M15 39.4H8.2v-7"/><path pathLength="1" d="M21 21.4a3 3 0 1 0 6 0 3 3 0 1 0-6 0z"/><path pathLength="1" d="M17.5 33c1.1-4.4 3.6-6.4 6.5-6.4s5.4 2 6.5 6.4"/><path class="ac" pathLength="1" d="M33.5 15.5l1.6-2.2M36.5 17.7l2.4-.8"/>'),
  "product": ('0 0 48 48', '<circle class="db" cx="28" cy="27" r="11"/><path pathLength="1" d="M24 10.5l11.5 6.2v13.8L24 37 12.5 30.5V16.7z"/><path pathLength="1" d="M12.8 17L24 23.2 35.2 17M24 23.2V36.6"/><path class="ac" pathLength="1" d="M39 6.5v5.5M36.3 9.2h5.5M8.5 33v4.5M6.3 35.2h4.4"/>'),
  "marketing": ('0 0 48 48', '<circle class="db" cx="35" cy="21" r="10"/><path pathLength="1" d="M8 21.5v6.4c0 1 .7 1.7 1.7 1.7h3.1l11.4 6.2V13.6l-11.4 6.2H9.7c-1 0-1.7.7-1.7 1.7z"/><path pathLength="1" d="M13 29.8l1.9 7.2h3.8l-1.5-5.6"/><path class="ac" pathLength="1" d="M29 30l5-6.2 3.3 3.1 5.7-8"/><path class="ac" pathLength="1" d="M39.4 18.6h3.8v3.9"/>'),
  "strategy": ('0 0 48 48', '<circle class="db" cx="36" cy="14" r="9"/><path class="dsh" d="M10.5 37.5c4.2-.6 6-4.4 9.4-6.3 3.6-2 7.3-1.2 10.2-4.3 2.4-2.6 2.6-6.5 4.6-8.6"/><path pathLength="1" d="M6.5 33.5l4.2 4.2M10.7 33.5l-4.2 4.2"/><path pathLength="1" d="M35 21.5V7.6"/><path class="ac" pathLength="1" d="M35 8.2c3-1.5 5.6 1.2 8.6-.2v6.6c-3 1.4-5.6-1.3-8.6.2"/>'),
  "transfer": ('0 0 48 48', '<circle class="db" cx="16" cy="29" r="10"/><path pathLength="1" d="M12 9h8M14 9.6v8L8.6 30.8c-1 2.4.6 4.6 3 4.6h8.8c2.4 0 4-2.2 3-4.6L18 17.6V9.6"/><path class="ac" pathLength="1" d="M10.6 27c3 1.1 7.4-1 10.9.3"/><path pathLength="1" d="M26 24.4c2.4-1.1 4.8-1.1 7.2 0M30.6 21.6l2.8 2.8-2.8 2.9"/><path pathLength="1" d="M40 18.6l5 2.8v5.8l-5 2.8-5-2.8v-5.8z"/>'),
  "global": ('0 0 48 48', '<circle class="db" cx="20" cy="27" r="11"/><path pathLength="1" d="M8 26.2a13 13 0 1 0 26 0 13 13 0 1 0-26 0"/><path pathLength="1" d="M21 13.3c-4.6 4-4.6 21.8 0 25.8M21 13.3c4.6 4 4.6 21.8 0 25.8M8.6 26.2h24.8M10.6 19.8h20.8M10.6 32.6h20.8"/><path class="ac" pathLength="1" d="M30.5 12.2l13.8-5-5 13.8-3.4-5.4z M35.9 15.6L44.3 7.2"/>'),
  "core": ('0 0 120 70', '<circle class="db" cx="92" cy="20" r="15"/><path pathLength="1" d="M22 42l38-17 4 9-38 17z"/><path pathLength="1" d="M17.5 45.2l5-2.2 2.2 5-5 2.2z"/><path pathLength="1" d="M62.4 24l6.4-2.8 4.6 10.2-6.4 2.8z"/><path pathLength="1" d="M43 44l-8 22M43 44l2 22M43 44l10 20"/><path class="ac" pathLength="1" d="M92 7v8M88 11h8M106 30v5M103.5 32.5h5"/><path class="dsh" d="M80 42l9-6.5 10 3.5 8-7"/><circle class="fl" cx="80" cy="42" r="1.8"/><circle class="fl" cx="89" cy="35.5" r="1.8"/><circle class="fl" cx="99" cy="39" r="1.8"/><circle class="fl" cx="107" cy="32" r="1.8"/>'),
  "lab": ('0 0 120 70', '<circle class="db" cx="34" cy="30" r="17"/><ellipse pathLength="1" cx="34" cy="31" rx="20" ry="7.5"/><ellipse pathLength="1" cx="34" cy="31" rx="20" ry="7.5" transform="rotate(60 34 31)"/><ellipse pathLength="1" cx="34" cy="31" rx="20" ry="7.5" transform="rotate(-60 34 31)"/><circle class="fl" cx="34" cy="31" r="2.6"/><path class="ac" pathLength="1" d="M58 34c3-1.4 6-1.4 9 0M64 31l3 3-3 3"/><path pathLength="1" d="M72 60V44l8 4.6V44l8 4.6V44l8 4.6V60z"/><path pathLength="1" d="M100 60V30h5v30"/><path class="ac" pathLength="1" d="M102.5 26c-2-2 1.2-3.6-.6-6.2"/><path pathLength="1" d="M8 61c34-1.4 72-1.4 106 0"/>'),
  "host": ('0 0 48 48', '<circle class="db" cx="30" cy="19" r="10"/><path pathLength="1" d="M9 17.5L24 9l15 8.5z"/><path pathLength="1" d="M13 18.5v12M20 18.5v12M28 18.5v12M35 18.5v12M8.5 31c10.5-.5 20.5-.5 31 0"/><path class="ac" pathLength="1" d="M24 31.5v4.5c-2 2-5 3-8 3M24 36c2 2.2 5.4 3 8.6 3M24 36v6"/>'),
  "mission": ('0 0 48 48', '<circle class="db" cx="27" cy="21" r="11"/><path pathLength="1" d="M10 24.5a14 14 0 1 0 28 0 14 14 0 1 0-28 0"/><path pathLength="1" d="M24 8.5v3M24 37.5v3M8 24.5h3M37 24.5h3"/><path class="ac" pathLength="1" d="M30.5 18l-4.4 8.6-8.6 4.4 4.4-8.6z"/><circle class="fl" cx="24" cy="24.5" r="1.5"/>'),
  "values": ('0 0 48 48', '<circle class="db" cx="17" cy="30" r="10"/><path pathLength="1" d="M24 9v31M16 40.2c5.4-.6 10.6-.6 16 0M10.5 14.5c9-1.8 18-1.8 27 0"/><path class="ac" pathLength="1" d="M10.5 14.5L6 26c1.6 2.6 7.4 2.6 9 0zM37.5 14.5L33 26c1.6 2.6 7.4 2.6 9 0z"/><circle class="fl" cx="24" cy="9" r="1.6"/>'),
  "name": ('0 0 48 48', '<circle class="db" cx="24" cy="15" r="10"/><path pathLength="1" d="M13 39V27M24 39V27M35 39V27"/><path class="ac" pathLength="1" d="M8.5 25c4.5-13 26-16.5 33-4"/><path class="ac" pathLength="1" d="M37.4 19.6l4.2 1.6.6-4.4"/>'),
  "position": ('0 0 48 48', '<circle class="db" cx="24" cy="25" r="6"/><path pathLength="1" d="M10 20a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0-19 0"/><path pathLength="1" d="M19 20a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0-19 0"/><path class="ac" pathLength="1" d="M14.5 30a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0-19 0"/>'),
  "history": ('0 0 48 48', '<circle class="db" cx="34" cy="15" r="9"/><path class="dsh" d="M7.5 40c6-1 9.5-5.6 15-6.2 6.6-.8 7.6-7.2 11-11.6 2-2.6 4.6-3.6 6.6-4"/><circle class="fl" cx="7.5" cy="40" r="2"/><circle class="fl" cx="22.5" cy="33.8" r="2"/><path pathLength="1" d="M40 18.6V6.5"/><path class="ac" pathLength="1" d="M40 7c2.6-1.3 4.8 1 7.4-.2v5.6c-2.6 1.2-4.8-1.2-7.4 0"/>'),
  # ── 正文里的手绘小图（2026-12-06）：系统课程 M1–M5、“你将带走”四项、申请流程五步 ──
  "m1": ('0 0 48 48', '<circle class="db" cx="33" cy="15" r="9"/><path pathLength="1" d="M5 39l12-21 7 11 5-8 14 18z"/><path pathLength="1" d="M14.5 22.5l2.6 2.6 2.4-2.9"/><path class="ac" pathLength="1" d="M33 9.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 1 0 0-11"/><path class="ac" pathLength="1" d="M33 4v2.2M42 15h2.2M39.6 8.4l1.5-1.5"/>'),
  "m2": ('0 0 48 48', '<circle class="db" cx="24" cy="24" r="10"/><path pathLength="1" d="M8 20a12 12 0 1 0 24 0 12 12 0 1 0-24 0"/><path pathLength="1" d="M28.8 28.8L41 41"/><path class="ac" pathLength="1" d="M13 24l4-4.5 3.2 3 5.3-7"/><path class="ac" pathLength="1" d="M22.5 15.3l3.2-.2.2 3.2"/>'),
  "m3": ('0 0 48 48', '<circle class="db" cx="28" cy="22" r="10"/><path pathLength="1" d="M24 8.5a11 11 0 0 0-6.2 20.1c.9.7 1.2 1.6 1.2 2.9v1.5h10v-1.5c0-1.3.3-2.2 1.2-2.9A11 11 0 0 0 24 8.5z"/><path pathLength="1" d="M19.5 37h9M21.5 41h5"/><path class="ac" pathLength="1" d="M21 22l3 3 3-3M24 25v8"/><path class="ac" pathLength="1" d="M24 2v3M7 19.5H4M44 19.5h-3M11.2 7.7l2.1 2.1M36.8 7.7l-2.1 2.1"/>'),
  "m4": ('0 0 48 48', '<circle class="db" cx="34" cy="14" r="9"/><path pathLength="1" d="M24 43V30"/><path pathLength="1" d="M24 30c0-8-9-8-11-19"/><path pathLength="1" d="M9.6 14.6L13 11l3.8 3"/><path class="ac" pathLength="1" d="M24 30c0-8 9-8 11-19"/><path class="ac" pathLength="1" d="M31.2 14l3.8-3 3.4 3.6"/><circle class="fl" cx="24" cy="30" r="2"/>'),
  "m5": ('0 0 48 48', '<circle class="db" cx="35" cy="14" r="9"/><path pathLength="1" d="M5 41h9v-8h9v-8h9v-8h10"/><path pathLength="1" d="M38 17V6"/><path class="ac" pathLength="1" d="M38 6l-8 2.6 8 2.8"/><path class="dsh" d="M7 34l7-6 9-9 8-7"/>'),
  "g1": ('0 0 48 48', '<circle class="db" cx="30" cy="18" r="11"/><path pathLength="1" d="M7 9h34v24H23l-9 8v-8H7z"/><path class="ac" pathLength="1" d="M19.5 18a4.5 4.5 0 1 1 6.9 3.8c-1.6 1-2.4 1.8-2.4 3.4"/><circle class="fl" cx="24" cy="28.6" r="1.4"/>'),
  "g2": ('0 0 48 48', '<circle class="db" cx="32" cy="16" r="10"/><path pathLength="1" d="M8 8h32v32H8z"/><path pathLength="1" d="M24 8v32M8 24h32"/><path class="ac" pathLength="1" d="M27.5 16l3.2 3.2 5.8-6.4"/><circle class="fl" cx="16" cy="32" r="1.6"/><circle class="fl" cx="32" cy="32" r="1.6"/><circle class="fl" cx="16" cy="16" r="1.6"/>'),
  "g3": ('0 0 48 48', '<circle class="db" cx="24" cy="26" r="10"/><path pathLength="1" d="M4 26c5.4-9 12-13.500 20-13.500S38.600 17 44 26c-5.400 9-12 13.500-20 13.500S9.400 35 4 26z"/><path pathLength="1" d="M17.500 26a6.500 6.500 0 1 0 13 0 6.500 6.500 0 1 0-13 0"/><circle class="fl" cx="24" cy="26" r="2.200"/><path class="ac" pathLength="1" d="M39 3v7M35.500 6.500h7M9 6v4M7 8h4"/>'),
  "g4": ('0 0 48 48', '<circle class="db" cx="24" cy="26" r="11"/><path pathLength="1" d="M19 11a5 5 0 1 0 10 0 5 5 0 1 0-10 0"/><path pathLength="1" d="M5 36a5 5 0 1 0 10 0 5 5 0 1 0-10 0"/><path pathLength="1" d="M33 36a5 5 0 1 0 10 0 5 5 0 1 0-10 0"/><path class="dsh" d="M21.500 15.500l-9 16M26.500 15.500l9 16M15.500 36h17"/><path class="ac" pathLength="1" d="M24 22.500l1.400 2.900 3.200.4-2.300 2.200.6 3.200-2.900-1.600-2.900 1.600.6-3.200-2.300-2.200 3.200-.4z"/>'),
  "g5": ('0 0 48 48', '<circle class="db" cx="25" cy="25" r="11"/><path pathLength="1" d="M10 24a14 14 0 1 0 28 0 14 14 0 1 0-28 0"/><path pathLength="1" d="M10 24h28M24 10c-4.500 4-6.500 8.700-6.500 14s2 10 6.500 14M24 10c4.500 4 6.500 8.700 6.500 14s-2 10-6.500 14"/><path class="dsh" d="M38 24l6-9M10 24l-6 10M24 38l9 6"/><circle class="fl" cx="44" cy="14" r="2.400"/><circle class="fl" cx="4" cy="35" r="2.400"/><circle class="fl" cx="34" cy="45" r="2.200"/><path class="ac" pathLength="1" d="M7 6v6M4 9h6"/>'),
  "p1": ('0 0 48 48', '<circle class="db" cx="31" cy="15" r="10"/><path pathLength="1" d="M7 41h13v-9H7zM20 41h13v-9H20zM13.5 32h13v-9h-13z"/><path class="ac" pathLength="1" d="M13 23l7-9.5 7 9.5"/><path pathLength="1" d="M3 44h42"/><g class="spk"><path class="ac" pathLength="1" d="M40 5l1.2 3.3 3.3 1.2-3.3 1.2L40 14l-1.2-3.3-3.3-1.2 3.3-1.2z"/></g>'),
  "p2": ('0 0 48 48', '<circle class="db" cx="19" cy="31" r="10"/><path pathLength="1" d="M16 5h12M19 5v13L9.5 37.5A3 3 0 0 0 12.2 42h19.6a3 3 0 0 0 2.7-4.5L25 18V5"/><path class="dsh" d="M14 30h16"/><g class="bub"><circle class="fl" cx="20" cy="35.5" r="1.7"/></g><g class="bub"><circle class="fl" cx="25.5" cy="33" r="1.2"/></g><g class="orb"><path class="ac" pathLength="1" d="M32 17c-2.5-4.3 1-9.6 7.8-11.8S47.5 6 47 10.3s-5 8.5-10 9.2-4-1.5-5-2.5z"/></g><circle class="fl ac" cx="39.5" cy="12.5" r="1.6"/>'),
  "p3": ('0 0 48 48', '<circle class="db" cx="24" cy="13" r="10"/><path class="ac" pathLength="1" d="M20 15.5a4.6 4.6 0 1 1 8 0c-1 1.3-1.6 2.3-1.6 3.6h-4.8c0-1.3-.6-2.3-1.6-3.6zM21.8 22h4.4"/><g class="spk"><path class="ac" pathLength="1" d="M24 3.5V1.5M15.5 7.5L14 6M32.5 7.5L34 6"/></g><path pathLength="1" d="M6 32a4 4 0 1 0 8 0 4 4 0 1 0-8 0M3 44c0-5 3-8 7-8s7 3 7 8M20 31a4 4 0 1 0 8 0 4 4 0 1 0-8 0M17 44c0-5 3-8 7-8s7 3 7 8M34 32a4 4 0 1 0 8 0 4 4 0 1 0-8 0M31 44c0-5 3-8 7-8s7 3 7 8"/>'),
  "flag": ('0 0 48 48', '<circle class="db" cx="31" cy="17" r="10"/><path pathLength="1" d="M3 44c8-8 15-10 21-10s13 3 21 10"/><path pathLength="1" d="M23 34V6"/><g class="wav"><path class="ac" pathLength="1" d="M23 7c4-2 8 2 12 0s5-1 6 0v10c-1-1-2-2-6 0s-8-2-12 0"/></g><g class="spk"><path class="ac" pathLength="1" d="M8 13l2 2M12 6.5V10M40 26.5l3-1M39 32l3 2"/></g>'),
  "z1": ('0 0 64 64', '<circle class="db" cx="41" cy="22" r="12"/><path pathLength="1" d="M10 32a22 22 0 1 0 44 0 22 22 0 1 0-44 0"/><path pathLength="1" d="M32 10c-8 6-8 38 0 44M32 10c8 6 8 38 0 44M11 26h42M11 38h42"/><path class="vf" d="M36 20h13v11H36z"/>'),
  "z2": ('0 0 64 64', '<circle class="db" cx="22" cy="22" r="12"/><path pathLength="1" d="M6 52V38l8 5v-5l8 5v-5l8 5V30h6v22z"/><path pathLength="1" d="M4 52h56"/><path class="ac" pathLength="1" d="M8 22l10-6 8 5 12-10 10 4"/><path class="ac" pathLength="1" d="M44 13l4 2-1.5 4"/><path pathLength="1" d="M42 41a4 4 0 1 0 8 0 4 4 0 1 0-8 0M50 41h6M46 37v-6"/><path class="vf" d="M39 33h14v14H39z"/>'),
  "z3": ('0 0 64 64', '<circle class="db" cx="42" cy="24" r="12"/><path pathLength="1" d="M12 26l18-9 18 9v20l-18 9-18-9z"/><path pathLength="1" d="M12 26l18 9 18-9M30 35v20"/><path class="ac" pathLength="1" d="M50 6v5M58 13h-5M56 7l-3.5 3.5"/><path pathLength="1" d="M17 38l8 4"/><path class="vf" d="M14 31h13v13H14z"/>'),
  "z4": ('0 0 64 64', '<circle class="db" cx="21" cy="17" r="11"/><path pathLength="1" d="M30 58V38L15 14M30 38l15-24"/><path class="ac" pathLength="1" d="M11 17l4-4 3.5 4.5M41 13h5v5"/><path pathLength="1" d="M46 40v14M46 40h10l3 3-3 3H46"/><circle class="fl" cx="30" cy="41" r="2.6"/><path class="vf" d="M23 33h14v14H23z"/>'),
  "z5": ('0 0 64 64', '<circle class="db" cx="32" cy="25" r="13"/><path pathLength="1" d="M14 35a4 4 0 1 0 8 0 4 4 0 1 0-8 0M10 53c0-6 3.5-10 8-10s8 4 8 10M28 31a4 4 0 1 0 8 0 4 4 0 1 0-8 0M24 53c0-6 3.5-10 8-10s8 4 8 10M42 35a4 4 0 1 0 8 0 4 4 0 1 0-8 0M38 53c0-6 3.5-10 8-10s8 4 8 10"/><path class="ac" pathLength="1" d="M32 24V7M32 7h12l-3 3.5 3 3.5H32"/><path class="ac" pathLength="1" d="M20 15l-3-3M45 22l3 1"/>'),
  "chat": ('0 0 64 64', '<circle class="db" cx="30" cy="27" r="15"/><path pathLength="1" d="M14 10h30a6 6 0 0 1 6 6v15a6 6 0 0 1-6 6H26l-9 7v-7h-3a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z"/><g class="tdot"><circle class="fl" cx="21" cy="23.500" r="2.300"/></g><g class="tdot"><circle class="fl" cx="29" cy="23.500" r="2.300"/></g><g class="tdot"><circle class="fl" cx="37" cy="23.500" r="2.300"/></g><g class="rep"><path class="ac" pathLength="1" d="M42 41h13a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-1v5l-6-5h-6a4 4 0 0 1-4-4v-5a4 4 0 0 1 4-4z"/></g><g class="spk"><path class="ac" pathLength="1" d="M57 5v7M53.500 8.500h7"/></g>'),
  "s1": ('0 0 48 48', '<circle class="db" cx="30" cy="30" r="10"/><path pathLength="1" d="M11 5h18l8 8v30H11z"/><path pathLength="1" d="M29 5v8h8"/><path pathLength="1" d="M17 21h14M17 27h14"/><path class="ac" pathLength="1" d="M17 34h9"/>'),
  "s2": ('0 0 48 48', '<circle class="db" cx="28" cy="22" r="11"/><path pathLength="1" d="M24 5l15 5.500v11.500c0 9.500-6 16-15 20.500-9-4.500-15-11-15-20.500V10.500z"/><path class="ac" pathLength="1" d="M16.500 23.500l5.500 5.500 9.500-11"/>'),
  "s3": ('0 0 48 48', '<circle class="db" cx="32" cy="28" r="10"/><path pathLength="1" d="M5 7h23v16H16l-6 5.500V23H5z"/><path pathLength="1" d="M11 13h11M11 17.500h7"/><path class="ac" pathLength="1" d="M32 19h11v16h-5v5.500L32 35H20v-7"/>'),
  "s4": ('0 0 48 48', '<circle class="db" cx="33" cy="15" r="10"/><path pathLength="1" d="M5 13h38v27H5z"/><path pathLength="1" d="M5.500 14l18.500 14.500L42.500 14"/><path class="ac" pathLength="1" d="M38 2v7M34.500 5.500h7"/>'),
  "s5": ('0 0 48 48', '<circle class="db" cx="24" cy="26" r="11"/><path pathLength="1" d="M7 42V21l17-9.500L41 21v21z"/><path pathLength="1" d="M19 42V30h10v12"/><path pathLength="1" d="M24 11.500V3"/><path class="ac" pathLength="1" d="M24 3l7 2.200-7 2.400"/><path pathLength="1" d="M3 42h42"/>'),
  # 首页三个 I i1–i3（2026-12-06）
  "i1": ('0 0 48 48', '<circle class="db" cx="31" cy="30" r="10"/><path pathLength="1" d="M5 34a7 7 0 1 0 14 0 7 7 0 1 0-14 0"/><path pathLength="1" d="M29 34a7 7 0 1 0 14 0 7 7 0 1 0-14 0"/><path pathLength="1" d="M6.5 30.5L10 15h6l3 15M29 30l3-15h6l3.5 15.5"/><path pathLength="1" d="M19 23h10"/><path class="ac" pathLength="1" d="M9.5 33l3-3M33.5 33l3-3"/><path class="ac" pathLength="1" d="M24 4v5M21.5 6.5h5"/>'),
  "i2": ('0 0 48 48', '<circle class="db" cx="30" cy="17" r="10"/><path pathLength="1" d="M10 7h26a5 5 0 0 1 5 5v16a5 5 0 0 1-5 5H21l-8 7v-7h-3a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5z"/><path class="ac" pathLength="1" d="M18.5 15.5a4.8 4.8 0 1 1 7 4.2c-1.6.9-2.5 2-2.5 3.8"/><circle class="fl" cx="23" cy="27.5" r="1.5"/><path class="ac" pathLength="1" d="M42 37v5M39.5 39.5h5"/>'),
  "i3": ('0 0 48 48', '<circle class="db" cx="30" cy="16" r="10"/><path pathLength="1" d="M24 4c6 5 8.5 12 8.5 20v8h-17v-8c0-8 2.5-15 8.5-20z"/><path pathLength="1" d="M21 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/><path pathLength="1" d="M15.5 24L10 31.5V37l5.5-3.5M32.5 24l5.5 7.5V37l-5.5-3.5"/><path class="ac" pathLength="1" d="M20 32.5c0 5 1.8 8.5 4 11 2.2-2.5 4-6 4-11"/><path class="dsh" d="M13 41l-4 4M35 41l4 4"/>'),
  # 2027 年入学页“招生对象”五种抉择 t1–t5（2026-12-06）
  "t1": ('0 0 48 48', '<circle class="db" cx="32" cy="15" r="9"/><path pathLength="1" d="M24 42V7"/><path pathLength="1" d="M24 10h14l4 4.5-4 4.5H24"/><path class="ac" pathLength="1" d="M24 22H10l-4 4.5 4 4.5h14"/><path pathLength="1" d="M15 42h18"/>'),
  "t2": ('0 0 48 48', '<circle class="db" cx="20" cy="27" r="10"/><path pathLength="1" d="M8 19l11-5.5L30 19v13l-11 5.5L8 32z"/><path pathLength="1" d="M8 19l11 5.5L30 19M19 24.5v13"/><path class="ac" pathLength="1" d="M32 34.5l9.5-9.5 3.5 3.5-9.5 9.5-4.5 1z"/><path class="ac" pathLength="1" d="M39 27.5l3.5 3.5"/>'),
  "t3": ('0 0 48 48', '<circle class="db" cx="36" cy="15" r="9"/><path class="dsh" d="M9 37c6-1.5 5-10 13-10s9-7.5 14-11"/><circle class="fl" cx="8" cy="37.5" r="2.2"/><path class="ac" pathLength="1" d="M37 4a5.5 5.5 0 0 1 5.5 5.5c0 4.5-5.5 9.5-5.5 9.5s-5.5-5-5.5-9.5A5.5 5.5 0 0 1 37 4z"/><path pathLength="1" d="M35.5 9.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0"/><path pathLength="1" d="M3 43h42"/>'),
  "t4": ('0 0 48 48', '<circle class="db" cx="35" cy="17" r="10"/><path pathLength="1" d="M5 42V24l9 6v-6l9 6v-6l9 6V13h6v29z"/><path pathLength="1" d="M10.5 36h3.5M18.5 36h3.5M26.5 36h3.5"/><path pathLength="1" d="M3 42h42"/><path class="ac" pathLength="1" d="M43 22V5M39 9l4-4 4 4"/>'),
  "t5": ('0 0 48 48', '<circle class="db" cx="24" cy="24" r="11"/><path class="ac" pathLength="1" d="M19.5 24a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0"/><path pathLength="1" d="M5.5 9.5a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M35.5 9.5a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M5.5 38.5a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M35.5 38.5a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0"/><path class="dsh" d="M11.5 12.5l8.5 8M36.5 12.5l-8.5 8M11.5 35.5l8.5-8M36.5 35.5l-8.5-8"/>'),
  "t6": ('0 0 48 48', '<circle class="db" cx="30" cy="18" r="10"/><path pathLength="1" d="M13 15h20v20H13z"/><path pathLength="1" d="M18 15v-5M23 15v-5M28 15v-5M18 40v-5M23 40v-5M28 40v-5M13 20H8M13 25H8M13 30H8M33 20h5M33 25h5M33 30h5"/><path pathLength="1" d="M19 30.5l4-10 4 10M20.5 27h5"/><path class="ac" pathLength="1" d="M41 3l1.5 4 4 1.5-4 1.5L41 14l-1.5-4-4-1.5 4-1.5z"/>'),
  "t7": ('0 0 48 48', '<circle class="db" cx="17" cy="20" r="10"/><path pathLength="1" d="M8 25a14 14 0 1 0 28 0 14 14 0 1 0-28 0"/><path pathLength="1" d="M22 11c-5.5 4-5.5 24 0 28M22 11c5.5 4 5.5 24 0 28M8.6 21h26.8M8.6 29h26.8"/><path class="ac" pathLength="1" d="M29 8c6-3.5 12-.5 14.5 5"/><path class="ac" pathLength="1" d="M40 9.5l3.5 3.5-5 1.5"/>'),
  "t8": ('0 0 48 48', '<circle class="db" cx="33" cy="27" r="10"/><path pathLength="1" d="M10 15a5 5 0 1 0 10 0 5 5 0 1 0-10 0M5 41c0-7 4.5-12 10-12s10 5 10 12"/><path pathLength="1" d="M29 23a4 4 0 1 0 8 0 4 4 0 1 0-8 0M26 41c0-5.5 3-9.5 7-9.5s7 4 7 9.5"/><path class="ac" pathLength="1" d="M21 8c5-3.5 11-2.5 14 2"/><path class="ac" pathLength="1" d="M35.5 5.5v4.5H31"/><path pathLength="1" d="M3 44h42"/>'),
}
def doodle(k, cls="ddl"):
    vb, body = DOODLE[k]
    return f'<svg class="{cls}" viewBox="{vb}" aria-hidden="true">{body}</svg>'

def mega(h):
    # 电脑版导航的下拉面板：每个栏目一种版式（编号＋一句话说明 / 缩略图 / 图片卡）
    M = nav_menus()
    if h not in M: return ''
    def mi(k, u, x, d, tag=None): return f'<a class="mi" href="{u}" style="--k:{k}"><i>{tag or f"{k+1:02d}"}</i><span><b>{x}</b><em>{d}</em></span></a>'
    if h == "about.html":
        ds = [C.SITE["mission"] if L == "zh" else "Judgment for an era of technological change", t("洞察、追问、行动，汇成一次 LEAP", "Insight, inquiry, initiative: one LEAP"), t("科研、产业与创新教育的交汇处", "Where research, industry and education meet"),
              t("南科大携手法国巴黎 HEC 商学院共同发起", "Founded by SUSTech with HEC Paris, France")]
        ak = ["mission", "name", "position", "history"]
        inner = '<div class="mgl mgl2">' + "".join(mi(k, u, x, ds[k], doodle(ak[k])) for k, (u, x) in enumerate(M[h][0][1])) + '</div>'
        return f'<div class="dd mg"><div class="ddi">{inner}</div></div>'
    if h == "program.html":
        (_, ov), (gi, li), (gn, ln), (gm, lm) = M[h]
        def mi(k, u, x, d): return f'<a class="mi nt" href="{u}" style="--k:{k}"><span><b>{x}</b><em>{d}</em></span></a>'
        top = f'<a class="mi nt mgo" href="{ov[0][0]}" style="--k:0"><span><b>{ov[0][1]}</b><em>{t("以问题为中心", "Centered on the question")}</em></span></a>'
        c1 = f'<div class="mgc"><em class="mgh">{gi}</em>{mi(1, li[0][0], li[0][1], C.LAYER_SHORT[0])}<div class="mgd" style="--k:2">{doodle("core")}</div></div>'
        c2 = f'<div class="mgc"><em class="mgh">{gn}</em>{mi(2, ln[0][0], ln[0][1], C.LAYER_SHORT[1])}<div class="mgd" style="--k:3">{doodle("lab")}</div></div>'
        wk = "".join(f'<a class="mt" href="{u}" style="--k:{k+5}">{doodle(C.WORKSHOP_KEYS[k])}<b>{x}</b></a>' for k, (u, x) in enumerate(lm[2:]))
        c3 = f'<div class="mgc mgw"><em class="mgh">{gm}</em>{mi(4, lm[0][0], lm[0][1], t("跨行业小组全年共创，在成果路演会上发布", "Cross-industry groups work on it all year"))}<a class="mgs" href="{lm[1][0]}">{lm[1][1]}<small>{t("主题库 · 每期开设以实际为准", "A library of topics, offered by cohort")}</small></a><div class="mgt">{wk}</div></div>'
        return f'<div class="dd mg"><div class="ddi mg2 mg3">{top}{c1}{c2}{c3}</div></div>'
    if h == "lab.html":
        ls = M[h][0][1]
        feat = f'<a class="mgf" href="{ls[0][0]}" style="--k:0"><em>{t("前沿 Lab 研学", "Frontier Lab")}</em><b>{ls[0][1]}</b><p>{C.LAYER_SHORT[1]}</p><span class="mgd" style="--k:1">{doodle("lab")}</span></a>'
        tiles = "".join(f'<a class="mp" href="{u}" style="--k:{k+1}"><div><img src="assets/img/nav/lab-{C.LABS[k][0]}.jpg?v=6" alt="" loading="lazy"></div><span><i>{k+1:02d}</i><b>{x}</b></span></a>' for k, (u, x) in enumerate(ls[1:]))
        return f'<div class="dd mg"><div class="ddi mg2 mglab">{feat}<div class="mgp">{tiles}</div></div></div>'
    if h == "community.html":
        ds = [t("跨行业企业家，长期同行", "Entrepreneurs across industries, connected for the long run"), t("在课堂、实验室与世界各地", "In classrooms, labs and around the world"), t("合作机构", "Partner institutions")]
        inner = '<div class="mgl">' + "".join(mi(k, u, x, ds[k]) for k, (u, x) in enumerate(M[h][0][1])) + '</div>'
        return f'<div class="dd mg"><div class="ddi">{inner}</div></div>'
    if h == "faculty.html":
        ds = [t("一张持续生长的专家网络", "A network that keeps growing"), t("领军科学家、企业家与战略学者", "Leading scientists, entrepreneurs and strategists"), t("每类师资在三条研修主线中的角色", "Who leads and who contributes, across the program")]
        inner = '<div class="mgl">' + "".join(mi(k, u, x, ds[k]) for k, (u, x) in enumerate(M[h][0][1])) + '</div>'
        return f'<div class="dd mg"><div class="ddi">{inner}</div></div>'
    return ''

def header(cur, dark):
    M = nav_menus()
    dd = mega
    def act(h): return h == cur or (h == "lab.html" and cur.startswith("lab-")) or (h == "program.html" and cur.startswith("workshop-"))
    links = "".join(f'<div class="ni{" has" if h in M else ""}"><a class="top{" on" if act(h) else ""}" href="{h}"{" aria-current=page" if act(h) else ""}{" aria-haspopup=true" if h in M else ""}>{tt}{ico("chev", cls="i cv") if h in M else ""}</a>{dd(h)}</div>' for h, tt in C.NAV[:-1])
    def dgrp(k, h, tt):
        if h not in M: return f'<a class="dlk" href="{h}" style="--i:{k}">{tt}<span>{ico("arrow")}</span></a>'
        subs = "".join((f'<em>{g}</em>' if g and len(M[h]) > 1 else "") + "".join(f'<a href="{u}">{x}</a>' for u, x in ls) for g, ls in M[h])
        return f'<div class="dg" style="--i:{k}"><div class="dgh"><a href="{h}">{tt}</a><button class="dgx" aria-expanded="false" aria-label="{t("展开", "Expand")} {tt}">{ico("chev")}</button></div><div class="dgs">{subs}</div></div>'
    drawer = "".join(dgrp(k, h, tt) for k, (h, tt) in enumerate(C.NAV))
    return f'''<a class="skip" href="#main">{t("跳到正文", "Skip to content")}</a>
<header class="nav{" dk" if dark else ""}" id="nav"><div class="wrap nb">
<a href="index.html" class="logo" aria-label="{t("iLEAP 首页", "iLEAP home")}"><img class="lw" src="assets/img/brand/ileap_h_white_trim.png" alt="{S["name"]}"><img class="lc" src="assets/img/brand/ileap_h_color_trim.png" alt=""></a>
<nav class="links" aria-label="{t("主导航", "Main navigation")}">{links}</nav>
<a class="lang" href="{other(cur)}" hreflang="{t("en", "zh-CN")}" lang="{t("en", "zh-CN")}" aria-label="{t("Switch to English", "切换到中文")}"><b{" class=on" if L == "zh" else ""}>中</b><i></i><b{" class=on" if L == "en" else ""}>EN</b></a>
{f'<a class="ncta" href="apply.html">{t("填写申请表", "Apply now")} {ico("arrow")}</a>' if cur == "admissions.html" else f'<a class="ncta" href="admissions.html">{t("2027 年入学", "Apply 2027")} {ico("arrow")}</a>'}
<button class="burger" aria-label="{t("打开菜单", "Open menu")}" aria-expanded="false" aria-controls="drawer"><i></i><i></i></button></div>
<div class="drawer" id="drawer"><div class="wrap">{drawer}
<a href="{other(cur)}" class="dlk dlang" style="--i:{len(C.NAV)}">{t("English", "中文")}<span>{ico("arrow")}</span></a><a class="btn lg dcta" href="apply.html">{t("申请加入 iLEAP", "Apply to iLEAP")} {ico("arrow")}</a><p class="dmeta">{S["org"]}<br><a href="mailto:{S["email"]}">{S["email"]}</a></p></div></div></header>'''

def footer():
    cols = [(t("项目", "Program"), C.NAV[:3]), (t("社群与导师", "People"), C.NAV[3:5]), (t("加入", "Join"), [("admissions.html", t("2027 年入学", "2027 entry")), ("apply.html", t("在线申请", "Apply online")), ("admissions.html#faq", t("常见问题", "FAQ"))])]
    return f'''<footer class="ft"><div class="wrap">
<div class="fcta"><div><span class="lab">{t("2027 年入学申请已开放", "2027 entry · Applications open")}</span><h2 class="fbig">{t("洞察 · 追问 · <span>行动</span>", "Insight&nbsp;· Inquiry&nbsp;· <span>Initiative</span>")}</h2></div>
<a class="btn lg" href="apply.html">{t("申请加入 iLEAP", "Apply to iLEAP")} {ico("arrow")}</a></div>
<div class="fgrid"><div class="fbrand">{alogo("h", "white", "flogo", S["name"], True)}<p>{S["mission"]}</p>
<div class="fqr"><figure><img src="assets/img/brand/qr_follow.png?v=2" alt="{t("南方科技大学创新创业学院公众号二维码", "SUSTech School of Innovation and Entrepreneurship WeChat QR code")}" loading="lazy"><figcaption>{t("关注我们", "Follow us on WeChat")}</figcaption></figure><figure><img src="assets/img/brand/qr_consult.png" alt="{t("招生咨询微信二维码", "Admissions enquiry WeChat QR code")}" loading="lazy"><figcaption>{t("微信咨询", "Enquire on WeChat")}</figcaption></figure></div></div>
{"".join(f'<div><h4>{t}</h4>' + "".join(f'<a href="{h}">{n}</a>' for h, n in ls) + '</div>' for t, ls in cols)}
<div><h4>{t("联系", "Contact")}</h4><p class="fc">{ico("mail")}<a href="mailto:{S["email"]}">{S["email"]}</a></p><p class="fc">{ico("pin")}<span>{S["address"]}</span></p></div></div>
<div class="fbot"><img src="assets/img/brand/sustech_eic_white_trim.png" alt="{S["org"]}"><span>© {datetime.date.today().year} {S["org"]} · {S["name"]}</span><button class="totop" aria-label="{t("回到顶部", "Back to top")}">{ico("up")}</button></div>
</div></footer>'''

def page(fn, title, desc, body, dark=True, cls="", bare=False):
    full = f'{title} | {S["name"]}' if title else f'{S["name"]} | {S["theme"]}'
    pre = "../" if L == "en" else ""; alt = ("" if L == "en" else "en/") + ("" if fn == "index.html" else fn); me = ("en/" if L == "en" else "") + ("" if fn == "index.html" else fn)
    zh_url = f'{S["domain"]}/{"" if fn == "index.html" else fn}'; en_url = f'{S["domain"]}/en/{"" if fn == "index.html" else fn}'
    html = f'''<!doctype html><html lang="{t("zh-CN", "en")}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{full}</title><meta name="description" content="{esc(desc)}"><meta name="theme-color" content="{"#FFFFFF" if bare else "#062650"}">
<link rel="canonical" href="{S["domain"]}/{me}"><link rel="alternate" hreflang="zh-CN" href="{zh_url}"><link rel="alternate" hreflang="en" href="{en_url}"><link rel="alternate" hreflang="x-default" href="{zh_url}"><meta property="og:locale" content="{t("zh_CN", "en_US")}"><link rel="icon" href="assets/img/brand/icon-32.png" sizes="32x32" type="image/png"><link rel="icon" href="assets/img/brand/icon-512.png" sizes="512x512" type="image/png"><link rel="apple-touch-icon" href="assets/img/brand/icon-180.png">
<meta property="og:type" content="website"><meta property="og:title" content="{esc(full)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:image" content="{S["domain"]}/assets/img/brand/og.jpg">
<link rel="preload" href="assets/fonts/Montserrat-var.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="assets/css/site.css?v={VER}">
<script>document.documentElement.classList.add('js');window.ILEAP={json.dumps({"endpoint": S["form_endpoint"], "email": S["email"], "formEmail": S.get("form_email") or S["email"], "lang": L, "msg": MSG[L]}, ensure_ascii=False)};</script></head>
<body class="{cls} {L}">{"" if bare else '<i class="sprog" aria-hidden="true"></i>' + header(fn, dark)}<main id="main">{body}</main>{"" if bare else footer()}
<script src="assets/js/site.js?v={VER}" defer></script></body></html>'''
    if fn in ("admissions.html", "program.html"): html = html.replace("主题库 · 每期开设以实际为准", "主题库")  # 入学页有底部免责声明，不重复
    if L == "en":
        html = re.sub(r'(["\'(])assets/', r'\1../assets/', html)
        (OUT / "en").mkdir(exist_ok=True); (OUT / "en" / fn).write_text(html, encoding="utf-8")
    else:
        (OUT / fn).write_text(html, encoding="utf-8")

def other(fn): return ("../" if L == "en" else "en/") + fn

MSG = {"zh": {"phone": "请填写正确的手机号码。", "email": "请填写正确的邮箱地址。", "agree": "请勾选同意后提交。", "req": "请完整填写带 * 的必填项。",
              "fail": "提交未成功，请稍后重试，或发送邮件至 ", "mail_ok": "已为你生成申请邮件，请在邮件程序中点击发送。", "subj": "iLEAP 2027 年入学申请：", "sending": "正在提交…", "sep": "：", "join": "、",
              "f": {"name": "姓名", "phone": "手机", "wechat": "微信号", "email": "邮箱", "company": "企业名称", "title": "职务", "role": "身份", "industry": "所属行业", "city": "企业所在城市",
                    "stage": "发展阶段", "listed": "上市情况", "revenue": "年营业收入", "staff": "员工规模", "labs": "感兴趣的前沿方向", "focus": "关注的创新议题", "topic": "最关注的创新问题", "channel": "了解渠道", "referrer": "推荐人"}},
       "en": {"phone": "Please enter a valid phone number.", "email": "Please enter a valid email address.", "agree": "Please tick the consent box before submitting.", "req": "Please complete all required fields marked *.",
              "fail": "Submission failed. Please try again later or email ", "mail_ok": "An application email has been prepared — please click Send in your mail app.", "subj": "iLEAP 2027 application: ", "sending": "Submitting…", "sep": ": ", "join": "、",
              "f": {"name": "Name", "phone": "Phone", "wechat": "WeChat ID", "email": "Email", "company": "Company", "title": "Title", "role": "Role", "industry": "Industry", "city": "City",
                    "stage": "Stage", "listed": "Listing status", "revenue": "Annual revenue", "staff": "Employees", "labs": "Frontier directions", "focus": "Innovation topics", "topic": "Innovation question", "channel": "Heard from", "referrer": "Referred by"}}}

def phero(kick, title, lead, img=None, v=""):
    bg = f'<div class="phbg"><img src="assets/img/{img}" alt="" fetchpriority="high"></div>' if img else ""
    return f'''<section class="phero">{bg}<canvas class="field"{f' data-v="{v}"' if v else ""} aria-hidden="true"></canvas><div class="wrap">
<div class="lab rv">{kick}</div><h1 class="rv" style="--d:120ms">{title}</h1><p class="rv" style="--d:240ms">{lead}</p></div></section>'''

def subnav(items):
    return '<div class="subnav" id="subnav"><div class="wrap">' + "".join(f'<a href="#{a}">{t}</a>' for a, t in items) + '</div></div>'

def sh(kick, title, lead="", row=False):
    ld = f'<p class="lead rv" style="--d:200ms">{lead}</p>' if lead else ""
    return f'<div class="sh{" row" if row else ""}"><div><div class="lab rv">{kick}</div><h2 class="rv" style="--d:100ms">{title}</h2></div>{ld}</div>'

def words(s): return "".join(f'<span class="w">{ch}</span>' for ch in re.findall(r"iLEAP|[A-Za-z]+|.", s))

def cut(f): return re.sub(r'\.(png|jpeg|jpg)$', '.jpg', f)

def person_cards(grp=None, limit=None):
    out = []
    for key, (gname, ps) in C.PEOPLE.items():
        if grp and key != grp: continue
        for n, full, f, tt in ps:
            out.append(f'<button class="pc" data-g="{key}" data-q="{esc(n + full + tt + gname)}" data-name="{esc(full or n)}" data-title="{esc(tt)}" data-group="{gname}" data-img="assets/img/people_cut/{cut(f)}">'
                       f'<i style="background-image:url(\'assets/img/people_cut/{cut(f)}\')"></i><b>{n}</b><span>{tt}</span></button>')
    return "".join(out[:limit] if limit else out)

# ── 动态 LOGO：由官方 LOGO 切出的部件组合，进入视野时播放（弧形划出 → i 点跃起 → 字母升起 → 分隔线展开 → 文字浮现 → 弧面流光） ──
LOGO_PARTS = json.loads((HERE / "logo_parts.json").read_text(encoding="utf-8"))
def alogo(kind="v", tone="color", cls="", label=None, trim=False, mark=False):
    label = label or S["name"]
    m = LOGO_PARTS[kind]; out = []; parts = m["parts"]; ar = (m["w"], m["h"])
    if mark:   # 只要弧线与 iLEAP 字样，不要横线和中英文项目名
        parts = {k: v for k, v in parts.items() if k in ("arc", "idot", "istem", "L", "E", "A", "P")}; trim = True
    if trim:   # 去掉官方画布四周留白，按内容外框重新定位
        x0 = min(v[0] for v in parts.values()); y0 = min(v[1] for v in parts.values())
        x1 = max(v[0] + v[2] for v in parts.values()); y1 = max(v[1] + v[3] for v in parts.values())
        parts = {k: [round((x - x0) / (x1 - x0) * 100, 3), round((y - y0) / (y1 - y0) * 100, 3), round(w / (x1 - x0) * 100, 3), round(h / (y1 - y0) * 100, 3)] for k, (x, y, w, h) in parts.items()}
        ar = (round((x1 - x0) * m["w"]), round((y1 - y0) * m["h"]))
    for i, (part, (x, y, w, h)) in enumerate(parts.items()):
        out.append(f'<img class="p p-{part.rstrip("0123456789")}" style="left:{x}%;top:{y}%;width:{w}%;--k:{part[-1] if part[-1].isdigit() else 0}" src="assets/img/brand/anim/{kind}_{tone}_{part}.png" alt="">')
        if part == "arc":
            out.append(f'<i class="sheen" style="left:{x}%;top:{y}%;width:{w}%;height:{h}%;-webkit-mask-image:url(assets/img/brand/anim/{kind}_{tone}_arc.png);mask-image:url(assets/img/brand/anim/{kind}_{tone}_arc.png)"></i>')
    return f'<div class="alogo alogo-{kind} {cls}" data-tone="{tone}" style="aspect-ratio:{ar[0]}/{ar[1]}" role="img" aria-label="{label}">{"".join(out)}</div>'

# ── iLEAP × 南方科技大学：说明项目与学校的关系（首页、关于页共用） ──
def sustech_block(sid="sustech", x=False):
    chain = [(t("学校", "University"), t("南方科技大学", "SUSTech"), t("深圳创办的公办新型研究型大学", "A public research university founded in Shenzhen")),
             (t("学院", "School"), t("创新创业学院", "School of Innovation and Entrepreneurship"), t("2016 年设立，突出研究、创新与企业家精神", "Founded in 2016, focused on research, innovation and entrepreneurship")),
             (t("项目", "Program"), t("iLEAP 企业家培养计划", "iLEAP Business Leaders Program"), t("培养企业家在科技变革时代的判断力", "Developing entrepreneurs&rsquo; judgment for an era of technological change"))]
    # 三股力量：科研、产业、实战（iLEAP 不只依托学校资源）
    brings = [(t("科研", "Research"), t("领军科学家", "Leading scientists"), t("南科大领军科学家领衔，带来前沿领域的技术视野与演进判断。", "SUSTech&rsquo;s leading scientists bring a view of frontier technologies and where they are heading."), "faculty.html", t("导师与专家", "Mentors")),
              (t("产业", "Industry"), t("领军企业家与产业现场", "Business leaders and industry sites"), t("领军企业家与产业专家同行，沿湾区产业链走进科技企业、中试平台与产线。", "Business leaders and industry experts take part, along Bay Area industry chains into tech companies, pilot plants and production lines."), "lab.html", t("前沿 Lab", "Frontier Lab")),
              (t("实战", "Practice"), t("真实课题与跨行业共创", "Real projects across industries"), t("跨行业企业家带着企业真实课题持续共创，结合实战工作坊推进创新行动。", "Entrepreneurs from different industries work on real company projects, alongside hands-on workshops."), "program.html", t("研修体系", "Program"))]
    lead = t("南方科技大学诞生于深圳这座全球硬件与产业创新高地，以创知、创新、创业为办学特色，用十余年时间跻身国家双一流建设高校行列，成为中国高等教育改革与新型研究型大学的标杆。iLEAP 立足于此，又扎根粤港澳大湾区全球领先的先进制造与供应链腹地，把科研、产业与实战连在一起。", "Born in Shenzhen, a global hub of hardware and industrial innovation, SUSTech is built on research, innovation and entrepreneurship. In little more than a decade it joined China&rsquo;s national Double First-Class universities and became a benchmark for higher-education reform and the new research university. iLEAP grows from here and is grounded in the Greater Bay Area&rsquo;s world-leading manufacturing and supply chains, bringing research, industry and practice together.")
    facts = [t("国家双一流建设高校", "National Double First-Class university"), t("校训：明德求是，日新自强", "Motto: virtue, truth and constant renewal"), t("深圳 · 粤港澳大湾区", "Shenzhen · Greater Bay Area")]
    sft = '<ul class="sft">' + "".join(f"<li>{x}</li>" for x in facts) + "</ul>"
    ch = "".join(f'<li class="rv" style="--d:{i*160}ms"><span class="sdot"><i></i></span><em>{a}</em><b>{b}</b><p>{c}</p>{sft if i == 0 else ""}</li>' for i, (a, b, c) in enumerate(chain))
    br = "".join(f'<a class="sbr rv" style="--d:{i*110}ms" href="{h}"><span>0{i+1} · {g}</span><b>{a}</b><p>{b}</p><i>{l} {ico("arrow")}</i></a>' for i, (g, a, b, h, l) in enumerate(brings))
    photos = [("brand/campus_wide.jpg", t("南方科技大学校园", "SUSTech campus")), ("brand/sustech_gate.jpg", t("南方科技大学", "SUSTech")), ("gallery/课堂_大讲堂.jpg", t("校园里的 iLEAP 课堂", "An iLEAP class on campus")), ("gallery/课堂_对话访谈.jpg", t("科学家与企业家同堂", "Scientists and entrepreneurs in one room"))]
    ph = "".join(f'<figure class="sp{i} rv" style="--d:{i*100}ms"><div><img src="assets/img/{f}" alt="{c}" loading="lazy"></div><figcaption>{c}</figcaption></figure>' for i, (f, c) in enumerate(photos))
    if x:
        # 首页（2026-12-06 重做）：上一块讲“在哪里”——两张校园照片＋学校→学院→项目一条线；下一块讲“凭什么”——一句话＋科研、产业、实战三栏。不用引号、齿轮和叠层照片
        import math
        def gear(cx, cy, off, n=12, rr=90, ro=110):
            d = []
            for k in range(n):
                a = off + k * 360 / n
                pts = [(rr, a - 7.5), (ro, a - 4.4), (ro, a + 4.4), (rr, a + 7.5)]
                xy = [(cx + r * math.cos(math.radians(g)), cy + r * math.sin(math.radians(g))) for r, g in pts]
                d.append(("M" if k == 0 else f"A{rr} {rr} 0 0 1 ") + f"{xy[0][0]:.1f} {xy[0][1]:.1f}L{xy[1][0]:.1f} {xy[1][1]:.1f}A{ro} {ro} 0 0 1 {xy[2][0]:.1f} {xy[2][1]:.1f}L{xy[3][0]:.1f} {xy[3][1]:.1f}")
            x0 = cx + rr * math.cos(math.radians(off - 7.5)); y0 = cy + rr * math.sin(math.radians(off - 7.5))
            return "".join(d) + f"A{rr} {rr} 0 0 1 {x0:.1f} {y0:.1f}Z"
        g1, g2 = t(("科研源头", "创新"), ("Research", "at the source")), t(("产业真实", "需求"), ("Real needs", "of industry"))
        gears = f'''<svg class="sxgear" viewBox="0 0 440 250" role="img" aria-label="{t("科研源头创新与产业真实需求紧密咬合", "Research at the source, geared to the real needs of industry")}"><defs><linearGradient id="sxg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#004687"/><stop offset="1" stop-color="#0072B1"/></linearGradient><linearGradient id="sxg2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00A0D7"/><stop offset="1" stop-color="#7FCBEB"/></linearGradient></defs>
<g class="ga"><path d="{gear(120, 125, 0)}" fill="url(#sxg1)" fill-opacity=".1" stroke="url(#sxg1)" stroke-width="2" stroke-linejoin="round"/><circle cx="120" cy="125" r="66" fill="#fff" stroke="#004687" stroke-width="1.2" stroke-dasharray="3 7"/></g>
<g class="gb"><path d="{gear(320, 125, 195)}" fill="url(#sxg2)" fill-opacity=".14" stroke="url(#sxg2)" stroke-width="2" stroke-linejoin="round"/><circle cx="320" cy="125" r="66" fill="#fff" stroke="#00A0D7" stroke-width="1.2" stroke-dasharray="3 7"/></g>
<circle class="gm" cx="220" cy="125" r="5"/>
<text x="120" y="119" text-anchor="middle">{g1[0]}</text><text x="120" y="145" text-anchor="middle">{g1[1]}</text><text x="320" y="119" text-anchor="middle">{g2[0]}</text><text x="320" y="145" text-anchor="middle">{g2[1]}</text></svg>'''
        # 学校官方数据（师资：用户 2026-12-06 提供；ESI 前 1% 学科 18 个（学校大事记 2026 年 3 月，神经科学与行为学入选为第 18 个）；ESI 前 1‰ 学科 4 个（2026 年 11 月）。数字会变，更新时改这里）
        NUM = [("52", "", t("位", ""), t("院士", "Academicians")), ("18", "", t("个", ""), t("ESI 全球前 1% 学科", "Disciplines in the ESI global top 1%")), ("4", "", t("个", ""), t("ESI 全球前 1‰ 学科", "Disciplines in the ESI global top 0.1%")),
               ("90", "", "%+", t("教学科研系列教师具有海外工作经验", "Of teaching and research faculty have worked overseas")), ("2200", "", t("余项", "+"), t("校企横向合作", "Industry collaboration projects")), ("141", "", t("家", ""), t("联合科技机构", "Joint science and technology institutions"))]   # 12-20 与招生图精简版统一：加入校企合作两项
        nums = "".join(f'<li class="rv" style="--d:{i*90}ms"><b><small>{pre}</small><span data-count="{n}">{n}</span><small>{suf}</small></b><p>{lab}<sup>*</sup></p></li>' for i, (n, pre, suf, lab) in enumerate(NUM))
        steps3 = "".join(f'<li class="rv" style="--d:{i*120}ms"><em>{a}</em><b>{b}</b><p>{c}</p></li>' for i, (a, b, c) in enumerate(chain))
        cols3 = "".join(f'<a class="sn3 rv" style="--d:{i*120}ms" href="{h}"><i>0{i+1}</i><em>{g}</em><b>{a}</b><p>{b}</p><span>{l} {ico("arrow")}</span></a>' for i, (g, a, b, h, l) in enumerate(brings))
        return f"""<section class="sus snx" id="{sid}"><div class="wrap">{sh(t("iLEAP × SUSTech · 南方科技大学", "iLEAP × SUSTech"), t("离科学前沿更近，<br>离产业现场也更近", "Closer to the frontier of science,<br>closer to where industry happens"), lead, True)}
<div class="snph"><figure class="rv"><img src="assets/img/brand/campus_wide.jpg" alt="{t("南方科技大学校园", "SUSTech campus")}" loading="lazy" width="1500" height="844"></figure><figure class="rv" style="--d:120ms"><img src="assets/img/brand/sustech_gate.jpg" alt="{t("南方科技大学", "SUSTech")}" loading="lazy" width="1200" height="800"></figure></div>
<ul class="snnum n6">{nums}</ul><p class="snnote">{t("* 数据来源：南方科技大学官网。师资及学科数据截至 2026 年 11 月，校企合作数据截至 2025 年 12 月。", "* Source: SUSTech website. Faculty and discipline figures as of November 2026; industry collaboration figures as of December 2025.")}</p></div></section>
<section class="sus snb"><div class="wrap"><div class="snbh"><div><h3 class="rv">{t("从建校之初，<br><u>科研源头创新</u>就与<br><u>产业真实需求</u>紧密咬合", "From day one, <u>research at the source</u> has been geared to <u>the real needs of industry</u>")}</h3><p class="rv" style="--d:120ms">{t("让实验室里的前沿科学，真正成为企业穿越周期的底层支撑。iLEAP 的学习，来自科研、产业与实战三个方向。", "So that frontier science from the lab becomes the foundation that carries companies through every cycle. Learning at iLEAP draws on three sources: research, industry and practice.")}</p></div><div class="sxgw rv" style="--d:160ms">{gears}</div></div>
<div class="sn3g">{cols3}</div></div></section>"""
    return f"""<section class="sus" id="{sid}"><div class="wrap">{sh(t("iLEAP × SUSTech · 南方科技大学", "iLEAP × SUSTech"), t("离科学前沿更近，<br>离产业现场也更近", "Closer to the frontier of science,<br>closer to where industry happens"), lead, True)}
<div class="susg"><div><ol class="schain"><span class="sline"><i></i></span>{ch}</ol><img class="suslogo rv" src="assets/img/brand/sustech_eic_trim.png" alt="{S["org"]}"></div><div class="sph">{ph}</div></div>
<div class="sbrs">{br}</div></div></section>"""

def partner_cards():
    PTN = [("hec.png", t("法国巴黎 HEC 商学院", "HEC Paris"), t("共同发起", "Co-founding partner"), ""),
           ("gpcp.png", t("松禾资本", "Green Pine Capital Partners"), t("科技投资", "Deep-tech investment"), "")]
    partners = "".join(f'<div class="ptc rv" style="--d:{i*120}ms"><figure><img src="assets/img/partners/{f}" alt="{n}" loading="lazy"></figure><div><em>{g}</em><b>{n}</b></div></div>' for i, (f, n, g, d) in enumerate(PTN))
    return partners

# ════════════════ 首页 ════════════════
def home():
    iii_cards = "".join(f'''<a class="icard rv" style="--d:{k*120}ms" href="program.html#system"><span class="inum">0{k+1}</span>
<b class="iw"><u>I</u>{en[1:]}</b>{doodle(f"i{k+1}", "hdw")}<h3>{pw}<small>{sub}</small></h3><p>{d}</p><span class="more">{t("了解研修体系", "Explore the program")} {ico("arrow")}</span></a>''' for k, (en, zh, pw, sub, d) in enumerate(C.III))
    lab_rail = "".join(f'''<a class="lrc" href="lab-{k}.html"><span class="lrm"><img src="assets/img/lab/{k}.jpg?v=6" alt="{n}" loading="lazy"><video muted loop playsinline preload="none" aria-hidden="true" data-src="assets/video/lab-{k}-card.mp4?v=7"></video></span><div><i>{j+1:02d}</i><b>{n}</b><span>{e}</span></div></a>''' for j, (k, n, e, d) in enumerate(C.LABS))
    vals = "".join(f'<article class="rv" style="--d:{i*100}ms"><div class="vt"><i>{n}</i>{glyph(k)}</div><h3>{zh}</h3>{t(f"<em>{en}</em>", "")}<p>{d}</p></article>' for i, (n, zh, en, k, d) in enumerate(C.VALUES))
    marquee_people = [p for _, (_, ps) in C.PEOPLE.items() for p in ps]
    mq = "".join(f'<div class="mqp"><i style="background-image:url(\'assets/img/people_cut/{cut(f)}\')"></i><b>{n}</b><span>{tt}</span></div>' for n, full, f, tt in marquee_people)
    body = f'''
<section class="hero hvid" id="top"><video class="hvd hvh" muted loop playsinline preload="none" poster="assets/video/hero-h.jpg" data-src="assets/video/hero-h.mp4?v=4" aria-hidden="true"></video><video class="hvd hvv" muted loop playsinline preload="none" poster="assets/video/hero-v.jpg" data-src="assets/video/hero-v.mp4?v=4" aria-hidden="true"></video><canvas id="leap" aria-hidden="true"></canvas>
<div class="wrap hin">
<div class="eyebrow rv" style="--d:100ms"><i></i><span>{S["name"]}</span><span class="eo">{S["org"]}</span></div>
<h1 class="rv" style="--d:250ms">{t('<span>培养企业家在</span><span class="gr">科技变革时代的<br class="mbr">判断力</span>', '<span>Judgment for entrepreneurs</span><span class="gr">in an era of change</span>')}</h1>
{t("", '<p class="hz rv" style="--d:420ms">For entrepreneurs leading their companies through technological change</p>')}
<div class="hsp" aria-hidden="true"></div><div class="hcta rv" style="--d:560ms"><a class="pill" href="admissions.html"><b>{t("2027 年入学", "2027 entry")}</b>{t("申请已开放", "Applications open")}<span>{ico("arrow")}</span></a></div></div>
<div class="wrap hfoot"><span><u>I</u>nsight</span><span><u>I</u>nquiry</span><span><u>I</u>nitiative</span><img class="hco" src="assets/img/brand/sustech_eic_white_trim.png" alt="{S["org"]}"><span class="sc">{t("向下探索", "Scroll")}<i></i></span></div></section>

<section class="dark mfs"><video class="mfv" muted loop playsinline preload="none" poster="assets/video/reel.jpg" data-src="assets/video/reel.mp4?v=5" aria-hidden="true"></video><div class="wrap"><div class="lab rv">{t("Why now · 时代之问", "Why now")}</div><h2 class="mfh rv">{t("为什么是现在", "Why judgment, why now")}</h2><div class="mf" id="mf">{"".join(f"<p>{words(x)}</p>" for x in C.MISSION_TEXT[:3])}</div></div></section>

<section class="light"><div class="wrap">{sh(t("Our Philosophy · 理念", "Our philosophy"), t("三个 I，<br>汇成一次 LEAP", "Three I&rsquo;s,<br>one LEAP"), t("iLEAP 的名字里，蕴含着三个 I——洞察（Insight）、追问（Inquiry）与行动（Initiative）。在三者的反复循环中，企业家不断深化对变化的理解，锤炼自己的判断力。", "The name iLEAP holds three I&rsquo;s: Insight, Inquiry and Initiative. Moving through the three again and again, entrepreneurs deepen their understanding of change and temper their own judgment."), True)}
<div class="ig3">{iii_cards}</div></div></section>

{sustech_block(x=True)}

<section class="dark lrs"><div class="wrap">{sh(t("Frontier Lab · 前沿 Lab 研学", "Frontier Lab"), t("领军科学家<br class=\"mbr\">与产业专家带领，<br>深入前沿领域", "Led by leading scientists and industry experts,<br>into frontier fields"), t("研学方向结合南科大优势学科、湾区产业与学员企业需求设置。", "Directions are set according to SUSTech&rsquo;s research strengths, Bay Area industry and participants&rsquo; needs."), True)}</div>
<div class="rail" data-rail><div class="rtrack">{lab_rail}</div></div>
<div class="wrap rctl"><button class="rb" data-dir="-1" aria-label="{t("上一个", "Previous")}">{ico("arrow")}</button><button class="rb" data-dir="1" aria-label="{t("下一个", "Next")}">{ico("arrow")}</button><a class="lnk" href="lab.html">{t("全部研学方向", "All Lab directions")}</a></div></section>

<section class="paper mqs mql"><div class="wrap">{sh(t("Mentors · 导师与专家网络", "Mentors"), t("与领军科学家、企业家<br>和战略学者同行", "Learn alongside leading scientists,<br>entrepreneurs and strategists"), t("我们将结合学员的课题邀请导师，他们来自前沿实验室、领军企业、战略咨询机构与投资机构等，其中部分导师将担任课题导师，带领小组完成全年课题。", "We invite mentors to fit our participants&rsquo; projects. They come from frontier laboratories, leading companies, strategy consultancies and investment firms; some serve as project mentors, guiding a group through its year-long project."), True)}</div>
<div class="mq" aria-hidden="true"><div class="mqt">{mq}{mq}</div></div>
<div class="wrap"><a class="btn" href="faculty.html">{t("查看导师与专家", "Meet the mentors")} {ico("arrow")}</a></div></section>

<section class="light"><div class="wrap">{sh(t("Community · 社群", "Community"), t("持续扩展的企业家共同体", "A growing community of entrepreneurs"))}
<div class="hcom">{"".join(f'<figure class="rv h{i}" style="--d:{i*70}ms"><img src="assets/img/gallery/{f}" alt="{c}" loading="lazy"><figcaption>{c}</figcaption></figure>' for i, (f, c, t) in enumerate(C.GALLERY[:5]))}</div>
<a class="lnk dk" href="community.html">{t("走进 iLEAP 社群", "Explore the community")}</a></div></section>

<section class="hadm"><div class="wrap">{sh(t("Admissions · 2027 年入学", "Admissions · 2027 entry"), t("2027 年入学申请已开放", "Applications open for 2027 entry"), t("前沿科研 · 产业一线 · 实战共创", "Frontier research · Industry front line · Hands-on co-creation"), True)}
<div class="hadg">{"".join(f'<div class="rv" style="--d:{i*90}ms"><em>{k}</em><b>{v}</b></div>' for i, (k, v) in enumerate(C.ADMIT["facts"]))}</div>
<div class="hadc rv"><a class="btn lg" href="apply.html">{t("立即申请", "Apply now")} {ico("arrow")}</a><a class="lnk" href="admissions.html">{t("了解招生详情", "Admissions details")}</a></div></div></section>'''
    page("index.html", "", S["goal"], body, dark=True, cls="home")

# ════════════════ 关于 ════════════════
def brochure(cls):
    """可下载资料：招生简章（简洁版）＋招生手册（详细版），英文页注明中文版。两份 PDF 由 04_招生宣传/排版源文件/生成PDF.command 复制到 site/assets/docs/"""
    return (f'<span class="dlbs"><a class="{cls} dlb" href="assets/docs/ileap-prospectus.pdf" download="iLEAP招生简章（简洁版）.pdf">{ico("dl")}{t("招生简章（简洁版）", "Prospectus, short (Chinese)")}</a>'
            f'<a class="{cls} dlb" href="assets/docs/ileap-handbook.pdf" download="iLEAP招生手册（详细版）.pdf">{ico("dl")}{t("招生手册（详细版）", "Handbook, full (Chinese)")}</a></span>')


def dean_block():
    # 院长寄语：一封信。内容讲的是第三期，所以放在 2027 年入学页
    return f'''<section class="paper adn" id="dean"><div class="wrap adng"><div class="adnl"><div class="lab rv">{t("Dean&rsquo;s Message · 院长寄语", "Dean&rsquo;s Message")}</div><blockquote class="rv" style="--d:100ms"><span class="adnq" aria-hidden="true">“</span>{C.DEAN["quote"]}</blockquote>
<div class="adns rv" style="--d:200ms"><img src="assets/img/{C.DEAN["photo"]}" alt="{C.DEAN["name"]}" loading="lazy"><div><b>{C.DEAN["name"]}</b><span>{C.DEAN["title"]}</span></div></div></div>
<div class="adnb rv" style="--d:160ms">{"".join(f"<p>{x}</p>" for x in C.DEAN["body"])}<p class="adnsig"><span>{C.DEAN["name"]}</span></p></div></div></section>'''

def about():
    # 顶部：左下是一圈圈“旧地图”的等高线，一道弧线从中跃出，伸向右上的“新大陆”
    def contour(k):
        r = 60 + k * 50; pts = []
        for a in range(0, 360, 5):
            rr = r * (1 + .13 * math.sin(math.radians(3 * a + k * 40)) + .07 * math.sin(math.radians(5 * a + k * 70)) + .04 * math.sin(math.radians(9 * a + k * 25)))
            pts.append(f"{1010 + rr * math.cos(math.radians(a)):.0f},{700 + rr * .62 * math.sin(math.radians(a)):.0f}")
        return f'<path d="M{" L".join(pts)}Z" style="--k:{k}"/>'
    hero_svg = f'''<svg class="a2hs" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="a2g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7FCBEB" stop-opacity="0"/><stop offset=".18" stop-color="#7FCBEB"/><stop offset=".7" stop-color="#00A0D7"/><stop offset="1" stop-color="#E3F4FB"/></linearGradient></defs>
<g class="a2ct">{"".join(contour(k) for k in range(8))}</g>
<path id="a2arc" class="a2ar" d="M1010,700 C1200,700 1340,520 1480,60" stroke="url(#a2g)"/><circle class="a2dot" r="5"><animateMotion dur="9s" begin="2.4s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.62;1" calcMode="spline" keySplines=".4 0 .6 1;0 0 1 1"><mpath href="#a2arc"/></animateMotion></circle>
<circle class="a2o" cx="1010" cy="700" r="6"/></svg>'''
    hero_h = t("旧地图，<br>到不了<em>新大陆</em>。", "An old map<br>won&rsquo;t lead you<br>to a <em>new world</em>.")
    # 价值观：四个大字标题，指到哪个，右边换成它的图形和解释
    vals = "".join(f'''<div class="a2vi{" on" if i == 0 else ""}" data-i="{i}"><button class="a2vw" data-hit><i>{n}</i><b>{zh}</b></button><div class="a2vd">{glyph(k, "#7FCBEB")}{t(f"<em>{en}</em>", "")}<p>{d}</p></div></div>''' for i, (n, zh, en, k, d) in enumerate(C.VALUES))
    # 命名：三根立柱就是三个 I，一道弧线越过它们，落在 iLEAP 上
    pillars = "".join(f'''<div class="n3r" style="--k:{k}" tabindex="0"><span class="n3I" aria-hidden="true"></span><span class="n3w" aria-label="{en}">{en[1:]}</span><div class="n3t"><b>{pw}</b><small>{sub}</small><p>{d}</p></div></div>''' for k, (en, zh, pw, sub, d) in enumerate(C.III))
    # 定位：三个圆的交叠处就是 iLEAP
    ven = [(260, 168, "#00A0D7"), (170, 318, "#004687"), (350, 318, "#0072B1")]
    vlab = [(260, 96), (104, 356), (416, 356)]
    venn = f'''<svg class="a2pv" viewBox="0 0 520 490" role="img" aria-label="{t("科研、产业与创新教育的交汇处是 iLEAP", "iLEAP sits where research, industry and education meet")}">{"".join(f'<g class="a2pc{" on" if i == 0 else ""}" data-i="{i}" data-hit><circle cx="{x}" cy="{y}" r="152" fill="{c}"/><circle class="a2pr" cx="{x}" cy="{y}" r="152"/></g>' for i, (x, y, c) in enumerate(ven))}
{"".join(f'<text class="a2pt{" on" if i == 0 else ""}" data-i="{i}" x="{vlab[i][0]}" y="{vlab[i][1]}" text-anchor="middle">{zh}</text>' for i, (en, zh, sub, d) in enumerate(C.CROSS))}
<circle class="a2pk" cx="260" cy="270" r="46"/><text class="a2pn" x="260" y="277" text-anchor="middle">iLEAP</text></svg>'''
    plist = "".join(f'<div class="a2pi{" on" if i == 0 else ""}" data-i="{i}" data-hit tabindex="0"><em>{en}</em><b>{zh}<small>{sub}</small></b><p>{d}</p></div>' for i, (en, zh, sub, d) in enumerate(C.CROSS))
    # 历程：三期，每一期多接入一层资源
    hrows = "".join(f'''<button class="a2hi{" on" if i == 2 else ""}" data-i="{i}" data-hit><span class="a2hn" aria-hidden="true">0{i+1}</span><em>{p}</em><h3>{tt}</h3><img class="a2him" src="assets/img/{img}" alt="" loading="lazy"><p>{d}</p><span class="a2hk">{"".join(f'<i{" class=n" if k == i else ""}>{x}</i>' for k, x in enumerate(C.HIST_CHIPS[:i+1]))}</span></button>''' for i, (p, tt, d, img) in enumerate(C.HISTORY))
    himgs = "".join(f'<img class="{"on" if i == 2 else ""}" data-i="{i}" src="assets/img/{img}" alt="{tt}" loading="lazy">' for i, (p, tt, d, img) in enumerate(C.HISTORY))
    # 发展历程：只讲起源（用户 2026-12-07）：南科大创新创业学院携手法国巴黎 HEC 商学院共同发起，松禾资本鼎力支持；不按第一至第三期展开
    ORIG = [("brand/sustech_eic_trim.png", t("南方科技大学创新创业学院", "SUSTech School of Innovation and Entrepreneurship"), t("发起 · 强劲的科研实力", "Founder · research strength")),
            ("partners/hec.png", t("法国巴黎 HEC 商学院", "HEC Paris, France"), t("共同发起 · 顶级商学院的教育理念", "Co-founder · leading business education")),
            ("partners/gpcp.png", t("松禾资本", "Green Pine Capital Partners"), t("鼎力支持 · 逾二十年硬科技投资经验", "Supporter · 20+ years of deep-tech investing"))]
    orig = "".join(f'<li class="rv" style="--d:{180+i*110}ms"><figure><img src="assets/img/{f}" alt="{n}" loading="lazy"></figure><div><b>{n}</b><span>{d}</span></div></li>' for i, (f, n, d) in enumerate(ORIG))
    body = f'''<section class="a2hero">{hero_svg}<div class="wrap a2hw"><div class="lab rv">{t("About · 关于 iLEAP", "About")}</div><h1 class="abt1 rv" style="--d:150ms">{hero_h}</h1></div></section>
''' + subnav([("mission", t("使命", "Mission")), ("name", t("理念", "Philosophy")), ("position", t("定位", "Positioning")), ("history", t("发展历程", "Our origins"))]) + f'''
<section class="light a2m" id="mission"><div class="wrap a2mg"><div class="a2ml"><div class="lab rv">{t("Mission · 使命", "Mission")}</div><h2 class="rv" style="--d:100ms">{t("培养企业家在<br><span>科技变革时代的判断力</span>", "Developing entrepreneurs’ judgment<br><span>for an era of technological change</span>")}</h2></div>
<div class="mf a2mf" id="mf">{"".join(f"<p>{words(x)}</p>" for x in C.MISSION_TEXT)}</div></div></section>



<section class="paper a2n" id="name"><div class="wrap">{sh(t("Our Philosophy · 理念", "Our Philosophy"), t("三个 I，汇成一次 LEAP", "Three I&rsquo;s, one LEAP"), t("iLEAP 的名字里，蕴含着三个 I——洞察（Insight）、追问（Inquiry）与行动（Initiative）。在三者的反复循环中，企业家不断深化对变化的理解，锤炼自己的判断力。", "The name iLEAP holds three I&rsquo;s: Insight, Inquiry and Initiative. Moving through the three again and again, entrepreneurs deepen their understanding of change and temper their own judgment."), True)}
<div class="n3 rv"><div class="n3s"><i class="n3dot" aria-hidden="true"></i>{pillars}</div><div class="a2nr"><i aria-hidden="true">=</i>{alogo("v", "color", cls="amark", mark=True)}<p>{t("<span class=\"nwr\">三个 I 叠在一起，</span><span class=\"nwr\">就是 iLEAP 的 <b>i</b></span><br><b>LEAP</b> 是由此完成的一次创新跃迁", "Three I&rsquo;s stand together as the <b>i</b> in iLEAP<br><b>LEAP</b> is the leap they make")}</p></div></div></div></section>

<section class="light a2p" id="position"><div class="wrap">{sh(t("Where We Stand · 定位", "Where We Stand"), t("在科研、产业与<br>创新教育的交汇处", "Where research, industry<br>and innovation education meet"), "", True)}
<div class="a2pg rv" data-sw>{venn}<div class="a2pl">{plist}</div></div></div></section>

<section class="light a3o" id="history"><div class="wrap">{sh(t("Our Origins · 发展历程", "Our Origins"), t("由南科大携手<br>法国巴黎 HEC 商学院共同发起", "Founded by SUSTech<br>together with HEC Paris, France"))}
<div class="a3og"><figure class="rv"><img src="assets/img/brand/campus_wide.jpg" alt="{t("南方科技大学校园", "SUSTech campus")}" loading="lazy" width="1500" height="844"></figure>
<div class="a3ot"><p class="rv" style="--d:100ms">{t("南方科技大学创新创业学院携手法国巴黎 HEC 商学院共同发起 iLEAP 企业家培养计划，并获得松禾资本鼎力支持。项目依托南科大强劲的科研实力，融合中外顶级商学院的教育理念，借鉴松禾资本在硬科技领域逾二十年的投资经验，让前沿科学、商学教育与产业实战在这里交汇。", "The SUSTech School of Innovation and Entrepreneurship founded the iLEAP Business Leaders Program together with HEC Paris, with strong support from Green Pine Capital Partners. It draws on SUSTech&rsquo;s research strength, blends the educational thinking of leading business schools in China and abroad, and learns from Green Pine&rsquo;s more than twenty years of deep-tech investing, bringing frontier science, business education and industry practice together.")}</p>
<ul class="a3ol">{orig}</ul></div></div></div></section>'''
    page("about.html", t("关于 iLEAP", "About"), t("iLEAP 企业家培养计划的使命、理念、定位与发展历程。", "The mission, philosophy, positioning and origins of the iLEAP Business Leaders Program."), body)

TICON = ["M12 3a9 9 0 1 0 9 9M12 7.5a4.5 4.5 0 1 0 4.5 4.5M12 12l7-7M16 4.5h3.5V8",        # 判断新赛道：靶心
         "M12 2.5l8 4.5v9l-8 4.5-8-4.5v-9zM4 7l8 4.5L20 7M12 11.5v9",                    # 打造新产品：立方体
         "M5 19V9M5 9c0-3 3-4 6-4h8M15 1.5 19 5l-4 3.5M5 13c4 0 6 1 8 4",                 # 拓展新业务：分支
         "M3 20V10l5 3v-3l5 3v-3l5 3V4h3v16zM3 20h18",                                  # 升级制造力：工厂
         "M12 5a2.5 2.5 0 1 0 0 .1M5 17a2.5 2.5 0 1 0 0 .1M19 17a2.5 2.5 0 1 0 0 .1M10.5 7 6.5 15M13.5 7l4 8M7.5 17h9"]  # 建强创新力：网络
WHO6_ZH = [("业务转型", "主业增长放缓，有限的资源该用来守住基本盘，还是开拓新业务？"),
           ("技术商业化", "我们研发的新技术，怎样才能变成客户愿意买单的产品？"),
           ("营销增长", "当消费者开始用 AI 选购产品，我的品牌还能被看见吗？"),
           ("制造升级", "我们沿用多年的生产流程，哪些值得用 AI 重新设计？"),
           ("全球市场", "不打价格战，我们的产品靠什么在海外站稳脚跟？"),
           ("组织变革", "企业今天的组织方式，还能支撑下一阶段的增长吗？")]
TICON6 = [TICON[0], TICON[1], "M3 20h18M5 16l5-5 4 3 6-7M15 7h5v5", TICON[3], "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18", TICON[4]]
def lead_card():
    return f'''<div class="ldcard rv" id="lead">{doodle("chat", "hdw ldd")}<div class="ldh"><span class="ldav"><i></i><img class="ldp" src="assets/img/brand/lead.jpg" alt="{t("杨素素", "Sophie Yang")}" loading="lazy"></span><div><b>{t("杨素素", "Sophie Yang")}</b><span>{t("iLEAP 第三期项目负责人", "Program Lead, iLEAP Cohort 3")}</span></div></div>
<p class="ldq">{t("关于申请的任何问题，<span class=\"qk\">都可以<u>直接找我</u>。</span>", "If you have any questions about applying, please do not hesitate to <u>contact me</u>.")}</p>
<div class="ldc"><figure><img src="assets/img/brand/qr_consult.png" alt="{t("杨素素的微信二维码", "Sophie Yang&rsquo;s WeChat QR code")}" loading="lazy"><figcaption>{t("加我微信", "WeChat")}</figcaption></figure><div class="qrc"><p>{t("个人邮箱", "My email")}<br><a href="mailto:sophieyangsx@gmail.com">sophieyangsx@gmail.com</a></p><p>{t("项目邮箱", "Program email")}<br><a href="mailto:{S["email"]}">{S["email"]}</a></p></div></div></div>'''
def disc():
    return t('<section class="disc"><div class="wrap"><h3>免责声明</h3><p>为更好地契合学员的学习需求，南方科技大学创新创业学院可能在不经事先通知的情况下，调整本页所介绍的项目概况、导师阵容、课程体系、前沿 Lab 研学方向、实战工作坊、时间与地点等信息，包括（但不限于）课程与活动的取消、调整或重新安排，具体以教学实际安排为准。项目最新动态，请联系项目办公室或招生负责人查询。</p></div></section>', '<section class="disc"><div class="wrap"><h3>Disclaimer</h3><p>To better meet participants&rsquo; learning needs, the SUSTech School of Innovation and Entrepreneurship may, without prior notice, change the information on this page about the program, faculty and mentors, curriculum, Frontier Lab directions, hands-on workshops, schedule and locations. Changes may be of any kind, including but not limited to cancelling, adjusting or rescheduling sessions and activities; the actual teaching arrangements prevail. For the latest information, please contact the program office or the program lead.</p></div></section>')
def _arcpath(cx, cy, r0, r1, a0, a1):
    P = lambda r, a: (cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)))
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = P(r1, a0), P(r1, a1), P(r0, a1), P(r0, a0)
    return f"M{x0:.1f},{y0:.1f} A{r1},{r1} 0 0 1 {x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f} A{r0},{r0} 0 0 0 {x3:.1f},{y3:.1f}Z"
def topic_wheel():
    cx = cy = 260; segs, labs = [], []
    fills = ["#7FCBEB", "#2FA6DA", "#0090CC", "#0072B1", "#004687"]
    for i, (tp, q, g) in enumerate(C.TOPICS):
        c = -90 + i * 72; a0, a1 = c - 34, c + 34
        ix, iy = cx + 178 * math.cos(math.radians(c)), cy + 178 * math.sin(math.radians(c))
        nx, ny = cx + 246 * math.cos(math.radians(c)), cy + 246 * math.sin(math.radians(c))
        segs.append(f'<g class="seg" data-k="{i}" tabindex="-1"><path d="{_arcpath(cx, cy, 128, 228, a0, a1)}" fill="{fills[i]}"/>'
                    f'<g transform="translate({ix-17:.1f},{iy-17:.1f}) scale(1.42)"><path d="{TICON[i]}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g>'
                    f'<text x="{nx:.1f}" y="{ny+5:.1f}" text-anchor="middle">{i+1:02d}</text></g>')
    rings = "".join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="rgba(127,203,235,{o})" stroke-width="1"{d}/>' for r, o, d in [(256, .18, ' stroke-dasharray="2 6"'), (118, .3, ""), (100, .12, "")])
    core = (f'<circle cx="{cx}" cy="{cy}" r="98" fill="url(#tg)"/><circle class="pulse2" cx="{cx}" cy="{cy}" r="98" fill="none" stroke="#00A0D7" stroke-width="1.5"/>'
            f'<text class="ck" x="{cx}" y="{cy-22}" text-anchor="middle">{t("共同破题", "CO-CREATE")}</text><text class="cz" x="{cx}" y="{cy+12}" text-anchor="middle">{t("企业", "Real")}</text><text class="cz" x="{cx}" y="{cy+46}" text-anchor="middle">{t("真实课题", "Projects")}</text>')
    svg = (f'<svg class="tpw2" viewBox="0 0 520 520" role="img" aria-label="{t("真实课题方向", "Kinds of real projects")}"><defs><radialGradient id="tg" cx=".35" cy=".3"><stop offset="0" stop-color="#0090CC"/><stop offset="1" stop-color="#003A70"/></radialGradient></defs>'
           f'{rings}<g class="segs">{"".join(segs)}</g>{core}</svg>')
    items, grp = [], None
    for i, (tp, q, g) in enumerate(C.TOPICS):
        if g != grp:
            grp = g; items.append(f'<li class="tgh">{t("开拓增长空间", "Grow outward") if g == "grow" else t("夯实核心能力", "Build capability")}</li>')
        items.append(f'<li><button class="tpi{" on" if i == 0 else ""}" data-k="{i}"><i>{i+1:02d}</i><span><b>{tp}</b><em>{q}</em></span>{ico("arrow")}</button></li>')
    return f'<div class="tpx rv" data-wheel><div class="tpv">{svg}</div><ul class="tpl">{"".join(items)}</ul></div>'

# ════════════════ 研修体系 ════════════════
def bars(n): return "<b>" + "".join(f'<i{" class=on" if j == n else ""}></i>' for j in range(3)) + "</b>"

# 三层是学习方式，各用自己的名字；三个 I 是贯穿三层的能力，不与某一层一一对应
LAYER_EN = ["Curriculum", "Frontier Lab", "Co-creation"]

def chapc(n):
    name, desc, _ = C.LAYERS[n]
    return f'<div class="chc rv"><div class="cbig" aria-hidden="true">{LAYER_EN[n]}</div><span class="cno">{bars(n)}{t("第" + "一二三"[n] + "层", f"Layer {n + 1}")}</span><h2>{name}</h2><p>{desc}</p></div>'

def phd(n, label, title):
    return f'<div class="phd rv"><span class="cno">{bars(n) if n is not None else ""}{label}</span><h2>{title}</h2></div>'

def pfig(i, img=None, tag=""):
    f, k, tt, d = C.FORMATS[i]
    return f'<figure class="pfig rv"><div><img src="assets/img/{img or f}" alt="{tt}" loading="lazy"></div><figcaption>{f"<em>{tag}</em>" if tag else ""}<b>{tt}</b><span>{d}</span></figcaption></figure>'

def program():
    # 横向翻页：每一屏完整呈现一块内容
    mlist = "".join(f'<button class="mb{" on" if i == 0 else ""}" data-m="{i}" role="tab" aria-selected="{"true" if i == 0 else "false"}"><i>{i+1:02d}</i><span><b>{n}</b><em>{q}</em></span></button>' for i, (n, q, th) in enumerate(C.MODULES))
    mdets = "".join(f'''<div class="mdet" data-m="{i}"{"" if i == 0 else " hidden"} role="tabpanel"><span class="mn">{t("模块" + "一二三四五"[i], f"Module {i+1}")} · {q}</span><h3>{n}</h3><p>{C.MODULE_DETAIL[i][0]}</p>
<div class="mcols"><div><h4>{t("关键问题", "Key questions")}</h4><ol class="mq3">{"".join(f"<li>{x}</li>" for x in C.MODULE_DETAIL[i][1])}</ol></div><div><h4>{t("课程主题", "Topics")}</h4><ul class="mtp">{"".join(f"<li>{tp}</li>" for tp in th)}</ul></div></div></div>''' for i, (n, q, th) in enumerate(C.MODULES))
    # 系统课程：五个模块全部展开，按 M1–M5 由远及近排下来（时代 → 产业 → 企业），左侧色块逐级收窄、加深
    scope = t(["时代", "产业", "企业", "企业", "企业"], ["Era", "Industry", "Company", "Company", "Company"])
    mrows = "".join(f'''<li class="mrow rv{" open" if i == 0 else ""}" id="m{i+1}" style="--n:{i}"><button class="mk" aria-expanded="{"true" if i == 0 else "false"}"><span><b>M{i+1}</b><em>{scope[i]}</em></span></button>
<div class="mrt">{doodle(f"m{i+1}", "hdw")}<h3>{n}</h3><span>{q}</span><p>{C.MODULE_DETAIL[i][0]}</p></div>
<div class="mrq"><h4>{t("关键问题", "Key questions")}</h4><ol>{"".join(f"<li>{x}</li>" for x in C.MODULE_DETAIL[i][1])}</ol></div>
<div class="mrp"><h4>{t("课程主题", "Topics")}</h4><ul>{"".join(f"<li>{tp}</li>" for tp in th)}</ul></div></li>''' for i, (n, q, th) in enumerate(C.MODULES))
    rows = "".join(f'''<button class="arow rv" data-go="{k+1}" style="--d:{k*120}ms;--k:{k}"><div class="aI"><span>{LAYER_EN[k]}</span><small>{t("第" + "一二三"[k] + "层", f"Layer {k+1}")}</small></div>
<div class="anm"><b>{C.LAYERS[k][0]}</b><p>{C.LAYER_SHORT[k]}</p></div><div class="apw"><b>{pw}</b><small>{sub}</small>{ico("arrow")}</div></button>''' for k, (pw, sub) in enumerate(t([("构建框架", "判断框架"), ("深入前沿", "理解力与判断力"), ("共创破题", "真实课题与工作坊")], [("Framework", "decision-making"), ("Frontier", "insight, judgment"), ("Practice", "projects, workshops")])))
    # 总览图：问题在中心，知识为它而来。一颗发光的“真问题”居中，课程、前沿、工作坊、导师与同伴在轨道上环绕，光点不断流向中心；与首页“破晓微光”的星球轨道同一套视觉
    OX = [(500, 125, "t", 1, t("第一层", "Layer 1"), C.LAYERS[0][0], t("从时代大势到关键抉择", "From the big picture to key choices")),
          (752, 308, "r1", 2, t("第二层", "Layer 2"), t("前沿 Lab 研学", "Frontier Lab"), t("对前沿领域的理解力与判断力", "Insight and judgment on the frontier")),
          (656, 604, "r2", 4, t("第三层", "Layer 3"), t("实战工作坊", "Workshops"), t("把方法用进企业现场", "Methods put to work in your company")),
          (344, 604, "l2", "community.html", t("同伴", "Peers"), t("跨行业企业家", "Cross-industry peers"), t("彼此追问，互为顾问", "Questioning and advising each other")),
          (248, 308, "l1", "faculty.html", t("导师", "Mentors"), t("导师与专家", "Mentors and experts"), t("科学家、企业家与学者同行", "Scientists, business leaders and scholars"))]
    oxdots = "".join(f'<line class="oxs" x1="{x}" y1="{y}" x2="500" y2="390"/><circle class="oxd{" k" if k < 3 else ""}" cx="{x}" cy="{y}" r="{9 if k < 3 else 7}"/><circle class="oxp" r="3.2"><animateMotion dur="{3.2 + k*.35:.2f}s" begin="{k*.6:.1f}s" repeatCount="indefinite" path="M{x},{y} L500,390"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.7;1" dur="{3.2 + k*.35:.2f}s" begin="{k*.6:.1f}s" repeatCount="indefinite"/></circle>' for k, (x, y, *_r) in enumerate(OX))
    oxlabs = "".join((f'<button class="oxl {c}" data-go="{go}">' if isinstance(go, int) else f'<a class="oxl {c}" href="{go}">') + f'<em>{tag}</em><b>{nm}</b><span>{sub}</span>' + ("</button>" if isinstance(go, int) else "</a>") for x, y, c, go, tag, nm, sub in OX)
    OQ6 = [x[0] for x in WHO6_ZH]  # 与入学页“适合谁”六类抉择同步
    oqs = esc(json.dumps(OQ6 if C is CZ else [x[0] for x in C.TOPICS], ensure_ascii=False))
    arch = f"""<div class="orx rv" style="--d:200ms"><svg class="orxs" viewBox="0 0 1000 800" aria-hidden="true"><defs><radialGradient id="oxg" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#7FD8F7"/><stop offset=".45" stop-color="#00A0D7"/><stop offset="1" stop-color="#004687"/></radialGradient><radialGradient id="oxh"><stop offset=".55" stop-color="#4FC4EE" stop-opacity=".5"/><stop offset="1" stop-color="#4FC4EE" stop-opacity="0"/></radialGradient></defs>
<circle class="oxr f" cx="500" cy="390" r="350"/><circle class="oxr" cx="500" cy="390" r="265"/><circle class="oxr f" cx="500" cy="390" r="190"/>
<g><circle class="oxm" cx="850" cy="390" r="3"/><circle class="oxm" cx="230" cy="170" r="2.2"/><animateTransform attributeName="transform" type="rotate" from="0 500 390" to="360 500 390" dur="80s" repeatCount="indefinite"/></g>
<g><circle class="oxm" cx="310" cy="390" r="2.6"/><animateTransform attributeName="transform" type="rotate" from="360 500 390" to="0 500 390" dur="46s" repeatCount="indefinite"/></g>
{oxdots}<circle cx="500" cy="390" r="215" fill="url(#oxh)"/><circle class="oxball" cx="500" cy="390" r="142" fill="url(#oxg)"/></svg><video class="oxv" muted loop playsinline preload="none" poster="assets/video/core-orb.jpg" data-src="assets/video/core-orb.mp4?v=1" aria-hidden="true"></video>
<button class="oxc" data-go="3"><em>{t("真问题", "A real question")}</em><b class="oq" data-q="{oqs}">{C.TOPICS[0][0]}</b></button>
{oxlabs}</div>
<div class="oxo rv" style="--d:500ms"><div><em>{t("个人", "Individual")}</em><b>{t("定义问题", "Defining the question")}</b><span>{t("每位企业家分享问题发生的变化", "Each entrepreneur shares how the question has changed")}</span></div><div><em>{t("小组", "Group")}</em><b>{t("iLEAP 企业创新成果路演会", "iLEAP Innovation Showcase")}</b><span>{t("小组发布课题成果", "Groups present their projects")}</span></div></div>"""
    steps = "".join(f'<li class="rv" style="--d:{i*100}ms"><i>0{i+1}</i><div><b>{tt}</b><p>{d}</p></div></li>' for i, (tt, d) in enumerate(C.LAB_STEPS))
    labs6 = "".join(f'<a href="lab-{k}.html" class="rv" style="--d:{j*60}ms"><img src="assets/img/lab/{k}.jpg?v=6" alt="" loading="lazy"><span><i>{j+1:02d}</i>{n}</span></a>' for j, (k, n, e, d) in enumerate(C.LABS))
    wks = "".join(f'<a class="wk rv" href="workshop-{C.WORKSHOP_KEYS[i]}.html" style="--d:{i*60}ms"><div><img src="assets/img/{f}" alt="{n}" loading="lazy"></div><div class="wcap"><i>{i+1:02d}</i><b>{n}</b><p>{d}</p><span class="lmore">{t("了解详情", "Learn more")} {ico("arrow")}</span></div></a>' for i, (f, n, d) in enumerate(C.WORKSHOPS))
    jour = "".join(f'<li class="rv" style="--d:{i*120}ms"><i>0{i+1}</i><b>{tt}</b><p>{d}</p></li>' for i, (tt, d) in enumerate(C.JOURNEY))
    L3 = t("第三层 · 实战共创", "Layer 3 · Co-creation")
    panels = [
      ("system", "dark sysx", t("总览", "Overview"), f'''<div class="sysbg" aria-hidden="true"></div><div class="wrap pin sysg"><div class="sysl"><div class="lab rv">{t("Program · 研修体系", "Program")}</div><h1 class="rv" style="--d:100ms">{t("以问题为中心", "Centered on the question")}</h1>
<p class="rv" style="--d:200ms">{t("每位企业家带着一个真问题入学，每个小组共创一个课题。问题需要什么，就调用什么：系统课程的判断框架，前沿 Lab 研学的一线判断，实战工作坊的方法，以及导师与跨行业同伴。一年里，问题被不断重新提出。", "Every entrepreneur arrives with a real question; every group co-creates one project. The question calls on what it needs: the judgment framework of the course modules, front-line judgment from Frontier Lab, methods from the workshops, and mentors and cross-industry peers. Through the year it is asked again and again.")}</p>
<div class="s3 rv" style="--d:260ms"><ul aria-hidden="true">{"".join(f"<li><i></i>{x}</li>" for x in t(["发现问题", "形成判断", "检验判断"], ["Find the question", "Form a judgment", "Test the judgment"]))}</ul><span>{t("洞察、追问、行动，贯穿全年", "Insight, Inquiry, Initiative, all year")}</span></div>
<button class="dgo rv" data-go="1" style="--d:300ms"><span>{t("向下逐层了解", "Scroll through each layer")}</span> {ico("arrow")}</button></div><div class="sysr">{arch}</div></div>'''),
      ("core", "light", t("系统课程", "Course modules"), f'''<div class="wrap pin mseq"><div class="mhead"><div>{chapc(0)}</div>{pfig(0)}</div>
<ol class="mrows">{mrows}</ol>
<div class="mend rv"><i aria-hidden="true"></i><b>{t("企业关键抉择", "Company key decisions")}</b><span>{t("五个模块由远及近，最后落到企业自己的决策上", "Five modules, from the big picture down to your own decisions")}</span></div>
</div>'''),
      ("lab", "dark flx", t("Lab 研学", "Frontier Lab"), f"""<div class="wrap pin flx-top"><div class="flx-head"><div>{chapc(1)}</div>
<ol class="flx-path rv" style="--d:150ms">{"".join(f'<li style="--j:{i}"><i>0{i+1}</i><b>{tt}</b><p>{d}</p></li>' for i, (tt, d) in enumerate(C.LAB_STEPS))}</ol></div></div>
<div class="flx-rail rv" data-flx>{"".join(f'<div class="flx-p{" on" if j == 0 else ""}" data-k="{j}" tabindex="0"><div class="flx-m"><img src="assets/img/lab/{k}.jpg?v=6" alt="{n}" loading="lazy"><video muted loop playsinline preload="none" aria-hidden="true" {"data-src" if j == 0 else "data-vsrc"}="assets/video/lab-{k}-card.mp4?v=7"></video></div><div class="flx-t"><span class="flx-n">{j+1:02d}</span><b class="flx-v">{n}</b><div class="flx-c"><em>{LABWORD[k]}</em><h3>{n}</h3><span>{e}</span><p>{d}</p><a class="lnk" href="lab-{k}.html">{t("了解这个方向", "Explore this direction")}</a></div></div></div>' for j, (k, n, e, d) in enumerate(C.LABS))}</div>
<div class="wrap flx-foot"><p class="note">{t("研学方向结合南科大优势学科、湾区产业与学员企业需求设置。", "Directions are set according to SUSTech&rsquo;s research strengths, Bay Area industry and participants&rsquo; needs.")}</p><a class="lnk" href="lab.html">{t("了解前沿 Lab 研学", "More about Frontier Lab")}</a></div>"""),
      ("project", "light cjx", t("课题共创", "Group project"), f"""<div class="wrap pin"><div class="cjx-head"><div class="chc rv"><div class="cbig" aria-hidden="true">{LAYER_EN[2]}</div><span class="cno">{bars(2)}{t("第三层 · 实战共创", "Layer 3 · Hands-on co-creation")}</span>
<h2>{t("带着企业真问题来，<br>跨行业小组共同破题", "Bring a real problem.<br>Crack it together, across industries.")}</h2><p>{t("跨行业小组从组员的真问题中选定一个课题，全年持续打磨，经过方案质询，在结业时的企业创新成果路演会上公开发布。", "Each cross-industry group chooses one project from its members&rsquo; real questions, refines it all year, defends it under challenge, and presents it publicly at the iLEAP Innovation Showcase at completion.")}</p><p class="peerq in">{S["peers"]}</p></div></div>
<div class="cjx-line" data-cjx><i class="cjx-sp" aria-hidden="true"><i></i><u></u></i>
<div class="cjx-s rv"><div class="cjx-a"><span class="cjx-no" aria-hidden="true">01</span><h3>{C.JOURNEY[0][0]}</h3><p>{C.JOURNEY[0][1]}</p></div>
<div class="cjx-b"><figure class="cjx-ph"><img src="assets/img/gallery/课堂_小组讨论.jpg" alt="{t("往期学员小组研讨", "A past cohort in group discussion")}" loading="lazy" width="1280" height="853"></figure></div></div>
<div class="cjx-s rv"><div class="cjx-a"><span class="cjx-no" aria-hidden="true">02</span><h3>{C.JOURNEY[1][0]}</h3><p>{C.JOURNEY[1][1]}</p></div>
<div class="cjx-b"><ul class="cjx-tp">{"".join(f'<li style="--j:{i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="{(TICON6 if C is CZ else TICON)[i]}"/></svg><div><b>{tp}</b><span>{q}</span></div></li>' for i, (tp, q) in enumerate(WHO6_ZH if C is CZ else [(a, b) for a, b, g in C.TOPICS]))}</ul></div></div>
<div class="cjx-s rv"><div class="cjx-a"><span class="cjx-no" aria-hidden="true">03</span><h3>{C.JOURNEY[2][0]}</h3><p>{C.JOURNEY[2][1]}</p></div>
<div class="cjx-b"><svg class="cjx-fl" viewBox="0 0 540 250" role="img" aria-label="{t("系统课程、前沿 Lab 研学与实战工作坊汇入课题方案", "Curriculum, Frontier Lab and workshops feed into the project plan")}"><defs><linearGradient id="cjf" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="410" y2="0"><stop offset="0" stop-color="#7FCBEB"/><stop offset="1" stop-color="#004687"/></linearGradient></defs>
{"".join(f'<g class="cjx-lk" data-go="{go}" tabindex="0" role="link"><text class="tg" x="0" y="{y-14}">{tag}</text><text class="nm" x="0" y="{y+10}">{nm}</text></g><path class="fw" d="M178,{y} C290,{y} 290,125 400,125"/>' for go, tag, nm, y in [(1, t("第一层", "Layer 1"), C.LAYERS[0][0], 40), (2, t("第二层", "Layer 2"), t("前沿 Lab 研学", "Frontier Lab"), 125), (4, t("第三层", "Layer 3"), t("实战工作坊", "Workshops"), 210)])}
<circle cx="412" cy="125" r="22" fill="#00A0D7" opacity=".14"/><circle cx="412" cy="125" r="10" fill="#004687"/><text class="hd" x="444" y="132">{t("课题方案", "Plan")}</text></svg>
<p class="cjx-cap">{t("方案质询与答辩　·　导师现场把关", "Challenge and defense · Reviewed by mentors")}</p></div></div>
<div class="cjx-s rv"><div class="cjx-a"><span class="cjx-no" aria-hidden="true">04</span><h3>{C.JOURNEY[3][0]}</h3><p>{C.JOURNEY[3][1]}</p></div>
<div class="cjx-b"><div class="cjx-ev"><em>{t("全年收官", "Year finale")}</em><b>{t("iLEAP 企业创新成果路演会", "iLEAP Innovation Showcase")}</b></div>
<svg class="cjx-fl out" viewBox="0 0 540 250" role="img" aria-label="{t("课题成果向各界发布", "Projects presented to a wide audience")}">{"".join(f'<path class="fw" d="M52,125 C200,125 200,{22+k*41} 330,{22+k*41}"/><circle cx="336" cy="{22+k*41}" r="4" fill="#00A0D7"/><text class="nm" x="354" y="{29+k*41}">{x}</text>' for k, x in enumerate(t(["科学家", "企业家", "产业专家", "投资人", "南科大师生", "合作机构"], ["Scientists", "Entrepreneurs", "Industry experts", "Investors", "SUSTech community", "Partners"])))}
<circle cx="40" cy="125" r="22" fill="#00A0D7" opacity=".14"/><circle cx="40" cy="125" r="10" fill="#004687"/></svg>
<div class="cjx-two"><div><em>{t("小组", "Group")}</em><b>{t("课题成果发布", "Project presentations")}</b><p>{t("各科技方向的科学家、投资人与产业专家现场点评", "Live feedback from scientists, investors and industry experts")}</p></div><div><em>{t("个人", "Individual")}</em><b>{t("定义问题", "Defining the question")}</b><p>{t("每位企业家分享自己带来的问题在这一年里发生的变化，把所得带回本企业的关键抉择", "Each entrepreneur shares how the question they brought has changed over the year, and takes that back to their own company&rsquo;s decisions")}</p></div></div></div></div>
</div><p class="note">{t("企业信息的保密是同学之间的君子协定：分享课题前，请先对企业信息做脱敏处理；对外发布的课题成果，须事先经课题企业确认和授权。", "Confidentiality rests on trust among classmates, a gentlemen&rsquo;s agreement: please de-identify company information before sharing it, and any project results released externally must first be confirmed and authorized by the company.")}</p></div>"""),
      ("workshops", "paper wbx", t("实战工作坊", "Workshops"), f"""<div class="wrap pin"><div class="wbx-head"><div class="chc rv"><div class="cbig" aria-hidden="true">Workshops</div><span class="cno">{bars(2)}{L3}</span>
<h2>{t("实战工作坊：<br>把方法带进真实场景", "Workshops: methods,<br>applied to real situations")}</h2></div></div>
<div class="wbx-g">{"".join(f'<a class="wbx-c rv" href="workshop-{C.WORKSHOP_KEYS[i]}.html" style="--d:{i*60}ms"><figure><img src="assets/img/{f}" alt="{n}" loading="lazy"></figure><div><i>{i+1:02d}</i><b>{n}</b><p>{d}</p><span class="lmore">{t("了解详情", "Learn more")} {ico("arrow")}</span></div></a>' for i, (f, n, d) in enumerate(C.WORKSHOPS))}</div>
<p class="note wnote">{C.WORKSHOP_NOTE}</p></div>"""),
    ]
    N = len(panels)
    tabs = "".join(f'<button role="tab" data-go="{i}"{" class=on" if i == 0 else ""} aria-selected="{"true" if i == 0 else "false"}" aria-controls="{pid}">{lab}</button>' for i, (pid, cls, lab, html) in enumerate(panels))
    track = "".join(f'<section class="dp {cls}" id="{pid}" role="group" aria-roledescription="{t("页", "slide")}" aria-label="{i+1} / {N}">{html}</section>' for i, (pid, cls, lab, html) in enumerate(panels))
    body = f'''<div class="deck" id="deck" aria-roledescription="carousel" aria-label="{t("研修体系", "Program")}"><div class="dbar"><div class="wrap dbi"><div class="dtabs" role="tablist">{tabs}</div>
<div class="dctl"><span class="dcount"><b>01</b> / {N:02d}</span><button class="dprev" aria-label="{t("上一页", "Previous")}" disabled>{ico("arrow")}</button><button class="dnext" aria-label="{t("下一页", "Next")}">{ico("arrow")}</button></div></div><i class="dprog"><i></i></i></div>
<div class="dtrack" tabindex="-1">{track}</div></div>''' + disc()
    page("program.html", t("研修体系", "Program"), t("iLEAP 研修体系：系统课程、前沿 Lab 研学与实战共创。", "The iLEAP program: course modules, Frontier Lab study and hands-on co-creation."), body, cls="pdeck")


WKV = {"ai": "network", "scene": "ripple", "product": "launch", "marketing": "ripple", "strategy": "layers", "transfer": "matrix", "global": "bridge"}
def workshop_detail(i, k):
    f, n, d = C.WORKSHOPS[i]; D = C.WORKSHOP_DETAIL[k]; N = len(C.WORKSHOPS)
    alt_name = (CE if L == "zh" else CZ).WORKSHOPS[i][1]
    code = f"W{i+1:02d}"
    chips = "".join(f'<li style="--d:{j*0.6}s"><i></i>{a}</li>' for j, (a, b) in enumerate(D["how"]))
    why = "".join(f'<li class="rv" style="--d:{j*120}ms"><span class="wn">0{j+1}</span><div><b>{a}</b><p>{b}</p></div></li>' for j, (a, b) in enumerate(D["why"]))
    how = "".join(f'<li class="rv" style="--d:{j*160}ms"><span class="fn"><i></i>0{j+1}</span><b>{a}</b><p>{b}</p></li>' for j, (a, b) in enumerate(D["how"]))
    ask = "".join(f'<li><em>Q{j+1}</em><span class="tq">{q}</span></li>' for j, q in enumerate(D["ask"]))
    pt = D["partner"]
    partner = f'<section class="wkpart"><div class="wrap"><div class="wkpc rv"><em>{pt[0]}</em><b>{pt[1]}</b><p>{pt[2]}</p></div></div></section>' if pt else ""
    others = "".join(f'<a href="workshop-{C.WORKSHOP_KEYS[j]}.html" class="wko rv" style="--d:{(j%3)*80}ms"><div><img src="assets/img/{f2}" alt="" loading="lazy"><i>W{j+1:02d}</i></div><span><b>{n2}</b>{ico("arrow")}</span></a>' for j, (f2, n2, d2) in enumerate(C.WORKSHOPS) if j != i)
    ARW = '<svg class="wba" viewBox="0 0 84 26" aria-hidden="true"><path pathLength="1" d="M3 15 C 22 3, 44 24, 76 11"/><path pathLength="1" d="M64 3 L78 11 L66 21"/></svg>'
    if L == "zh" and n.endswith("工作坊"): h1 = f'{n[:-3]}<span class="hl">工作坊</span>'
    elif L != "zh" and " " in n: h1 = f'{n.rsplit(" ", 1)[0]} <span class="hl">{n.rsplit(" ", 1)[1]}</span>'
    else: h1 = f'<span class="hl">{n}</span>'
    why = "".join(f'<li class="rv" style="--d:{j*120}ms"><span class="wn">0{j+1}</span><div><b><span class="hl">{a}</span></b><p>{b}</p></div></li>' for j, (a, b) in enumerate(D["why"]))
    # 每个工作坊的“怎样进行”各有一种图式，和它的白模讲同一件事：
    # ai 把一块装进去｜scene 三个场景取景框｜product 从粗到精｜marketing 漏斗｜strategy 分岔再收拢｜transfer 两岸一桥｜global 一条航线
    LBL = {"scene": "SCENE", "product": "STAGE", "global": "PORT"}.get(k, "STEP")
    TAG = {"transfer": [t("科研团队", "Research team"), t("合作方式", "Partnership"), t("企业", "Company")]}.get(k, ["", "", ""])
    how = "".join(f'<li class="rv" style="--d:{j*180}ms"{(f" data-tag={chr(34)}{TAG[j]}{chr(34)}") if TAG[j] else ""}><i class="dot" aria-hidden="true"></i><em>{LBL} 0{j+1}</em><b>{a}</b><p>{b}</p></li>' for j, (a, b) in enumerate(D["how"]))
    DECO = {"strategy": '<svg class="wfd" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path class="alt" pathLength="1" d="M200 45 C 340 45, 360 10, 600 10 S 860 45, 1000 45"/><path class="alt" pathLength="1" d="M200 45 C 340 45, 360 80, 600 80 S 860 45, 1000 45"/><path pathLength="1" d="M200 45 L1000 45"/></svg><div class="wfn" aria-hidden="true"><i></i><i class="tri"></i><i class="on"></i></div>',
            "global": '<svg class="wfd" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M200 95 Q 600 70 1000 15"/></svg><div class="wfn" aria-hidden="true"><i></i><i></i><i class="on"></i></div>'}.get(k, "")
    how = f'</ol><div class="wfx wfx-{k} rv">{DECO}</div><ol class="wbfl wf-{k}">{how}'
    how = how  # 前面的空 <ol> 由下方替换去掉
    ask = "".join(f'<li class="rv" style="--d:{j*140}ms"><em>Q{j+1}</em><span>{q}</span></li>' for j, q in enumerate(D["ask"]))
    partner = f'<section class="wbpt"><div class="wrap"><div class="wbpc rv"><em>{pt[0]}</em><b>{pt[1]}</b><p>{pt[2]}</p></div></div></section>' if pt else ""
    whysec = f'<section class="wbw"><div class="wrap wkwg"><div>{sh(t("Why · 为什么需要", "Why it matters"), t("为什么要有<br>这个工作坊", "Why this<br>workshop"))}</div><ol class="wbwl">{why}</ol></div></section>'
    howsec = f"""<section class="wbf" id="how"><div class="wrap">{sh(t("How · 工作坊方式", "How it works"), t("工作坊怎样进行", "How the workshop runs"))}{how[5:]}</ol></div></section>"""
    close = ""; lead = D["lead"]
    sheet = ""; hcls = ""; crumb2 = ""; kick = ""; dda = ""
    ST = D.get("story")
    if ST:
        hcls = " big"
        DA = '<svg class="dd dd-a" viewBox="0 0 160 110" aria-hidden="true"><path pathLength="1" d="M8 20 C 40 4, 86 6, 110 40 C 122 58, 118 76, 132 92"/><path pathLength="1" d="M110 88 L134 95 L139 70"/></svg><svg class="dd dd-s" viewBox="0 0 60 34" aria-hidden="true"><path pathLength="1" d="M10 30 L2 14"/><path pathLength="1" d="M28 22 L28 2"/><path pathLength="1" d="M46 30 L56 14"/></svg>'
        dda = DA
        DB = '<svg class="dd dd-b" viewBox="0 0 60 70" aria-hidden="true"><path pathLength="1" d="M30 4 C 10 18, 50 30, 28 46 C 22 52, 28 58, 30 64"/><path pathLength="1" d="M17 53 L30 66 L44 55"/></svg>'
        DC = '<svg class="dd dd-c" viewBox="0 0 60 60" aria-hidden="true"><path pathLength="1" d="M30 6 C 12 6, 4 20, 6 34 C 8 50, 24 56, 38 52 C 52 48, 58 34, 52 20 C 48 10, 36 4, 24 8"/></svg>'
        DR = '<svg class="dd dd-r" viewBox="0 0 100 60" aria-hidden="true"><path pathLength="1" d="M4 44 C 24 10, 60 8, 88 26"/><path pathLength="1" d="M70 15 L90 27 L74 43"/></svg>'
        DU = '<svg class="dd dd-u" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 14 C 80 4, 160 20, 240 10 S 360 6, 396 14"/></svg>'
        kick = f'<p class="wbk rv" style="--d:60ms"><span>{ST["hook"][0]}</span>{" " if L != "zh" else ""}<span>{ST["hook"][1]}</span></p>'
        pains = "".join(f'<li class="rv" style="--d:{j*220}ms"><span>{q}</span></li>' for j, q in enumerate(ST["pains"]))
        whysec = f'<section class="wbs"><div class="wrap"><h2 class="rv">{ST["pain_h"]}</h2><ol class="wbsl">{pains}</ol><p class="wbst rv" style="--d:300ms">{DB}{ST["turn"][0]}<br><span class="hl">{ST["turn"][1]}</span></p></div></section>'
        CIR = '<svg viewBox="0 0 120 56" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M14 30 C 10 12, 44 4, 70 6 C 98 8, 114 18, 108 32 C 102 48, 60 54, 34 48 C 14 44, 8 34, 20 22"/></svg>'
        rows = "".join("<tr>" + f"<th>{r[0]}</th>" + "".join(f"<td>{x}</td>" for x in r[1:4]) + f'<td class="v{" on" if j == 0 else ""}"><b>{r[4]}</b>{CIR if j == 0 else ""}</td></tr>' for j, r in enumerate(ST["sheet_rows"]))
        sheet = f'<section class="wsh"><div class="wrap wshg"><div class="wsht">{sh(ST["sheet_lab"], ST["sheet_h"])}<p class="rv" style="--d:150ms">{ST["sheet_p"]}</p></div><div class="wshp rv" style="--d:200ms"><table><thead><tr>{"".join(f"<th>{c}</th>" for c in ST["sheet_cols"])}</tr></thead><tbody>{rows}</tbody></table><p class="wshn">{ST["sheet_note"]}</p></div></div></section>'
        lead = ST["lead"]
        steps = "".join(f'<li class="rv{" on" if j == 0 else ""}" style="--d:{j*150}ms" data-i="{j}" tabindex="0" role="button"><em>{j+1}{DC}</em><div><b>{a}</b><p>{b}</p></div></li>' for j, (a, b) in enumerate(D["how"]))
        note = f'<p class="wshn">{ST["sheet_note"]}</p>'
        pg1 = f'<div class="wpg on" data-i="0"><h4>{ST["p1"]}</h4><ol class="wcq">{"".join(f"<li>{q}</li>" for q in ST["case"])}</ol>{note}</div>'
        pg2 = f'<div class="wpg" data-i="1"><h4>{ST["p2"]}</h4><table><thead><tr>{"".join(f"<th>{c}</th>" for c in ST["sheet_cols"])}</tr></thead><tbody>{rows}</tbody></table>{note}</div>'
        pg3 = f'<div class="wpg" data-i="2"><h4>{ST["p3"]}</h4><ol class="wcr">{"".join(f"<li><b>{r[0]}</b><span>{r[4]}</span></li>" for r in ST["sheet_rows"])}</ol>{note}</div>'
        nav = f'<div class="wcbn"><button type="button" data-d="-1" aria-label="{t("上一页", "Previous page")}">{ico("arrow")}</button><span><b>1</b> / 3</span><button type="button" data-d="1" aria-label="{t("下一页", "Next page")}">{ico("arrow")}</button></div>'
        howsec = f'<section class="wsh" id="how"><div class="wrap">{sh(ST["how_lab"], t("工作坊怎样进行", "How the workshop runs"))}<div class="wshg"><ol class="wsts">{steps}</ol><div class="wcb rv" style="--d:200ms">{DR}<div class="wshp">{pg1}{pg2}{pg3}</div>{nav}</div></div></div></section>'
        close = f'<section class="wbc"><div class="wrap"><p class="wbk rv">{ST["hook"][0]}{" " if L != "zh" else ""}{ST["hook"][1]}</p><h2 class="rv" style="--d:120ms"><span>{ST["close_h"]}{DU}</span></h2><a class="btn lg rv" style="--d:240ms" href="admissions.html">{t("2027 年入学", "Apply for 2027 entry")} {ico("arrow")}</a></div></section>'
    body = f"""<section class="wbh{hcls}"><div class="wrap wbhg">
<div class="wbht"><div class="lab rv">{t("实战工作坊", "Workshops")} · {code} / W{N:02d}</div>{kick}<h1 class="rv" style="--d:160ms">{h1}</h1><p class="rv" style="--d:260ms">{lead}</p>
<div class="wkcta rv" style="--d:320ms"><a class="btn" href="admissions.html">{t("2027 年入学", "Apply for 2027 entry")} {ico("arrow")}</a><a class="lnk" href="#how">{t("工作坊怎样进行", "How it works")}</a></div></div>
<div class="wbv rv" style="--d:200ms"><span class="wbno" aria-hidden="true">{code}</span><figure class="wbp"><img src="assets/img/{f}" alt="{n}"></figure>{dda}</div></div></section>
{partner}{whysec}
{howsec}
<section class="wbq"><div class="wrap">{sh(t("Take home · 带着问题来", "Take home"), t("工作坊结束时，<br>你可以更有依据地回答", "By the end, you can answer<br>these with more confidence"))}<ol class="wbql">{ask}</ol><p class="wbnote">{C.WORKSHOP_NOTE}</p></div></section>{close}
<section class="paper wbm"><div class="wrap">{sh(t("More · 更多工作坊", "More"), t("其他实战工作坊", "Other workshops"))}<div class="wkog">{others}</div></div></section>"""
    page(f"workshop-{k}.html", n, f"{n}｜{d}" if L == "zh" else f"{n} | {d}", body, dark=False, cls=f"wkx wk-{k}")

def workshops():
    for i, k in enumerate(C.WORKSHOP_KEYS): workshop_detail(i, k)

# ════════════════ 前沿 Lab ════════════════
def lab():
    N = len(C.LABS)
    items = "".join(f'''<a class="lsi{" on" if i == 0 else ""}" data-i="{i}" href="lab-{k}.html"><span class="lsn">{i+1:02d}</span><img class="lsth" src="assets/img/lab/{k}.jpg?v=6" alt="" loading="lazy"><span class="lst"><b>{n}</b><em>{e}</em><small>{d}</small></span>{ico("arrow")}</a>''' for i, (k, n, e, d) in enumerate(C.LABS))
    imgs = "".join(f'<span class="lsp{" on" if i == 0 else ""}" data-i="{i}"><img src="assets/img/lab/{k}.jpg?v=6" alt="{n}" loading="lazy"><video muted loop playsinline preload="none" aria-hidden="true" {"data-src" if i == 0 else "data-vsrc"}="assets/video/lab-{k}-card.mp4?v=7"></video></span>' for i, (k, n, e, d) in enumerate(C.LABS))
    steps = "".join(f'<li class="rv" style="--d:{i*160}ms"><span class="fn"><i></i>0{i+1}</span><b>{tt}</b><p>{d}</p></li>' for i, (tt, d) in enumerate(C.LAB_STEPS))
    body = phero(t("Frontier Lab · 前沿 Lab 研学", "Frontier Lab"), t("领军科学家<br class=\"mbr\">与产业专家带领，<br>深入前沿领域", "Led by leading scientists and industry experts,<br>into frontier fields"), t("前沿 Lab 是以一个前沿领域为单元的研学模块。领军科学家与产业专家共同带领，从技术原理一路看到产业链和企业现场，形成对这个领域的理解力与判断力。", "Each Frontier Lab is a study unit built around one frontier field. Scientists and industry experts lead it together, from the underlying technology through the industry chain to the companies themselves, building understanding of the field and judgment about it."), "lab/robot.jpg?v=6", "matrix") + f"""
<section class="light wkhow"><div class="wrap">{sh(t("Method · 研学方式", "Method"), t("从科研源头，<br>沿产业链走到商业判断", "From the lab, along the chain,<br>to a business judgment"))}<div class="wkflow"><div class="fline"><i></i></div><ol>{steps}</ol></div></div></section>
<section class="lsx" id="directions"><div class="wrap">{sh(t("Directions · 研学方向", "Directions"), t("前沿方向", "Frontier directions"), t("研学方向结合南科大优势学科、湾区产业与学员企业需求设置，以正式发布为准。选择一个方向，看它与你的企业有什么关系。", "Directions are set according to SUSTech&rsquo;s research strengths, Bay Area industry and participants&rsquo; needs; the official announcement prevails. Choose one to see what it means for your business."), True)}
<div class="lsg"><div class="lsl">{items}</div><div class="lsv" aria-hidden="true"><div class="lsf">{imgs}<i class="lxscan"></i></div><span class="hud a"></span><span class="hud b"></span><span class="hud c"></span><span class="hud d"></span><div class="lsc"><b>01</b> / {N:02d}</div></div></div></div></section>"""
    page("lab.html", t("前沿 Lab 研学", "Frontier Lab"), t("iLEAP 前沿 Lab：以前沿领域为单元，科学家与产业专家带领，形成对领域的理解力与判断力。", "iLEAP Frontier Lab: study units built around frontier fields, led by scientists and industry experts."), body)

LABV = {"ai": "network", "chip": "matrix", "robot": "layers", "bio": "ripple", "energy": "launch", "space": "bridge"}
LABWORD = {"ai": "AI", "chip": "CHIPS", "robot": "ROBOTICS", "bio": "BIO", "energy": "ENERGY", "space": "SPACE"}
def lab_detail(i, k, n, e, d):
    D = C.LAB_DETAIL[k]; N = len(C.LABS)
    alt = (CE if L == "zh" else CZ).LABS[i][1]
    sig = "".join(f'<li style="--d:{j*0.7}s"><i></i>{a}</li>' for j, (a, b) in enumerate(D["why"]))
    why = "".join(f'<article class="lxw rv" style="--d:{j*120}ms"><span class="lxn">0{j+1}</span><div class="lxbar"><i></i></div><h3>{a}</h3><p>{b}</p></article>' for j, (a, b) in enumerate(D["why"]))
    GK = ["net", "dots", "lines", "ticks"]
    tech = "".join(f'<article class="lxk rv" style="--d:{(j%2)*120 + (j//2)*80}ms"><div class="lxkg">{glyph(GK[j % 4], "#00A0D7")}</div><span class="lxki">T{j+1:02d}</span><h3>{a}</h3><p>{b}</p></article>' for j, (a, b) in enumerate(D["tech"]))
    see = "".join(f'<li class="lxs"><span class="lxsd"><i></i></span><div><em>0{j+1} · {C.LAB_STEPS[j][0]}</em><p>{x}</p></div></li>' for j, x in enumerate(D["see"]))
    tabs = "".join(f'<button class="lxt{" on" if j == 0 else ""}" data-i="{j}" role="tab" aria-selected="{"true" if j == 0 else "false"}"><span>0{j+1}</span>{a}</button>' for j, (a, q) in enumerate(D["fit"]))
    qs = "".join(f'<div class="lxq" data-i="{j}"{"" if j == 0 else " hidden"} role="tabpanel"><em>{t("如果你是", "If you lead")} {a}</em><p>{q}</p></div>' for j, (a, q) in enumerate(D["fit"]))
    ask = "".join(f'<li><em>Q{j+1}</em><span class="tq">{q}</span></li>' for j, q in enumerate(D["ask"]))
    others = "".join(f'<a href="lab-{k2}.html" class="lxo"><div><img src="assets/img/lab/{k2}.jpg?v=6" alt="" loading="lazy"><video muted loop playsinline preload="none" aria-hidden="true" data-src="assets/video/lab-{k2}-card.mp4?v=7"></video><i>{j+1:02d}</i></div><b>{n2}</b><span>{e2}</span></a>' for j, (k2, n2, e2, d2) in enumerate(C.LABS) if k2 != k)
    import math
    def _wave(j):
        c, f = [150, 300, 450][j % 3], [0.16, 0.105, 0.21][j % 3]
        pts = []
        for x in range(0, 601, 5):
            env = math.exp(-((x - c) / 105.0) ** 2)
            y = 110 - (10 * math.sin(x * 0.045 + j * 1.7) + 78 * env * math.sin(x * f))
            pts.append(f"{x},{y:.1f}")
        return "M" + " L".join(pts)
    on = lambda j: " on" if j == 0 else ""
    sxr = "".join(f'<div class="sxr{on(j)}" data-i="{j}" data-hit tabindex="0"><i>0{j+1}</i><h3>{a}</h3><p>{b}</p></div>' for j, (a, b) in enumerate(D["why"]))
    signals = f'<div class="sx rv" data-sw>{sxr}</div>'
    txc = "".join(f'<article class="txc{on(j)}" data-i="{j}" data-hit tabindex="0"><span class="txn">T{j+1:02d}</span><b class="txv">{a}</b><div class="txg">{glyph(GK[j % 4], "#7FCBEB")}</div><div class="txb"><h3>{a}</h3><p>{b}</p></div></article>' for j, (a, b) in enumerate(D["tech"]))
    techmap = f'<div class="tx rv" data-sw>{txc}</div>'
    sig2 = "".join(f'<li><i>0{j+1}</i>{a}</li>' for j, (a, b) in enumerate(D["why"]))
    idx = "".join(f'<a href="lab-{k2}.html"{" class=on aria-current=page" if k2 == k else ""}><i>{j+1:02d}</i><b>{n2}</b></a>' for j, (k2, n2, e2, d2) in enumerate(C.LABS))
    body = f"""<section class="lxh lx2"><div class="lx2a" style="background-image:url(assets/img/lab/{k}.jpg?v=6)" aria-hidden="true"></div><div class="wrap lxhg"><div class="lxht"><div class="lab rv">{t("前沿 Lab", "Frontier Lab")} · {i+1:02d} / {N:02d}</div><h1 class="rv" style="--d:100ms">{n}</h1>{t('<p class="lxalt rv" style="--d:160ms">' + alt + '</p>', "")}
<p class="lx2e rv" style="--d:220ms">{e}</p><div class="lx2s rv" style="--d:300ms"><em>{t("三个信号", "Three signals")}</em><ol>{sig2}</ol></div><a class="btn lg rv" style="--d:400ms" href="admissions.html">{t("2027 年入学", "Apply for 2027 entry")} {ico("arrow")}</a></div>
<figure class="lxvis lx2v rv" style="--d:200ms"><div class="lxframe"><img src="assets/img/lab/{k}.jpg?v=6" alt="{n}"><video class="lxv" muted loop playsinline preload="none" poster="assets/video/lab-{k}.jpg?v=2" data-src="assets/video/lab-{k}.mp4?v=2" aria-hidden="true"></video></div><figcaption><b>LAB {i+1:02d}</b><span>{LABWORD[k]}</span></figcaption></figure></div>
<nav class="wrap lx2n" aria-label="{t("前沿方向", "Frontier directions")}">{idx}</nav></section>
<section class="dark mfs lxmf"><div class="wrap"><div class="lab rv">{t("Perspective · 企业家视角", "Perspective")}</div><div class="mf" id="mf"><p>{words(D["lead"])}</p></div></div></section>
<section class="light lxwhy"><div class="wrap">{sh(t("Signals · 三个信号", "Signals"), t("为什么现在值得关注", "Why it matters now"))}{signals}</div></section>
<section class="lxtech"><div class="wrap">{sh(t("Tech map · 技术地图", "Tech map"), t("研学关注的前沿议题", "Frontier topics on the table"), t("每个议题都回到同一个问题：它对你的企业意味着什么。具体议题结合学员企业需求设置。", "Every topic comes back to one question: what it means for your company. Topics are set according to participants&rsquo; needs."), True)}{techmap}</div></section>
<section class="lxin"><div class="wrap lxing"><div class="lxinh">{sh(t("Inside the Lab · 研学现场", "Inside the Lab"), t("从科研源头，<br>沿产业链走到商业判断", "From the lab, along the chain,<br>to a business judgment"))}</div><ol class="lxsteps"><span class="lxline"><i></i></span>{see}</ol></div></section>
<section class="light lxfit" id="lx-fit"><div class="wrap">{sh(t("For your business · 与你的企业", "For your business"), t("选择你的行业，<br>看看你会带来什么问题", "Choose your industry.<br>See the question you&rsquo;d bring."), t("带着自己企业的问题进场，在研学中对照、追问与判断。", "Come in with your own company&rsquo;s questions; compare, probe and judge as you go."), True)}
<div class="lxsel rv"><div class="lxtabs" role="tablist">{tabs}</div><div class="lxqs">{qs}<span class="lxqm" aria-hidden="true">?</span></div></div></div></section>
<section class="wkq"><div class="wrap wkqg"><div>{sh(t("Take home · 带着问题来", "Take home"), t("研学结束时，<br>你可以更有依据地回答", "By the end, you can answer<br>these with more confidence"))}<p class="note">{t("研学方向、领衔科学家与参访安排结合学员企业需求设置，以正式发布为准。", "Directions, lead scientists and site visits are set according to participants&rsquo; needs; the official announcement prevails.")}</p></div>
<div class="console rv" data-type><div class="cbar"><i></i><i></i><i></i><span>iLEAP · LAB {i+1:02d} · {LABWORD[k]}</span></div><ol>{ask}</ol></div></div></section>
<section class="paper lxmore"><div class="wrap">{sh(t("More Labs · 其他前沿方向", "More Labs"), t("其他前沿方向", "Other frontier directions"))}<div class="lxog">{others}</div></div></section>"""
    for _a, _b in (('class="light lxwhy"', 'class="dark lxwhy"'), ('class="lxtech"', 'class="dark lxtech"'), ('class="light lxfit"', 'class="dark lxfit"'), ('class="paper lxmore"', 'class="dark lxmore"')):
        body = body.replace(_a, _b)
    _fx = "full" if k in ("chip", "space") else "obj"
    body = body.replace('id="lx-fit">', f'id="lx-fit"><div class="fxv {_fx}" aria-hidden="true"><video muted loop playsinline preload="none" data-src="assets/video/lab-{k}-glow.mp4?v=6"></video></div>', 1)
    if k in ():  # 有整屏级实拍的方向：首屏影像随滚动放大到整屏
        layer = f'<div class="cinel" aria-hidden="true"><video muted loop playsinline preload="none" poster="assets/video/lab-{k}-cine.jpg" data-src="assets/video/lab-{k}-cine.mp4"></video></div>'
        assert body.count('<section class="lxh lx2">') == 1 and body.count('</nav></section>') == 1
        body = body.replace('<section class="lxh lx2">', '<div class="cine"><section class="lxh lx2 cx">' + layer).replace('</nav></section>', '</nav></section></div>')
    if k in ("bio", "robot", "energy", "ai"):  # 纯黑底、主体自发光的影像：不装窗口，直接融进夜色
        import re
        fig = f'<figure class="gxv" aria-hidden="true"><video muted loop playsinline preload="none" poster="assets/video/lab-{k}-glow.jpg?v=6" data-src="assets/video/lab-{k}-glow.mp4?v=6"></video></figure>'
        body, cnt = re.subn(r'<figure class="lxvis lx2v rv".*?</figure>', lambda m: fig, body, count=1, flags=re.S); assert cnt == 1
        assert body.count('<section class="lxh lx2">') == 1 and body.count('</nav></section>') == 1
        body = body.replace('<section class="lxh lx2">', '<div class="cine glow"><section class="lxh lx2 cx gx">').replace('</nav></section>', '</nav></section></div>')
    if k in ("chip", "space"):  # 整屏沉浸：影像铺满首屏，文字压在上面；加 ?v=mask 看“字是窗口”的版本
        import re
        body, cnt = re.subn(r'<figure class="lxvis lx2v rv".*?</figure>', '', body, count=1, flags=re.S); assert cnt == 1
        big = n.replace("与", "与<br>", 1) if L == "zh" else n.replace(" & ", " &<br>", 1)
        layers = f'<div class="imv" aria-hidden="true"><video muted loop playsinline preload="none" poster="assets/video/lab-{k}-glow.jpg?v=6" data-src="assets/video/lab-{k}-glow.mp4?v=6"></video></div><div class="imk" aria-hidden="true"><div class="imc"><b>{big}</b></div><div class="imo"><b>{big}</b></div></div>'
        assert body.count('<section class="lxh lx2">') == 1 and body.count('</nav></section>') == 1
        body = body.replace('<section class="lxh lx2">', '<div class="cine imm"><section class="lxh lx2 cx ix">' + layers).replace('</nav></section>', '</nav></section></div>')
    page(f"lab-{k}.html", n, f"{n}｜{e}" if L == "zh" else f"{n} | {e}", body, cls="labx")

def labs():
    for i, row in enumerate(C.LABS): lab_detail(i, *row)

# ════════════════ 导师 ════════════════
GRP_DESC = {"sci": ("来自国内外工程院、科学院与顶尖高校，帮助企业家回到科学源头，看清技术的能力边界与演进路线。", "From national academies and leading universities at home and abroad, helping entrepreneurs go back to the scientific source and see what technologies can do and where they are heading."),
            "biz": ("来自领军企业与一线投资机构，分享真实的关键抉择、产业布局与资本判断。", "From leading companies and front-line investors, sharing real key decisions, industry strategy and investment judgment."),
            "pol": ("来自顶尖高校与政策研究机构，把脉全球格局、宏观经济与国家战略走向。", "From top universities and policy institutions, reading the global landscape, the macroeconomy and national strategy.")}
RING = {"biz": 0, "pol": 1, "sci": 2}

def network_block():
    # 一条从原点不断向外展开的螺旋线：没有内圈外圈，只有先后；线的尽头还在延伸
    allp = sorted(((j + .5) / len(ps), key, row) for key, (gname, ps) in C.PEOPLE.items() for j, row in enumerate(ps))
    R0, G = 6.5, 12.6
    rad = lambda th: R0 + G * th / (2 * math.pi)
    xy = lambda th: (50 + rad(th) * math.cos(th - math.pi / 2), 50 + rad(th) * math.sin(th - math.pi / 2))
    def walk(sp):
        th, out = 0.9, []
        for _ in allp:
            out.append(th); th += sp / rad(th)
        return out
    lo, hi = 6.0, 20.0
    for _ in range(40):
        mid = (lo + hi) / 2
        if rad(walk(mid)[-1]) > 44.5: hi = mid
        else: lo = mid
    ths = walk(lo); end = ths[-1]
    path = lambda t0, t1: "M" + " L".join(f"{x:.2f},{y:.2f}" for x, y in (xy(t0 + (t1 - t0) * k / 240) for k in range(241)))
    gn = {key: gname for key, (gname, ps) in C.PEOPLE.items()}
    btns = "".join(f'<button class="po sp" data-g="{key}" style="left:{xy(th)[0]:.2f}%;top:{xy(th)[1]:.2f}%;--i:{i}" data-name="{esc(full or nm)}" data-title="{esc(tt)}" data-group="{gn[key]}" data-img="assets/img/people_cut/{cut(f)}" aria-label="{esc(full or nm)}"><span class="av"><i style="background-image:url(\'assets/img/people_cut/{cut(f)}\')"></i><b>{nm}</b></span></button>' for i, (th, (_, key, (nm, full, f, tt))) in enumerate(zip(ths, allp)))
    orb = [f'<div class="nspin"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="sl" pathLength="1" d="{path(-R0 * 2 * math.pi / G, end)}"/><path class="st" d="{path(end, end + 1.5)}"/><circle class="so" cx="50" cy="50" r=".9"/></svg>{btns}</div>']
    legend = "".join(f'<a href="#g-{key}" class="lgd" data-g="{key}"><i class="c{RING[key]}"></i><span><b>{gname}</b><em>{t(GRP_DESC[key][0], GRP_DESC[key][1])}</em></span></a>' for key, (gname, ps) in C.PEOPLE.items())
    bands = "".join(f'<div class="pgb" id="g-{key}"><div class="pgh rv"><i>0{k+1}</i><h3>{gname}</h3><p>{t(GRP_DESC[key][0], GRP_DESC[key][1])}</p></div><div class="pgrid">{person_cards(key)}</div></div>' for k, (key, (gname, ps)) in enumerate(C.PEOPLE.items()))
    gtabs = "".join(f'<a class="tab" href="#g-{key}">{gname}</a>' for key, (gname, ps) in C.PEOPLE.items())
    return f"""<section class="orbsec" id="network"><div class="wrap orbg"><div class="orbt">{sh(t("Network · 专家网络", "Network"), t("一张持续生长的<br>专家网络", "A network<br>that keeps growing"))}<div class="lgds">{legend}</div></div>
<div class="norb nsp rv" role="group" aria-label="{t("专家网络轨道图，点击头像查看", "Mentor network: select a portrait for details")}">{"".join(orb)}</div></div></section>
<section class="light" id="people"><div class="wrap"><div class="ftool rv"><div class="tabs">{gtabs}</div><label class="srch">{ico("search")}<input type="search" id="psearch" placeholder="{t("搜索姓名或机构", "Search mentors")}" aria-label="{t("搜索导师", "Search mentors")}"></label></div>
{bands}<p class="empty" hidden>{t("没有找到匹配的导师。", "No matching mentors found.")}</p>
<p class="note">{t("以上为历届项目及学院活动汇聚的部分专家资源，按姓氏拼音排序；2027 年的嘉宾将结合研修主题陆续邀请。", "A selection of experts from past cohorts and School events, listed alphabetically by surname. Speakers for 2027 will be announced by module.")}</p></div></section>"""

def faculty():
    def dot(v): return f'<td><i class="{"f" if v == 2 else "h"}" title="{t("主导负责", "Leads") if v == 2 else t("深度协同", "Contributes")}"></i></td>'
    body = phero(t("Mentors · 导师与专家", "Mentors"), t("与领军科学家、企业家<br>和战略学者同行", "Learn alongside leading scientists,<br>entrepreneurs and strategists"), t("我们将结合学员的课题邀请导师，他们来自前沿实验室、领军企业、战略咨询机构与投资机构等，其中部分导师将担任课题导师，带领小组完成全年课题。", "We invite mentors to fit our participants&rsquo; projects. They come from frontier laboratories, leading companies, strategy consultancies and investment firms; some serve as project mentors, guiding a group through its year-long project."), None, "converge") + f'''
{network_block()}
<section class="roles2" id="roles" style="--t-lead:'{t("主导", "Leads")}';--t-co:'{t("协同", "Contributes")}'"><div class="wrap">{sh(t("Roles · 师资体系", "Roles"), t("科学家、战略学者<br>与实战企业家深度协同", "Scientists, strategists<br>and entrepreneurs, together"), t("点选或等待轮播，查看每类师资在三条研修主线中的角色。", "Select a role, or let it cycle, to see where each type of mentor leads and contributes."), True)}
<div class="rg"><ol class="rlist" role="tablist">{"".join(f'<li><button class="rb2{" on" if i == 0 else ""}" data-v="{",".join(map(str, vs))}" role="tab" aria-selected="{"true" if i == 0 else "false"}"><i>0{i+1}</i><span><b>{r}</b><em>{d}</em></span><u></u></button></li>' for i, (r, d, vs) in enumerate(C.FACULTY_ROLES))}</ol>
<div class="rviz rv" aria-hidden="true"><svg viewBox="0 0 600 480" preserveAspectRatio="none">{"".join(f'<g class="ln" data-k="{k}"><path class="base" d="M80 240 C 240 240, 250 {y}, 384 {y}"/><path class="flow" d="M80 240 C 240 240, 250 {y}, 384 {y}"/><circle class="end" cx="384" cy="{y}" r="4"/></g>' for k, y in enumerate((80, 240, 400)))}</svg>
<div class="rsrc"><span class="pulse"></span><b>{C.FACULTY_ROLES[0][0]}</b></div>
{"".join(f'<div class="arena" data-k="{k}" style="top:{tp}%"><em>{nm}</em><span>{ds}</span><i class="tag"></i></div>' for k, (tp, nm, ds) in enumerate(zip((16.67, 50, 83.33), t(["Lab 研学", "系统课程", "课题与实战"], ["Frontier Lab", "Curriculum", "Projects & workshops"]), t(["深入前沿领域", "构建判断框架", "课题共创与实战工作坊"], ["Into frontier fields", "A framework for judgment", "Real projects and workshops"]))))}</div></div>
<div class="lg3"><span><i class="s"></i>{t("主导负责", "Leads")}</span><span><i class="d"></i>{t("深度协同", "Contributes")}</span></div>
<p class="note">{t("导师与嘉宾将结合研修主题与小组课题动态匹配邀请。", "Mentors and guest speakers are invited according to each module and each group&rsquo;s project.")}</p></div></section>
<dialog class="pmodal" id="pmodal"><button class="mclose" aria-label="{t("关闭", "Close")}">{ico("close")}</button><div class="pmi"></div><div class="pmt"><span></span><h3></h3><p></p></div></dialog>'''
    page("faculty.html", t("导师与专家", "Mentors"), t("iLEAP 导师与专家：与领军科学家、企业家和战略学者同行。", "iLEAP mentors: learn alongside leading scientists, entrepreneurs and strategists."), body)

# ════════════════ 社群 ════════════════
def community():
    tabs = "".join(f'<button class="tab{" on" if k == "all" else ""}" data-f="{k}">{t}</button>' for k, t in C.GALLERY_TAGS)
    items = "".join(f'<figure class="gi" data-g="{tg}"><button data-full="assets/img/gallery/{f}" data-cap="{c}" aria-label="{t("查看大图：", "View larger: ")}{c}"><img src="assets/img/gallery/{f}" alt="{c}" loading="lazy"></button><figcaption>{c}</figcaption></figure>' for f, c, tg in C.GALLERY)
    half = (len(C.GALLERY) + 1) // 2
    def row(lst): return "".join(f'<figure><img src="assets/img/gallery/{f}" alt="" loading="lazy"><figcaption>{c}</figcaption></figure>' for f, c, tg in lst)
    marq = f'<div class="marq" aria-hidden="true"><div class="mrow"><div class="mtrack">{row(C.GALLERY[:half]) * 2}</div></div><div class="mrow rev"><div class="mtrack">{row(C.GALLERY[half:]) * 2}</div></div></div>'
    VALS = t([("跨行业", "同学即资源", "来自先进制造、新能源、生物医药、消费与服务等不同行业的企业家，在同一个真实问题上碰撞视角。"), ("长期", "持续同行", "结业后持续参与学院活动、导师交流与产业对接，形成长期的创新伙伴关系。"), ("开放", "连接科研与资本", "与科学家、投资人和产业专家保持连接，拓展持续学习与创新合作的可能。")],
             [("Cross-industry", "Your classmates are a resource", "Entrepreneurs from advanced manufacturing, new energy, biomedicine, consumer goods, services and more bring different perspectives to the same real problem."), ("Long-term", "Keep walking together", "Alumni stay involved in School events, mentor exchanges and industry matchmaking, building lasting innovation partnerships."), ("Open", "Connected to research and capital", "Stay connected with scientists, investors and industry experts for continued learning and collaboration.")])
    partners = partner_cards()
    vals = "".join(f'<div class="kw rv" style="--d:{i*120}ms"><span class="kwb">{a}</span><b>{b}</b><p>{c}</p></div>' for i, (a, b, c) in enumerate(VALS))
    body = f"""<section class="lxh cmh"><canvas class="field" data-v="ripple" aria-hidden="true"></canvas><div class="lxword" aria-hidden="true">TOGETHER</div>
<div class="wrap lxhg"><div class="lxht"><div class="lab rv">{t("Community · 社群", "Community")}</div><h1 class="rv" style="--d:100ms">{t("结业，<br>是同行的开始", "Completion<br>is where we begin, together.")}</h1>
<p class="rv" style="--d:220ms">{t("来自不同行业的企业家，与科学家、投资人和产业专家，在这里结成长期的创新伙伴。", "Entrepreneurs from different industries form lasting innovation partnerships here, with scientists, investors and industry experts.")}</p>
<a class="btn lg rv" style="--d:340ms" href="#gal">{t("看看往期影像", "See past moments")} {ico("arrow")}</a></div>
<div class="lxvis rv" style="--d:200ms" data-tilt><div class="lxframe"><img src="assets/img/gallery/合影_全体合影.jpg" alt="{t("往期学员合影", "Past cohort group photo")}"></div><span class="hud a"></span><span class="hud b"></span><span class="hud c"></span><span class="hud d"></span><div class="lxtag"><b>iLEAP</b><span>COMMUNITY</span></div></div></div></section>
<section class="marqsec" id="moments"><div class="wrap">{sh(t("Moments · 往期影像", "Moments"), t("在课堂、实验室与世界各地", "In classrooms, labs<br>and around the world"))}</div>{marq}</section>
<section class="kwsec"><div class="wrap"><p class="peerq rv">{S["peers"]}</p><div class="kwg">{vals}</div></div></section>
<section class="paper ptn" id="partners"><div class="wrap">{sh(t("Partners · 合作机构", "Partners"), t("iLEAP 的创新合作伙伴", "iLEAP&rsquo;s innovation partners"))}
<div class="ptg">{partners}</div></div></section>
<section class="light"><div class="wrap">{sh(t("Gallery · 影集", "Gallery"), t("两期培养积淀", "Moments from two cohorts"))}
<div class="ftool rv"><div class="tabs">{tabs}</div></div><div class="galwrap clip"><div class="masonry" id="gal">{items}</div></div><div class="galmore"><button class="btn ghost dk" type="button">{t("展开全部影像", "Show all photos")}</button></div></div></section>
<dialog class="lightbox" id="lb"><button class="mclose" aria-label="{t("关闭", "Close")}">{ico("close")}</button><button class="lbn prev" aria-label="{t("上一张", "Previous")}">{ico("arrow")}</button><figure><img alt=""><figcaption></figcaption></figure><button class="lbn next" aria-label="{t("下一张", "Next")}">{ico("arrow")}</button></dialog>"""
    page("community.html", t("社群", "Community"), t("iLEAP 企业家社群与往期影像。", "The iLEAP community and moments from past cohorts."), body)

# ════════════════ 2027 年入学（招生页） ════════════════
def admissions():
    A = C.ADMIT
    F = dict(zip(["start", "span", "place", "fee", "cert"], A["facts"]))
    FI = {"start": "M5 6h14v14H5zM5 10h14M9 3v5M15 3v5", "span": "M12 3a9 9 0 1 0 9 9M12 7v5l3.5 2M17 3.5h4V7", "time": "M4 7h16v13H4zM4 11h16M8 15h3M8 4v4M16 4v4",
          "place": ICONS["pin"], "fee": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 7.5 12 12l3.5-4.5M12 12v5.5M8.5 12.5h7M8.5 15h7", "cert": "M6 3h12v12H6zM9 7h6M9 10.5h6M9 15v6l3-2 3 2v-6"}
    fic = lambda k: f'<svg class="adi" viewBox="0 0 24 24" aria-hidden="true"><path d="{FI[k]}"/></svg>'
    # 顶部事实条
    notes = {"span": t("共 12 次，每次周末 2 天", "12 modules, 2 days each on weekends"),
             "fee": t("含教学、资料与参访，食宿交通自理", "Teaching, materials and site visits included; accommodation, meals and travel at your own expense")}
    big = t('2027<i>年</i>4<i>月</i>', 'April 2027')
    kval = {}
    kcell = lambda k, i, cls="": f'<div class="adkc {cls} rv" style="--d:{380 + i*70}ms"><dt>{F[k][0]}</dt><dd>{kval.get(k, F[k][1])}{f"<small>{notes[k]}</small>" if k in notes else ""}</dd></div>'
    kp = (f'<div class="adk"><div class="adk0 rv" style="--d:300ms"><em>{F["start"][0]}</em><b>{big}</b></div><dl class="adkg">'
          + "".join(kcell(k, i) for i, k in enumerate(["span", "place"])) + '</dl></div>')
    # 概览：三个 I
    iii = "".join(f'<div class="rv" style="--d:{k*120}ms"><span><u>I</u>{en[1:]}</span><b>{pw}</b><p>{sub}</p></div>' for k, (en, zh, pw, sub, d) in enumerate(C.III))
    who = "".join(f'<li class="rv" style="--d:{i*80}ms"><i>0{i+1}</i><div>{w}</div></li>' for i, w in enumerate(A["who"]))
    # 研修体系：四块内容，逐一点开
    chips = lambda xs: '<span class="adch">' + "".join(f"<i>{x}</i>" for x in xs) + "</span>"
    L = C.LAYERS
    L3N = [L[0][0], t("前沿 Lab 研学", "Frontier Lab"), t("实战共创", "Hands-on co-creation")]
    prog = [(L[0][0], "Curriculum", L[0][1], "gallery/课堂_对话访谈.jpg", t("课程模块", "Modules"), [m[0] for m in C.MODULES], "program.html#core"),
            (L[1][0], "Frontier Lab", L[1][1], "gallery/实验室_走进实验室.jpg", t("研学方向", "Directions"), [x[1] for x in C.LABS], "lab.html"),
            (t("课题共创", "Group project"), "Co-creation", t("带着企业真问题来，跨行业小组全年共创，在企业创新成果路演会上发布。", "Bring a real business question; a cross-industry group works on it all year and presents it at the iLEAP innovation showcase."), "gallery/课堂_小组讨论.jpg", t("课题方向", "Project themes"), [x[0] for x in C.TOPICS], "program.html#project"),
            (t("实战工作坊", "Workshops"), "Workshops", t("围绕企业创新中的具体问题，由一线团队带着真实案例展开；每期开设的主题以实际安排为准。", "Practitioners bring real cases on specific innovation questions. Topics offered in each cohort are subject to actual arrangements."), "gallery/课堂_小组共创工作坊.jpg", t("主题库", "Topic pool"), [x[1].removesuffix("工作坊").removesuffix(" Workshop").removesuffix(" workshop").strip() for x in C.WORKSHOPS], "program.html#workshops")]
    pits = "".join(f'''<div class="adpi{" on" if i == 0 else ""}" data-i="{i}"><button class="adpb" data-hit><i>0{i+1}</i><b>{n}</b><span>{en}</span></button><div class="adpd"><div><figure><img src="assets/img/{img}" alt="{n}" loading="lazy"></figure><p>{d}</p><em>{cl}</em>{chips(cs)}<a class="lnk" href="{h}">{t("了解详情", "Learn more")}</a></div></div></div>''' for i, (n, en, d, img, cl, cs, h) in enumerate(prog))
    # 导师
    ppl = [p for _, (_, ps) in C.PEOPLE.items() for p in ps]
    mq = "".join(f'<div class="mqp"><i style="background-image:url(\'assets/img/people_cut/{cut(f)}\')"></i><b>{n}</b><span>{tt}</span></div>' for n, full, f, tt in ppl)
    roles = "".join(f'<li class="rv" style="--d:{i*70}ms"><b>{a}</b><span>{b}</span></li>' for i, (a, b, _) in enumerate(C.FACULTY_ROLES))
    def mrow(ps): return "".join(f'<div class="mtg"><i style="background-image:url(\'assets/img/people_cut/{cut(f)}\')"></i><b>{n}</b><span>{tt}</span></div>' for n, full, f, tt in ps)
    hf = (len(ppl) + 1) // 2
    mq2 = f'<div class="mq2" aria-hidden="true"><div class="mq2r"><div class="mq2t">{mrow(ppl[:hf]) * 2}</div></div><div class="mq2r rev"><div class="mq2t">{mrow(ppl[hf:]) * 2}</div></div></div>'
    # 研修安排、学费与证书
    fee_note = notes["fee"]
    cell = lambda k, cls="", extra="", pre="": f'<div class="adf {cls} rv"><em>{F[k][0]}</em>{pre}<b>{F[k][1]}</b>{extra}</div>'
    facts = cell("fee", "big", f"<p>{fee_note}</p>") + cell("cert", "big")
    sdesc = t(["在线提交报名申请表，写下你想带来的问题", "项目办公室进行资格审核", "项目团队安排入学面试", "通过后发出录取通知，<br class=\"mbr\">按通知办理缴费与入学手续", "2027 年 4 月开学，<br class=\"mbr\">组成跨行业小组，确定小组课题"],
              ["Submit the application form online and tell us the question you want to bring", "The program office reviews eligibility", "The program team arranges an admission interview", "An offer follows; complete payment and enrollment as notified", "Program starts April 2027; groups form and choose their projects"])
    steps = "".join(f'<li class="rv" style="--d:{i*110}ms"><i>{doodle(f"s{i+1}", "hdw")}</i><b><small>0{i+1}</small>{tt}</b><p>{sdesc[i]}</p></li>' for i, tt in enumerate(A["steps"]))
    # 你面对的抉择：课题方向即企业家正在面对的五类关键抉择
    # 12-07 招生对象：中文合并为六个抉择（新增营销）；英文暂保留原八个
    WHO6 = [("t1", "业务转型", "主业增长放缓，有限的资源该用来守住基本盘，还是开拓新业务？"),
            ("t2", "技术商业化", "我们研发的新技术，怎样才能变成客户愿意买单的产品？"),
            ("marketing", "营销增长", "当消费者开始用 AI 选购产品，我的品牌还能被看见吗？"),
            ("t4", "制造升级", "我们沿用多年的生产流程，哪些值得用 AI 重新设计？"),
            ("t7", "全球市场", "不打价格战，我们的产品靠什么在海外站稳脚跟？"),
            ("t8", "组织变革", "企业今天的组织方式，还能支撑下一阶段的增长吗？")]
    who_items = WHO6 if C is CZ else [(f"t{i+1}", tp, q) for i, (tp, q, g) in enumerate(C.TOPICS + C.TOPICS_MORE)]
    asks = "".join(f'<li class="rv" style="--d:{i*70}ms">{doodle(dk, "hdw")}<div><b>{tp}</b><span>{q}</span></div></li>' for i, (dk, tp, q) in enumerate(who_items))
    # 一个问题，多种视角：行是八个抉择，列是八种视角
    T8 = C.TOPICS + C.TOPICS_MORE
    # 12-07 改为横向滑动：每个抉择一张卡，左右滑动到下一个；上方标签与左右箭头同步
    # 12-07 中文改为六个抉择、每个抉择选六个角色追问；英文暂保留原八个
    LENS6 = [("科学家", "新赛道背后的技术，原理上突破了吗？还差哪一步？"), ("投资人", "资本已经扎堆涌入，你现在进场，时机还对吗？"), ("战略学者", "政策和全球格局，会让这条路变宽还是变窄？"), ("产业专家", "产业链上真正赚钱的是哪一环？"), ("实战企业家", "进新赛道，你准备押上多少资源？万一不成，退路在哪？"), ("跨行业同学", "你主业里的哪项能力，能带进新赛道？")], \
            [("科学家", "这项技术的性能上限在哪，还能往前推多远？"), ("工程师", "做出来不难，做稳定、做便宜难在哪？"), ("投资人", "客户愿意为哪一个点多付钱？"), ("产业专家", "量产会卡在供应链的哪个环节？"), ("场景专家", "用户拿到新产品的第一分钟，会做什么？"), ("实战企业家", "第一版砍掉哪些功能，才能按时上市？")], \
            [("科学家", "AI 推荐和 AI 生成的内容，正在怎样改变用户的购买决定？"), ("投资人", "获客成本还在涨，这门生意的增长逻辑还成立吗？"), ("战略学者", "渠道正在重新洗牌，下一个流量入口会在哪里？"), ("场景专家", "你的用户，在什么场景下第一次知道你？"), ("实战企业家", "营销预算该往哪里挪，先砍掉哪一块？"), ("跨行业同学", "站在我们行业的客户角度，你的品牌故事打动人吗？")], \
            [("科学家", "大模型的能力边界在哪，哪些事它还做不好？"), ("工程师", "改哪一道工序，对良率和成本影响最大？"), ("投资人", "这笔改造投入，几年能收回？"), ("产业专家", "同行里谁已经用 AI 拉开了差距？"), ("实战企业家", "先从一个部门试，还是全公司一起推？"), ("跨行业同学", "我们上新系统时，最难的是改设备，还是改人的习惯？")], \
            [("工程师", "产品要为海外市场改多少？标准和认证差在哪里？"), ("投资人", "出海的钱，先花在渠道还是先建工厂？"), ("战略学者", "地缘变化下，哪些市场的窗口还开着？"), ("产业专家", "当地客户习惯从谁手里买？"), ("实战企业家", "海外团队用本地人，还是派自己人？"), ("跨行业同学", "我们第一次出海，最贵的学费交在哪？")], \
            [("投资人", "创新预算该留多少给看不清的方向？"), ("战略学者", "组织架构跟得上你想走的方向吗？"), ("产业专家", "行业里接班顺利的企业，做对了什么？"), ("场景专家", "年轻团队看到的客户，和你看到的一样吗？"), ("实战企业家", "什么时候该放手，让新人拍板？"), ("跨行业同学", "你们两代人意见不同时，谁说了算？")]
    if C is CZ:
        R = {r: k for k, r in enumerate(C.LENS_ROLES)}
        LZ = [(dk, tp, q, [(R[r], x) for r, x in rows]) for (dk, tp, q), rows in zip(WHO6, LENS6)]
    else:
        LZ = [(f"t{i+1}", T8[i][0], T8[i][1], list(enumerate(row))) for i, row in enumerate(C.LENS)]
    n8 = len(LZ)
    pvtabs = "".join(f'<button type="button" class="{"on" if i == 0 else ""}" data-i="{i}">{tp}</button>' for i, (dk, tp, q, rows) in enumerate(LZ))
    pvrows = "".join(f'<article class="pvsl{" on" if i == 0 else ""}" data-i="{i}"><header><span class="pvsk"><b>{i+1:02d}</b> / {n8:02d}</span>{doodle(dk, "hdw")}<h3>{tp}</h3><p>{q}</p></header><ul class="n{len(rows)}">' + "".join(f'<li class="pvsn pc{c}"><em>{C.LENS_ROLES[c]}</em>{x}</li>' for c, x in rows) + "</ul></article>" for i, (dk, tp, q, rows) in enumerate(LZ))
    # 一年之后带走什么：三层学习方式各自的落点
    # 12-20 与招生图精简版统一：三条收获；原来的五条并入各条下面的两行小字
    gains = [(t("一个更清晰的判断", "A clearer judgment"), t("想清楚企业下一步怎么走", "Know where your company goes next"),
              t("这一年，我们和你一起，重新审视一个关乎企业未来的问题，弄清哪些假设需要验证，哪些机会值得把握，哪些行动可以从今天开始。", "Over the year we work with you to re-examine a question that matters to your company&rsquo;s future: which assumptions need testing, which opportunities are worth taking, and which actions can start today."),
              t(["一个被重新审视的问题：入学时带来的问题，会被科学家、产业专家和同学反复追问。", "一次完整的真实课题共创：从提出、打磨、接受质询到公开路演。"], ["A question re-examined: challenged again and again by scientists, industry experts and peers.", "A full real-project co-creation: from framing and refining to challenge and a public showcase."]),
              t("研修体系", "Program"), "program.html#system"),
             (t("一种长期能力", "A lasting capability"), t("持续锤炼面对科技变革的判断力", "Judgment for technological change, tempered over time"),
              t("面对不断涌现的新技术与新选择，你依然知道如何提出问题、寻找依据、检验假设，在不确定中形成自己的判断。", "As new technologies and new choices keep emerging, you still know how to ask the question, find the evidence, test the assumptions and form your own judgment amid uncertainty."),
              t(["一套属于自己的判断框架：看清趋势，权衡路径与投入，再推动团队行动。", "对前沿领域的理解力与判断力：看得出一项技术离产业还有多远。"], ["A framework for judgment of your own: read the trend, weigh paths and investment, then move your team.", "Understanding and judgment of frontier fields: see how far a technology is from industry."]),
              L3N[1], "lab.html"),
             (t("一张创新网络", "An innovation network"), t("建立跨越科研与产业的长期联系", "Lasting ties across research and industry"),
              t("在一年的共同研修中，来自不同领域的人围绕真实的企业问题展开讨论，了解彼此的专长，逐渐建立信任。科技企业在这里找到真实的应用场景，各行业企业找到可信的技术伙伴。", "Through a year of studying together, people from different fields work on real business questions, learn one another&rsquo;s strengths and build trust. Technology companies find real application scenarios here; companies in every industry find technology partners they can trust."),
              t(["跨行业的企业家同学、科学家、产业专家与投资人。", "结业之后，他们仍是你面对关键抉择时可以请教的人。"], ["Entrepreneurs from other industries, scientists, industry experts and investors.", "Long after the program ends, they remain people you can turn to at key decisions."]),
              t("企业家社群", "Community"), "community.html")]
    gain = "".join(f'<a class="adgi rv" href="{h}" style="--d:{i*120}ms"><figure class="adgf">{doodle(f"g{[1, 2, 5][i]}", "hdw")}<i>0{i+1}</i></figure><b>{a}</b><em class="adgs">{sub}</em><p>{b}</p><ul class="adgu">{"".join(f"<li>{x}</li>" for x in more)}</ul><span>{src} {ico("arrow")}</span></a>' for i, (a, sub, b, more, src, h) in enumerate(gains))
    gain = gain.replace('class="adgi rv"', 'class="adgi key rv"', 1)
    faq = "".join(f'<details class="faq rv"><summary>{q}<span>{ico("plus")}</span></summary><p>{a}</p></details>' for q, a in A["faq"])
    # 研修体系：一条手绘路线从真问题出发，串起三站，终点是路演
    pst = [(L[0][0], "Curriculum", t("五个模块的课堂课程，由学者与领军企业家讲授、研讨，从时代大势逐层聚焦到企业的关键抉择，构建属于自己的判断框架。", "Five classroom modules, taught and debated with scholars and entrepreneurs, moving from the big picture down to your company&rsquo;s key decisions and building a framework for judgment of your own."), "gallery/课堂_对话访谈.jpg", t("课程模块", "Modules"), [m[0] for m in C.MODULES], "program.html#core"),
           (t("前沿 Lab 研学", "Frontier Lab"), "Frontier Lab", L[1][1], "gallery/实验室_走进实验室.jpg", t("研学方向", "Directions"), [x[1] for x in C.LABS], "lab.html"),
           (t("实战共创", "Hands-on co-creation"), "Co-creation", t("带着企业真问题来，跨行业小组全年共创，在企业创新成果路演会上发布；实战工作坊由一线团队带着真实案例展开。", "Bring a real business question; a cross-industry group works on it all year and presents at the iLEAP Innovation Showcase. Workshops bring practitioners and real cases."), "gallery/课堂_小组讨论.jpg", t("工作坊主题库", "Workshop topics"), [x[1].removesuffix("工作坊").removesuffix(" Workshop").removesuffix(" workshop").strip() for x in C.WORKSHOPS], "program.html#project")]
    pdd = ["p1", "p2", "p3"]
    def ptile(code, name, vis, href=""):
        tag = "a" if href else "div"; hr = f' href="{href}"' if href else ""
        return f'<{tag} class="pgk"{hr}><figure>{vis}</figure><b>{code}</b><span>{name}</span></{tag}>'
    wkn = lambda x: x.removesuffix("工作坊").removesuffix(" Workshop").strip()
    ptiles = [
        '<ol class="pgw">' + "".join(f'<li style="--k:{k}"><details><summary><i>{doodle(f"m{k+1}", "hdw")}</i><b>M{k+1}</b><span>{m[0]}</span><em>{ico("chev")}</em></summary><p>{C.MODULE_DETAIL[k][0]}</p></details></li>' for k, m in enumerate(C.MODULES)) + '</ol>',
        '<div class="pgkg pgk3">' + "".join(ptile(f"Lab{k+1}", x[1], f'<img src="assets/img/thumb/lab-{x[0]}.jpg" alt="" loading="lazy">', f"lab-{x[0]}.html") for k, x in enumerate(C.LABS)) + '</div>',
        '<div class="pgkg pgk4">' + "".join(ptile(f"W{k+1:02d}", wkn(x[1]), doodle(C.WORKSHOP_KEYS[k], "hdw")) for k, x in enumerate(C.WORKSHOPS)) + '</div>']
    pstops = "".join(f'''<article class="pgrt{" flip" if i % 2 else ""}" data-i="{i}"><i class="pgrd"></i><figure class="pgrp rv" style="--d:120ms"><img src="assets/img/{img}" alt="{n}" loading="lazy"></figure><div class="pgrx rv"><div class="pgrh">{doodle(pdd[i], "hdw")}<span><b>0{i+1}</b>{en}</span></div><h3>{n}</h3><p>{d}</p><small>{cl}</small>{ptiles[i]}<a class="lnk" href="{h}">{t("了解详情", "Learn more")} {ico("arrow")}</a></div></article>''' for i, (n, en, d, img, cl, cs, h) in enumerate(pst))
    # 顶部（2026-12-07 用户选定“入学登机牌”）：浅底，一张登机牌——出发：你的真问题，抵达：属于自己的判断；票根写开学、地点、研修
    star = lambda x, y, r, d: f'<path class="bpst" style="--d:{d}s" d="M{x} {y-r}Q{x} {y} {x+r} {y}Q{x} {y} {x} {y+r}Q{x} {y} {x-r} {y}Q{x} {y} {x} {y-r}Z"/>'
    sky = ('<svg class="bpsky" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
           '<path class="bpor" d="M-60 640C260 380 620 300 980 330S1400 420 1520 300"/><path class="bpor b" d="M-80 260C300 120 760 80 1100 160S1460 300 1540 220"/>'
           + star(170, 170, 11, 0) + star(1250, 120, 14, .8) + star(1330, 560, 9, 1.6) + star(110, 520, 8, 2.2) + star(760, 70, 7, 1.1) + star(1060, 660, 10, 2.7) + '</svg>')
    plane = '<g class="bppl"><path d="M-9 -2 9 0-9 2-6 0Z" fill="#004687"/><path d="M-2 0-6-9h3l6 9-6 9h-3Z" fill="#00A0D7"/><animateMotion dur="5.5s" begin="1.2s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" keyTimes="0;.72;1" calcMode="spline" keySplines=".45 0 .4 1;0 0 1 1"><mpath href="#bproute"/></animateMotion></g>'
    # 航线经停三站（12-07 用户选 A：先说清是什么，登机牌变具体）
    vias = [(t("系统课程", "Courses"), 150, 30), (t("前沿 Lab", "Frontier Lab"), 300, 22), (t("实战共创", "Co-creation"), 450, 30)]
    route = (f'<div class="bpa"><svg viewBox="0 0 600 64" aria-hidden="true"><path id="bproute" d="M10 46Q80 46 150 30T300 22T450 30T590 18"/><circle cx="10" cy="46" r="6"/><circle class="e" cx="590" cy="18" r="6"/>'
             + "".join(f'<circle class="v" cx="{x}" cy="{y}" r="5"/>' for _, x, y in vias) + f'{plane}</svg>'
             + "".join(f'<span class="bpv" style="left:{x/6:.3f}%;top:{y/64*100:.2f}%">{n}</span>' for n, x, y in vias) + '</div>')
    # 票根写申请信息（开学、地点、周期已在头图，不再重复）
    stub = [(t("申请", "Apply"), t("在线填写", "Online"), t("约 3–5 分钟", "3–5 min")), (t("面试", "Next"), t("入学面试", "Interview"), t("团队联系安排", "Arranged by the team")), (t("开学", "Starts"), t("2027.4", "Apr 2027"), "")]
    bpass = f'''<div class="bpx rv" style="--d:200ms"><div class="bp"><div class="bpm">
<div class="bpt"><span>BOARDING PASS</span><span><em><i class="bpen">PASSENGER{t(" · ", "")}</i>{t("乘客", "")}</em>{t("企业家 / 创始人", "Entrepreneurs &amp; founders")}</span></div>
<div class="bpr"><div class="bpf"><em>FROM{t(" · 出发", "")}</em><b>{t("企业当下的真问题", "Your company&rsquo;s real question")}</b></div>{route}<div class="bpf to"><em>TO{t(" · 抵达", "")}</em><b>{t("属于自己的判断", "Your own judgment")}</b></div></div>
<div class="hcta"><a class="btn" href="apply.html">{t("填写申请表", "Fill in the application")} {ico("arrow")}</a>{brochure("lnk dk")}</div></div>
<div class="bps">{"".join(f'<div><em>{a}</em><b>{b}</b>{f"<small>{c}</small>" if c else ""}</div>' for a, b, c in stub)}<i class="bpbar" aria-hidden="true"></i></div></div></div>'''
    facts4 = [(t("开学", "Starts"), t("2027 年 4 月", "April 2027")), (t("上课地点", "Where"), t("南方科技大学及产业一线", "SUSTech and industry sites")), (t("研修周期", "Duration"), t("1 年，每月 1 次（周六、周日）", "1 year, monthly (Sat &amp; Sun)")), (t("学费", "Tuition"), t("19.8 万元", "RMB 198,000"))]
    # 顶部（12-07 用户要求权威风格，选“左文右图”）；登机牌移到页底申请区之前
    apx_zh = f'''<div class="apxg"><div class="apxl">{sh("Apply · 在线申请", "2027，<br>带着一个<span class=gr>真问题</span>出发", "在线填写申请表约需 3–5 分钟。提交后，项目团队将在 3 个工作日内与你联系。")}<div class="apxc rv"><a class="btn" href="apply.html">填写申请表 {ico("arrow")}</a>{brochure("lnk dk")}</div></div>'''
    apx_en = sh("Apply", "2027: set out with a <span class=gr>real question</span>", "The online application takes 3–5 minutes. After you apply, the program team will contact you within 3 working days.") + '\n<div class="apxg">' + bpass
    body = f'''<section class="ahx"><div class="wrap ahxg"><div class="ahxt">
<p class="ahxe rv">{t("2027 年入学", "2027 Entry")}<span>Admissions</span></p>
<h1 class="rv" style="--d:100ms">iLEAP<br><span class="gr">{t("企业家培养计划", "Business Leaders Program")}</span></h1>
<p class="ahxl rv" style="--d:180ms"><img src="assets/img/brand/sustech_eic_white_trim.png" alt="{t("南方科技大学 创新创业学院", "SUSTech School of Innovation and Entrepreneurship")}"></p>
<div class="ahxc rv" style="--d:260ms">{brochure("lnk")}</div></div>
<figure class="ahxp rv" style="--d:200ms"><img src="assets/img/brand/campus_wide.jpg" alt="{t("南方科技大学校园建筑", "SUSTech campus architecture")}"></figure></div>
<div class="wrap"><dl class="ahxf rv" style="--d:340ms">{"".join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in facts4)}</dl></div></section>''' + subnav([("dean", t("院长寄语", "Dean&rsquo;s message")), ("about", t("关于 iLEAP", "About")), ("who", t("适合谁", "Who it&rsquo;s for")), ("program", t("研修体系", "Program")), ("lens", t("多种视角", "Perspectives")), ("mentors", t("导师", "Mentors")), ("gain", t("你将带走", "What you gain")), ("facts", t("学费与证书", "Fee &amp; certificate")), ("process", t("申请流程", "Process")), ("faq", t("常见问题", "FAQ")), ("apply", t("申请", "Apply"))]) + f'''
{dean_block()}










<section class="light iis" id="about"><div class="wrap"><div class="iih">{sh(t("About · 关于 iLEAP", "About"), t("培养企业家在<br><span class=gr>科技变革时代的判断力</span>", "Developing entrepreneurs&rsquo; judgment<br><span class=gr>for an era of technological change</span>"))}</div>
<div class="wyx"><div class="wrap">
<div class="wyh"><div class="lab rv">{t("Why now · 为什么是现在", "Why now")}</div>
<p class="wye rv" style="--d:100ms">{t('AI 让<span class="wa">答案</span>触手可及。<br>越是如此，<br class="mbr">越考验企业家的<span class="wj">判断</span>力。', 'AI puts <span class="wa">answers</span> within easy reach.<br>All the more, it tests an entrepreneur&rsquo;s <span class="wj">judgment</span>.')}</p></div>
<div class="wyf rv" aria-hidden="true"><div class="wyg">{"".join(f'<span class="z{(k*7)%5}" style="--d:{(k*37)%1400}ms;--o:{.3 + ((k*53)%60)/100:.2f};--tw:{3 + (k*13)%5}s;--td:{(k*29)%40/10}s">{t("答案", "answer")}</span>' for k in range(264))}</div><div class="wyj"><i></i><u></u><b>{t("判断", "judgment")}<small>{t("Judgment", "")}</small></b></div></div>
<ol class="wyr">{"".join(f'<li class="rv" style="--d:{k*120}ms"><span class="wyn">0{k+1}</span><b>{h}</b><p>{q}</p></li>' for k, (h, q) in enumerate(zip(t(["技术的演进越来越快", "经验的有效期越来越短", "关键决策仍需独立判断"], ["Technology evolves ever faster", "Experience expires ever sooner", "Key decisions still call for independent judgment"]), t(["当答案触手可及，提出真问题、作出独立判断，反而成了最稀缺的能力。", "企业家真正需要的，是在全新变量下，一次次重新形成判断的能力。", "AI 可以给出十种选项，选哪一个、投入多少，只能由掌舵者拍板。"], ["When answers are within easy reach, asking real questions and making independent judgments become the scarcest abilities of all.", "What entrepreneurs really need is the ability to form judgment anew, again and again, as the variables change.", "AI can offer ten options; which one to choose and how much to commit is still the leader&rsquo;s call."]))))}</ol>
<a class="lnk wyk rv" href="about.html#name">{t("了解 iLEAP 的理念", "More about the iLEAP philosophy")} {ico("arrow")}</a>
</div></div>
</div></section>

<section class="paper adw" id="who"><div class="wrap adwg"><div>{sh(t("Who · 适合人群", "Who"), t("你带来的问题，<br>也许是这样的", "The question you bring<br>may look like one of these"))}<p class="adwq rv">{t("iLEAP 面向各行业的企业家，无论是否有技术背景。在这里，懂产业的人与懂技术的人，围绕同一个问题坐到一起。", "iLEAP is for entrepreneurs in every industry, with or without a technical background. Here, people who know industry and people who know technology sit down around the same question.")}</p><figure class="adwf rv"><img src="assets/img/gallery/合影_课堂合影.jpg" alt="{t("往期学员", "Past participants")}" loading="lazy"><figcaption>{t("往期学员在课堂", "Past participants in class")}</figcaption></figure></div>
<div><ul class="adak">{asks}</ul><div class="adwr rv"><em>{t("适合人群", "Who should apply")}</em><ol>{"".join(f"<li>{w}</li>" for w in A["who"])}</ol></div></div></div></section>

<section class="pgr" id="program"><div class="wrap">{sh(t("Program · 研修体系", "Program"), t("一年的研修，<br>从一个真实的经营问题开始", "A year of study<br>that begins with a real business question"))}
<div class="pgrw"><svg class="pgrl" aria-hidden="true"><defs><mask id="pgrm" maskUnits="userSpaceOnUse"><path class="m" pathLength="1"/></mask></defs><path class="d" mask="url(#pgrm)"/><g class="pgrtip"><circle r="11"/><circle r="4.5"/></g></svg>
<div class="pgrs rv"><i class="pgrd"></i>{doodle("chat", "hdw")}<div><b>{t("一个真实的经营问题", "A real business question")}</b><span>{t("带着问题来，<br class=mbr>在一年里不断重新提问。<br>每人带来一个真问题，<br class=mbr>每组共创一个课题。", "One real question from each of you, one project for each group")}</span></div></div>
{pstops}
<div class="pgre rv"><i class="pgrd"></i>{doodle("flag", "hdw")}<div><b>{t("企业创新成果路演会", "iLEAP Innovation Showcase")}</b><span>{t("小组发布课题成果，带着重新提出的问题回到企业", "Groups present their projects and take sharper questions back to their companies")}</span></div></div>
</div></div></section>

<section class="pvs" id="lens"><div class="wrap">{sh(t("Perspectives · 多种视角", "Perspectives"), t("一个问题，多种视角", "One question, many perspectives"), t("同一个抉择，科学家、投资人、产业专家和跨行业的同学，会从各自的角度追问。", "Scientists, investors, industry experts and peers from other industries each press on the same decision from their own angle."), row=True)}
<div class="pvsbar rv"><div class="pvsb">{pvtabs}</div><div class="pvsa"><button type="button" class="pvsp" aria-label="{t("上一个", "Previous")}">{ico("arrow")}</button><button type="button" class="pvsx" aria-label="{t("下一个", "Next")}">{ico("arrow")}</button></div></div></div>
<div class="pvst rv" tabindex="0" aria-label="{t("左右滑动查看下一个抉择", "Swipe to see the next decision")}">{pvrows}</div></section>

<section class="adm2" id="mentors"><div class="wrap"><div class="adm2h">{sh(t("Mentors · 导师与专家", "Mentors"), t("与领军科学家、企业家<br>和战略学者同行", "Alongside leading scientists,<br>entrepreneurs and strategists"))}<div class="adm2s rv"><p>{t("导师按研修主题与小组课题动态匹配。", "Mentors are matched to each module and each group&rsquo;s project.")}</p><a class="lnk" href="faculty.html">{t("查看导师与专家", "Meet the mentors")} {ico("arrow")}</a></div></div><ul class="admr2">{roles}</ul></div>{mq2}<div class="wrap"><p class="admn rv">{t("以上为往期授课的部分导师与专家。导师库持续扩充，具体授课导师根据研修主题与教学安排确定。", "Shown here are some of the mentors and experts who have taught in past cohorts. The mentor pool keeps growing; the specific mentors are arranged according to the modules and teaching plan.")}</p></div></section>

<section class="paper adg" id="gain"><div class="wrap">{sh(t("Outcome · 研修收获", "Outcomes"), t("带着一个真问题来，<br>一年后，你能带走什么？", "Arrive with a real question.<br>What do you take away a year later?"))}<div class="adg3 g3">{gain}</div></div></section>

<section class="light adfs" id="facts"><div class="wrap">{sh(t("Fee &amp; Certificate · 学费与证书", "Fee &amp; Certificate"), t("学费与结业证书", "Tuition and certificate"))}<ul class="fcs rv"><li><div><em>{F["fee"][0]}</em><b>{F["fee"][1]}</b><p>{fee_note}</p></div></li><li><div><em>{F["cert"][0]}</em><b>{t("南方科技大学结业证书", "SUSTech certificate of completion")}</b><p>{t("完成研修后颁发", "Awarded on completing the program")}</p></div></li><li><div><em>{t("研修周期", "Duration")}</em><b>{t("1 年", "1 year")}</b><p>{t("每月 1 次（周六、周日）", "One weekend a month (Saturday and Sunday)")}</p></div></li><li><div><em>{t("上课地点", "Location")}</em><b>{t("南方科技大学 · 深圳", "SUSTech, Shenzhen")}</b><p>{t("部分前沿 Lab 研学与实战工作坊走进实验室、科技企业和产业一线，可能安排在国内其他城市", "Some Frontier Lab sessions and hands-on workshops take place in labs, tech companies and industry sites, possibly in other cities in China")}</p></div></li></ul></div></section>

<section class="paper ads" id="process"><div class="wrap">{sh(t("Process · 申请流程", "Process"), t("从申请到入学", "From application to enrollment"))}<ol class="adst">{steps}</ol></div></section>

<section class="light" id="faq"><div class="wrap ad2"><div>{sh(t("FAQ · 常见问题", "FAQ"), t("常见问题", "Frequently asked questions"))}</div><div class="faqs">{faq}<a class="ldmini rv" href="#lead"><img src="assets/img/brand/lead.jpg" alt="" loading="lazy"><span>{t("没找到答案？", "Didn&rsquo;t find your answer?")}<b>{t("直接问我", "Ask me directly")} {ico("arrow")}</b></span></a></div></div></section>

<section class="bph vA apx{t(" apxn", "")}" id="apply">{sky}<div class="wrap">{t(apx_zh, apx_en)}
{lead_card()}</div></section>{disc()}'''
    page("admissions.html", t("2027 年入学", "2027 Entry"), t("iLEAP 企业家培养计划 2027 年入学申请：2027 年 4 月开学，全年 12 次集中研修。在线报名与常见问题。", "iLEAP Business Leaders Program, 2027 entry: starting April 2027, 12 modules across the year. Apply online and read the FAQ."), body, dark=True, cls="adx")

# ════════════════ 在线申请表（独立的白底页面，只做填表一件事） ════════════════
def apply_page():
    A, Z = C.ADMIT, CZ.ADMIT
    F, ZF = A["form"], Z["form"]
    def txt(name, label, req=False, **kw):
        attrs = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in kw.items())
        return f'<label class="fld"><span>{label}{" *" if req else ""}</span><input name="{name}"{" required" if req else ""}{attrs}></label>'
    OTH = t("其他", "Other")
    def other_box(name, n):  # 选“其他”时出现，提交时合并为“其他：……”
        return f'<input class="oth" name="{name}__other" maxlength="{n}" placeholder="{t("请注明", "Please specify")}" aria-label="{t("请注明", "Please specify")}" hidden>'
    def chips(name, label, labels, values, multi=False, other=0):
        its = "".join(f'<label class="chip"><input type="{"checkbox" if multi else "radio"}" name="{name}" value="{esc(v)}"><span>{x}</span></label>' for x, v in zip(labels, values))
        hint = f'<em>{t("可多选", "Select all that apply")}</em>' if multi else ""
        return f'<fieldset class="chips"><legend>{label}{hint}</legend><div>{its}</div>{other_box(name, other) if other else ""}</fieldset>'
    def pick(name, label, labels, values, req=False, other=0, multi=False):  # 自绘下拉（单选／多选）
        opts = "".join(f'<li role="option" tabindex="-1" data-v="{esc(v)}">{x}</li>' for x, v in zip(labels, values))
        hint = f'<em class="ddh">{t("可多选", "Select all that apply")}</em>' if multi else ""
        return (f'<div class="fld dd1"{" data-req" if req else ""}{" data-multi" if multi else ""}><span id="lb-{name}">{label}{" *" if req else ""}{hint}</span><input type="hidden" name="{name}">'
                f'<div class="dd1w"><button type="button" class="dd1b" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="lb-{name}"><em>{t("请选择", "Please select")}</em><i aria-hidden="true"></i></button>'
                f'<ul class="dd1l" role="listbox" aria-labelledby="lb-{name}" hidden>{opts}</ul></div>{other_box(name, other) if other else ""}</div>')
    SEC_DD = {"01": "s1", "02": "t4", "03": "t1", "04": "s3"}
    def sec(n, title, *parts): return f'<section class="fsec"><span class="fstape" aria-hidden="true"></span>{doodle(SEC_DD[n], "hdw fsdd")}<h2><b>{n}</b><span class="fsh">{title}</span></h2>' + "\n".join(parts) + '</section>'
    def row(*parts): return '<div class="fr2">' + "".join(parts) + '</div>'
    inds = "".join(f'<option value="{esc(v)}">{x}</option>' for x, v in zip(A["industries"], Z["industries"]))
    pat = t(r"^1[3-9]\d{9}$", r"^\+?[0-9 ()\-]{6,20}$")
    industry = pick("industry", t("所属行业", "Industry"), A["industries"], Z["industries"], True, 40)
    topic = f'<label class="fld"><span>{t("你想带进 iLEAP 的真问题", "The real question you want to bring to iLEAP")}</span><textarea name="topic" rows="4" maxlength="1000" placeholder="{t("例如：主业增长放缓，带着现有优势，下一步该往哪个新领域投入？", "e.g. our core business is slowing; with the strengths we have, which new field should we invest in next?")}"></textarea><small class="fhint">{t("写下你此刻的问题就好，它是起点。一年里，它会被不断重新定义。", "Just write the question as you see it now. It is a starting point, and it will be redefined throughout the year.")}</small></label>'
    s1 = sec("01", t("你的信息", "About you"),
             row(txt("name", t("姓名", "Name"), True, autocomplete="name"), txt("phone", t("手机", "Phone"), True, inputmode="tel", autocomplete="tel", pattern=pat)),
             row(txt("wechat", t("微信号", "WeChat ID"), autocomplete="off"), txt("email", t("邮箱", "Email"), type="email", autocomplete="email")))
    s2 = sec("02", t("你的企业", "Your company"),
             row(txt("company", t("企业名称", "Company"), True, autocomplete="organization"), txt("title", t("职务", "Title"), True, autocomplete="organization-title")),
             row(industry, txt("city", t("企业所在城市", "City where the company is based"), autocomplete="address-level2")),   # 12-20 去掉“你在企业中的身份”（与职务重复）
             row(pick("stage", t("企业成立时间", "Years since founding"), F["stage"], ZF["stage"]), pick("listed", t("上市情况", "Listing status"), F["listed"], ZF["listed"])),
             row(pick("staff", t("融资阶段", "Funding stage"), F["funding"], ZF["funding"], other=20), pick("revenue", t("上一年度营业收入", "Revenue last year"), F["revenue"], ZF["revenue"])))  # staff 字段存“融资阶段”
    s3 = sec("03", t("你带来的问题", "The question you bring"),
             row(pick("focus", t("你正在面对哪些关键抉择", "Which key decisions are you facing"), F["focus"], ZF["focus"], other=60, multi=True),
                 pick("labs", t("感兴趣的前沿方向", "Frontier directions you are interested in"), [r[1] for r in C.LABS] + [OTH], [r[1] for r in CZ.LABS] + ["其他"], other=60, multi=True)), topic)
    s4 = sec("04", t("其他", "And finally"),
             row(pick("channel", t("你从哪里了解到 iLEAP", "How did you hear about iLEAP"), F["channel"], ZF["channel"], other=40),
                 txt("referrer", t("推荐人（如有）", "Referred by (if any)"), autocomplete="off")))
    body = f'''<header class="aph"><a href="index.html" class="aplogo" aria-label="{t("iLEAP 首页", "iLEAP home")}"><img src="assets/img/brand/ileap_h_color_trim.png" alt="{S["name"]}"></a>
<nav><a class="apback" href="admissions.html">{ico("arrow")}{t("返回招生页", "Back to admissions")}</a><a class="lang" href="{other("apply.html")}" hreflang="{t("en", "zh-CN")}" lang="{t("en", "zh-CN")}" aria-label="{t("Switch to English", "切换到中文")}"><b{" class=on" if L == "zh" else ""}>中</b><i></i><b{" class=on" if L == "en" else ""}>EN</b></a></nav></header>
<div class="apwrap apgrid"><div class="apmain">
<div class="aphd"><p class="apk">{t("iLEAP 企业家培养计划 · 2027 年入学", "iLEAP Business Leaders Program · 2027 entry")}</p><h1>{t("在线申请表", "Application form")}</h1>
<p>{t("填写约需 3–5 分钟，带 * 的为必填项。提交后，项目团队将在 3 个工作日内与你联系。", "This takes 3–5 minutes. Fields marked * are required. After you apply, the program team will contact you within 3 working days.")}</p></div>
<form class="apform" id="applyForm" novalidate>
<input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
{s1}
{s2}
{s3}
{s4}
<div class="apsub"><label class="agree"><input type="checkbox" name="agree" required><span>{t("我同意项目团队使用以上信息与我联系，信息仅用于本次招生。", "I agree that the program team may use this information to contact me. It will be used for this admissions round only.")}</span></label>
<button class="btn lg" type="submit">{t("提交申请", "Submit application")} {ico("arrow")}</button><p class="fmsg" role="status" aria-live="polite"></p></div></form>
<div class="apdone" id="applyDone" hidden tabindex="-1"><i>{ico("check")}</i><h1>{t("申请已提交", "Application received")}</h1><p>{t("感谢你的申请。项目团队将在 3 个工作日内与你联系。", "Thank you for applying. The program team will contact you within 3 working days.")}</p><a class="btn lg" href="admissions.html">{t("返回招生页", "Back to admissions")}</a></div>
<p class="apft">{t("咨询邮箱", "Enquiries")}　<a href="mailto:{S["email"]}">{S["email"]}</a></p></div><aside class="apc aplead">{lead_card()}</aside></div>'''
    page("apply.html", t("2027 年入学在线申请", "Apply for 2027 entry"), t("iLEAP 企业家培养计划 2027 年入学在线申请表。", "Online application form for iLEAP Business Leaders Program, 2027 entry."), body, dark=False, cls="applyp", bare=True)

def notfound():
    body = f'''<section class="nf"><canvas class="field" aria-hidden="true"></canvas><div class="wrap">{alogo("v", "white", "nflogo", S["name"], True)}<div class="lab">404</div><h1>{t("这一页还在飞跃途中", "This page is still mid-leap")}</h1><p>{t("你访问的页面不存在或已移动。", "The page you are looking for does not exist or has moved.")}</p><a class="btn lg" href="index.html">{t("返回首页", "Back to home")}</a></div></section>'''
    page("404.html", t("页面未找到", "Page not found"), t("页面未找到", "Page not found"), body)

# ── 生成 ──
OUT.mkdir(exist_ok=True)
for L, C in (("zh", CZ), ("en", CE)):
    S = C.SITE
    for f in (home, about, program, workshops, lab, labs, faculty, community, admissions, apply_page, notfound): f()
L, C, S = "zh", CZ, CZ.SITE
shutil.copy(HERE / "site.css", OUT / "assets/css/site.css")
(OUT / "assets/js/site.js").write_text((HERE / "site.js").read_text(encoding="utf-8") + (HERE / "hero-variants.js").read_text(encoding="utf-8") + (HERE / "deck.js").read_text(encoding="utf-8"), encoding="utf-8")
# 网站图标取自官方 LOGO（弧形＋iLEAP 字标），文件 assets/img/brand/icon-32/180/512.png
pages = ["", "about.html", "program.html", "lab.html"] + [f"lab-{r[0]}.html" for r in CZ.LABS] + [f"workshop-{k}.html" for k in CZ.WORKSHOP_KEYS] + ["faculty.html", "community.html", "admissions.html", "apply.html"]
(OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f'<url><loc>{S["domain"]}/{lp}{p}</loc><lastmod>{datetime.date.today()}</lastmod></url>' for lp in ("", "en/") for p in pages) + '</urlset>\n', encoding="utf-8")
(OUT / "robots.txt").write_text(f'User-agent: *\nAllow: /\nSitemap: {S["domain"]}/sitemap.xml\n', encoding="utf-8")
# 分享卡片图
og = OUT / "assets/img/brand/og.jpg"
if not og.exists(): shutil.copy(OUT / "assets/img/brand/campus_wide.jpg", og)
# 检查引用的图片是否都在
html = "".join(p.read_text(encoding="utf-8") for p in list(OUT.glob("*.html")) + list(OUT.glob("en/*.html")))
miss = sorted({m for m in re.findall(r"(?<!\.\./)assets/img/[^\"')\s?]+", html) if not (OUT / m).exists()})
print("已生成", len(list(OUT.glob("*.html"))), "个中文页面 +", len(list(OUT.glob("en/*.html"))), "个英文页面 →", OUT, "｜缺图：" + "、".join(miss) if miss else "｜图片齐全")
