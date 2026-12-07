"""多种视角便签用的手写字体（霞鹜文楷，OFL 开源授权）子集。
便签上的问题有改动时运行：先 python3 生成网站.py，再用装了 fonttools 的 Python 运行本脚本，最后再生成一次网站。
完整字体放在 00_通用资料/03_品牌VI/字体/LXGWWenKai-Regular.ttf（不进网站仓库）。"""
import re, html, pathlib
from fontTools import subset
B = pathlib.Path(__file__).resolve().parent
SRC = B.parents[1] / "00_通用资料/03_品牌VI/字体/LXGWWenKai-Regular.ttf"
OUT = B.parent / "site/assets/fonts/wenkai-notes.woff2"
chars = set(" 0123456789?？，。、；：！“”‘’（）—…,.;:!'\"()-")
for f in ["admissions.html", "en/admissions.html"]:
    s = (B.parent / "site" / f).read_text(encoding="utf-8")
    for li in re.findall(r'<li class="pvsn[^"]*">(.*?)</li>', s, re.S):
        chars |= set(html.unescape(re.sub(r"<em>.*?</em>|<[^>]+>", "", li)))
    for sg in re.findall(r'<p class="adnsig"><span>(.*?)</span>', s):  # 院长寄语落款
        chars |= set(html.unescape(sg))
opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = ["*"]; opt.name_IDs = ["*"]
f = subset.load_font(str(SRC), opt); sb = subset.Subsetter(opt); sb.populate(text="".join(chars)); sb.subset(f)
subset.save_font(f, str(OUT), opt)
print(f"{len(chars)} 个字符 → {OUT.name} {OUT.stat().st_size // 1024} KB")
