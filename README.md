# AI-Game · 我的小游戏

大家好，我是个刚入门的独立游戏开发者，正用 AI 帮我把脑子里的玩法做成能玩的小游戏。我喜欢轻量、容易上手的休闲游戏，最好玩完一局还想再来一局。

这里会分享我边学边做的作品和源码。欢迎下载试玩！哪儿好玩、哪儿卡手，或者你有个想试试的玩法，都欢迎[来聊聊](https://github.com/liudeyuan43/AI-Game/issues)。

## 末日余烬 · 1.7.0

一款用 AI 辅助开发的离线单机肉鸽。你扮演地球战士刘德林，深入蚀星营救公主。拖动走位，自动攻击，弹药无限。倒下后，带上晶核去刘德元的商店，再出发。

**[下载安卓版 APK](https://raw.githubusercontent.com/liudeyuan43/AI-Game/refs/heads/main/downloads/AshenFront-1.7.0-Full.apk)**　·　[下载离线网页版](https://raw.githubusercontent.com/liudeyuan43/AI-Game/refs/heads/main/downloads/AshenFront-1.7.0.html)　·　**[提个玩法建议](https://github.com/liudeyuan43/AI-Game/issues/new?template=feedback.md)**　·　[报告故障](https://github.com/liudeyuan43/AI-Game/issues/new?template=bug.md)

### 这次能遇见哪些异兽？

打开「图鉴 → 异兽」，可以按类别查看 65 种异兽的动作、能力、首次登场波次和遭遇记录。普通怪的强化变体不单独计数。首次进入新版时，图鉴从当前进度开始记录。

| 类别 | 数量 | 玩法 |
| --- | ---: | --- |
| 普通 | 30 | 留意沙蝎尾针、月耳兽跳扑和钳卫夹击 |
| 特殊 | 15 | 趁水母治疗、蓝壁卫开盾前优先解决它们 |
| 精英 | 10 | 观察甲王冲撞的预警线，绕开星核使的三连落星 |
| 小首领 | 5 | 第 5、15、25 波各一名，第 35 波昼夜接力 |
| 大首领 | 4 | 第 10、20、30、40 波各一名 |
| 终极首领 | 1 | 与公主联手挑战三阶段星蚀女皇 |

[![65 种异兽与首次登场波次](docs/atlas170.png)](docs/atlas170.png)

**新开一局**时，点首页的「开局」切换六套装备。普通波跟随彩色箭头参加限时事件，完成后下一次闪避会触发大招。也可以在补给站加码，用额外风险换取武器升阶券。

## 想听听你打完第一局的感受

哪一刻让你想再来一局？哪一波开始觉得重复？有没有一组卡牌强到让你不想再选别的？[到试玩反馈集中帖留一句话](https://github.com/liudeyuan43/AI-Game/issues/1)，告诉我波次和当时的搭配就很有帮助。看到相同意见可以点 👍，也欢迎提交 PR。

## 上手

- 安卓 8.0 及以上，使用系统 WebView。安装过旧版官方 APK 的玩家请直接覆盖安装，卸载会清除本地存档。也可以下载 HTML，用现代浏览器打开。两个版本的进度各自保存。
- 拖动移动，点右下角闪避。电脑端用 WASD 和空格。每波开始自动存档。暂停菜单可切换音乐和音效，查看卡组、路线与据点。
- 捡到好牌就试试联动。12 种武器可混搭近战和远程。每 5 波遇到首领，每 10 波迎战大首领。
- 普通波跟着雷达上的金色菱形找要塞。圈内伤害为 2.5 倍，守住 10 秒后可选一个传奇词条，接下来 15 秒圈内伤害为 4 倍。红圈造成 3 次伤害或连续离圈超过 2 秒会中断。绿色十字是补给站。
- 主线约 30 分钟。通过 40 波并获得 19,000 分后进入最终战。通关可以结算，也可以带着当前组合进入无尽模式。

![要塞守卫战，红圈显示即将落下的攻击](docs/release-wide.png)

## 从源码运行

需要 Python 3.9+。图片、动画与音频已随仓库提供，运行游戏无需 AI 服务或密钥。

```sh
python3 build.py
python3 -m http.server 8080 --directory game --bind 127.0.0.1
```

打开 http://127.0.0.1:8080/ ，或直接双击生成的 `game/index.html`。修改源码后重新构建。

### 自行构建 Android

Linux 下需要 Bash、Python 3（命令为 python）、zip、JDK 17、Android SDK Platform 35 和 Build Tools 35.0.0。设置 ANDROID_HOME 指向 SDK 根目录。如使用其他兼容版本，可设置 BUILD_TOOLS_VERSION。

```sh
python build.py
bash android/build.sh
```

APK 输出到项目根目录。首次构建在 `android/.signing/` 生成本地签名，请妥善保管并避免上传。自行签名的安装包无法覆盖官方版，建议使用独立测试设备或模拟器。

| 文件 | 内容 |
| --- | --- |
| game.js、src.html | 主循环、战斗、商店与界面 |
| campaign.js、terrain.js | 主线、剧情、地图与无尽模式 |
| cards.js、fortress.js | 卡牌联动、要塞、传奇词条 |
| bestiary.js、zoo.css | 异兽图鉴、出场表和战斗行为 |
| encounters.js、visuals.js | 初始装备、限时事件、加码挑战和武器特效 |
| motion/、strike.js、art/ | 角色动画、近战动作与美术资源 |
| audio.js、audio/ | 音频混合与原创曲目，重新合成需 NumPy、SciPy 和 FFmpeg |
| android/ | 离线 WebView 容器和构建脚本 |

### 可选的动作资源构建

仓库已包含所有 WebP 图集。修改模型后，可在装有 C++17 编译器与 libwebp 开发库的 Linux 系统中执行以下命令，再重新运行 build.py。

```sh
g++ -O3 -std=c++17 motion/render.cpp -lwebp -o /tmp/ashen-original
/tmp/ashen-original
g++ -O3 -std=c++17 motion/menagerie.cpp -lwebp -o /tmp/ashen-menagerie
/tmp/ashen-menagerie
```

## 许可

本项目以 [MIT 许可](LICENSE) 开源。欢迎修改、分享和再发布，请保留许可声明。
