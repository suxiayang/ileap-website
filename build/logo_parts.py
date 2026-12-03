# 从官方透明底 PNG 切出动态 LOGO 的各个部件（弧形、i 的点与竖、L E A P、分隔线、中英文）
# 运行：python3 logo_parts.py  → 输出到 ../site/assets/img/brand/anim/ ，并生成 logo_parts.json（位置百分比）
import json, pathlib, subprocess
HERE = pathlib.Path(__file__).parent
SRC = pathlib.Path("/Users/yangsusu/Documents/iLEAP/00_通用资料/03_品牌VI/iLEAP/iLEAP 企业家培养计划 LOGO更新/3. 透明底PNG")
OUT = HERE.parent / "site/assets/img/brand/anim"; OUT.mkdir(parents=True, exist_ok=True)
CROP = str(HERE / "tools/cropr")   # 由 tools/cropr.swift 编译（swiftc -O tools/cropr.swift -o tools/cropr）
P = 4
LAY = {
 "v": dict(size=(996, 918), files={"color": "2. 竖版LOGO.png", "white": "2. 竖版LOGO（白色）.png"}, parts={
   "arc": (138, 83, 704, 226), "idot": (114, 270, 164, 321), "istem": (114, 344, 164, 532),
   "L": (232, 270, 350, 532), "E": (370, 270, 489, 532), "A": (503, 270, 686, 532), "P": (700, 270, 846, 532),
   "rule": (114, 599, 681, 605),
   **{f"zh{i}": (x0, 659, x1, 738) for i, (x0, x1) in enumerate([(117, 196), (235, 308), (349, 424), (464, 539), (578, 655), (696, 769), (807, 880)])},
   "en": (120, 776, 881, 833)}),
 "h": dict(size=(1881, 664), files={"color": "3. 横版LOGO.png", "white": "3. 横版LOGO（白色）.png"}, parts={
   "arc": (169, 107, 735, 250), "idot": (145, 294, 195, 345), "istem": (145, 368, 195, 556),
   "L": (263, 294, 381, 556), "E": (401, 294, 520, 556), "A": (534, 294, 717, 556), "P": (731, 294, 877, 556),
   "vrule": (921, 294, 928, 556), "zh": (972, 341, 1735, 419), "en": (972, 457, 1735, 515)}),
}
meta = {}
for k, d in LAY.items():
    W, H = d["size"]; meta[k] = {"w": W, "h": H, "parts": {}}
    for part, (x0, y0, x1, y1) in d["parts"].items():
        x, y, w, h = x0 - P, y0 - P, x1 - x0 + 1 + 2 * P, y1 - y0 + 1 + 2 * P
        col = OUT / f"{k}_color_{part}.png"
        subprocess.run([CROP, str(SRC / d["files"]["color"]), str(x), str(y), str(w), str(h), str(col)], check=True)
        # 白色版由彩色版填白生成：官方白色 PNG 的弧形是条纹镂空，叠在彩色底上会出现竖纹
        subprocess.run([str(HERE / "tools/whiten"), str(col), str(OUT / f"{k}_white_{part}.png")], check=True)
        meta[k]["parts"][part] = [round(x / W * 100, 3), round(y / H * 100, 3), round(w / W * 100, 3), round(h / H * 100, 3)]
(HERE / "logo_parts.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
print("parts:", sum(len(v["parts"]) for v in meta.values()) * 2)
