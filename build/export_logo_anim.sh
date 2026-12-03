#!/bin/zsh
# 导出动态 LOGO：逐帧截图（logo_render.html 按时间点冻结动画）→ ffmpeg 合成 MP4 / GIF / 透明 MOV
# 运行前需在 site/ 目录起本地服务：python3 -m http.server 8799
set -e
HERE=${0:A:h}; SITE=$HERE/../site
OUT="/Users/yangsusu/Documents/iLEAP/00_通用资料/03_品牌VI/iLEAP/动态LOGO"; mkdir -p "$OUT"
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TMP=$(mktemp -d); cp $HERE/logo_render.html $SITE/_t_render.html
FPS=25; DUR=4200
# 名称 | kind | tone | 背景 | 窗口 | LOGO 宽
VARS=(
 "竖版_彩色_白底|v|color|white|1080,1080|720px"
 "竖版_白色_品牌蓝底|v|white|brand|1080,1080|720px"
 "横版_彩色_白底|h|color|white|1920,680|1500px"
 "横版_白色_深色底|h|white|night|1920,680|1500px"
 "竖版_彩色_透明底|v|color|none|1080,1080|720px"
 "竖版_白色_透明底|v|white|none|1080,1080|720px"
 "横版_彩色_透明底|h|color|none|1920,680|1500px"
 "横版_白色_透明底|h|white|none|1920,680|1500px"
)
render() {  # $1 名称 ...
  local name=$1 kind=$2 tone=$3 bg=$4 win=$5 w=$6 d=$TMP/$1; mkdir -p $d
  local n=$(( DUR * FPS / 1000 )) i=0; mkdir -p $TMP/prof_$name
  while (( i <= n )); do
    local t=$(( i * 1000 / FPS ))
    "$CH" --headless=new --user-data-dir=$TMP/prof_$name --disable-gpu --hide-scrollbars --default-background-color=00000000 --window-size=$win --virtual-time-budget=1500 \
      --screenshot=$d/f_$(printf %04d $i).png "http://127.0.0.1:8799/_t_render.html?kind=$kind&tone=$tone&bg=$bg&w=$w&t=$t" >/dev/null 2>&1
    i=$(( i + 1 ))
  done
  if [[ $bg == none ]]; then
    ffmpeg -loglevel error -y -framerate $FPS -i $d/f_%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le "$OUT/iLEAP动态LOGO_$name.mov"
  else
    ffmpeg -loglevel error -y -framerate $FPS -i $d/f_%04d.png -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart "$OUT/iLEAP动态LOGO_$name.mp4"
    local gw=$([[ $kind == v ]] && echo 640 || echo 960)
    ffmpeg -loglevel error -y -framerate $FPS -i $d/f_%04d.png -vf "fps=20,scale=$gw:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a" "$OUT/iLEAP动态LOGO_$name.gif"
  fi
  echo "完成：$name（$(ls $d | wc -l | tr -d " ") 帧）"
}
for v in $VARS; do IFS='|' read -r a b c e f g <<< "$v"; render $a $b $c $e $f $g & done
wait
rm -f $SITE/_t_render.html; rm -rf $TMP
echo "全部导出 → $OUT"
