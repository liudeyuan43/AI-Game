"""Prepare a standalone offline asset tree from the current browser release."""
import pathlib, re, shutil, sys
Path=pathlib.Path
output=Path(sys.argv[1])
version=sys.argv[2]
source=Path("game")
html=(source/"play.html").read_text()
html=html.replace('<body data-quickplay>','<body>').replace('id="full"','id="full" hidden')
html=html.replace('如果一直停在这里，请用 Chrome 打开链接并允许 JavaScript。','若长时间停留，请更新 Android 系统 WebView。')
html=html.replace('单机模式 · 本地存档','离线单机 · 本地存档')
html=re.sub(r'V \d+\.\d+\.\d+</footer>', f'完整版 {version}</footer>',html)
html=html.replace('</style>', '''html,body{height:100%;width:100%}
section,canvas,#overlay{left:0;top:0}
#overlay[hidden]{display:none}
</style>''')
for file in set(re.findall(r'(?:src="|url\()([a-z0-9.\-]+)',html)):
    if file.endswith(".js"):
        code=(source/file).read_text()
        code=code.replace('请重新加载，或用 Chrome 打开游戏链接。','请重新加载，或重启游戏。')
        code=code.replace('拖动或 WASD 移动，空格闪避。','拖动移动，点右下角闪避。')
        code=code.replace('连斩进入狂热。</small>', '连斩进入狂热。<br>每波开始自动存档，撤离结算会结束本局。</small>')
        (output/file).write_text(code)
    else:
        shutil.copyfile(source/file, output/file)
(output/"index.html").write_text(html)
