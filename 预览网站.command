#!/bin/bash
# 双击：在本机预览 iLEAP 品牌官网（http://127.0.0.1:8790），关闭终端窗口即停止
cd "$(dirname "$0")/site"
( sleep 1; open "http://127.0.0.1:8790/index.html" ) &
python3 -m http.server 8790 --bind 127.0.0.1
