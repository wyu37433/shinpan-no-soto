<div align="center">

# 审判之外 · BEYOND JUDGMENT

**《死亡笔记 × 川上富江 × 女神异闻录 × 弹丸论破》跨界互动视觉小说**

[![Live Play](https://img.shields.io/badge/在线试玩-GitHub%20Pages-00cfff?style=for-the-badge)](https://wyu37433.github.io/shinpan-no-soto/)
![Tech](https://img.shields.io/badge/HTML5%20%2B%20CSS3%20%2B%20ES6-零后端离线直开-e60012?style=for-the-badge)
![Assets](https://img.shields.io/badge/全量定制资产-147%20张%20%7C%2030%20张%20CG-ff007f?style=for-the-badge)

![审判之外 游戏封面](screenshots/cover.png)

</div>

---

## 游戏简介

**《审判之外（Beyond Judgment）》** 是一款零后端、纯原生前端（HTML5 + CSS3 + ES6 Canvas + Web Audio API）打造的跨界互动式网页 Galgame / 视觉小说。游戏支持直接在浏览器在线游玩，也支持下载后离线双击 `index.html` 本地运行。

- **完整剧本结构**：**12 章主线 + 隐藏富江视角线 × 4 条命运路线 × 5 大结局**（含理智 `SAN`、L 怀疑度、富江执着度、硫克兴致度四维动态判定）。
- **多画风动态切换**：融合《女神异闻录 5》红黑潮酷、《女神异闻录 3 Reload》深海蓝白水波与玻璃碎裂、《柚子社》暖光 Q 版日常、《伊藤润二》黑白网点惊悚与《弹丸论破》荧光粉高速言弹对质。
- **全量定制美术与高精 UI v2**：内置 **147 张** 二次元立绘、场景、道具与专属高精 UI 资产，涵盖哥特曜石激光对话框、角色色相光环姓名牌、动态月相日历 HUD、3D 记忆球体命运分支、天秤小游戏面板与无遮挡结局画框。
- **剧场级处决 / 重生与道具动画**：内置全高清 CG 剧场演出（河堤 18:25 睁眼复生 + 脉动血管、废弃厂房积水增殖、烈焰处刑、L 天秤锁链裁决、第 11 章审讯室言弹破防、湿润石墙暗格 3D 抽砖动画）以及 1080p 开幕 PV 与 4 首场景动态混音 BGM。

---

## 实机游玩截图展示

| 新版高精对话 UI 与月相日历 HUD | 3D 记忆球体与流光命运分支选项 |
| :---: | :---: |
| ![新版对话UI](screenshots/01_dialogue_v2.png) | ![命运分支选项](screenshots/02_fate_choice_v2.png) |

| 第 5 章废弃厂房死因验证实验台 | 第 11 章审讯室《弹丸论破》言弹对质 |
| :---: | :---: |
| ![废弃厂房实验台](screenshots/03_minigame_panel_v2.png) | ![审讯室言弹对质](screenshots/04_bullet_debate_v2.png) |

| 河堤 18:25 绝境复生剧场 CG | 湿润石砖墙暗格 3D 抽砖动画 |
| :---: | :---: |
| ![河堤复生CG](screenshots/05_rebirth_cg_v2.png) | ![石墙空洞抽砖动画](screenshots/06_brick_wall_v2.png) |

| 终局裁决：L 天秤锁链处刑演出 | 结局结算（哥特画框零遮挡呈现） |
| :---: | :---: |
| ![天秤裁决处刑CG](screenshots/07_exec_verdict_cg.png) | ![终局结算画面](screenshots/09_ending_screen_v2.png) |

### 案件档案与 30 张全量 CG 画廊

![30张全量CG画廊](screenshots/08_cg_gallery.png)

---

## 快速开始

### 方式一：在线直接试玩
直接访问 GitHub Pages 托管页面即可在电脑浏览器中畅玩：
> https://wyu37433.github.io/shinpan-no-soto/

### 方式二：本地离线游玩（Windows / macOS）
1. 克隆本仓库或点击页面右上角 **`Code` → `Download ZIP`** 下载压缩包并**全部解压缩**到本地文件夹（请勿直接在压缩包预览中打开）。
2. **Windows**：双击文件夹中的 `Start_Game.bat`（或直接用 Chrome / Edge 打开 `index.html`）。
3. **macOS / Linux**：直接双击 `index.html` 用浏览器打开即可零依赖运行。

---

## 操作说明

- **推进剧情**：鼠标左键 / `Space` / `Enter`
- **选关与画廊**：点击右上角菜单图标进入 **ARCHIVE 案件档案**，随时跳转 12 个章节、查看已解锁结局与 30 张高清 CG
- **视觉与音效设置**：点击右上角齿轮图标自由切换 BGM、自定义曲目、交互 SFX、P3R 深海蓝白动效与 5 套主题配色
- **第 11 章言弹对质**：先点击底部粉银言弹卡牌装填线索，再移动机械准星点击击碎飞过的红色矛盾证言

---

## 项目目录结构

```text
shinpan-no-soto/
├── index.html          # 主页面入口与全量图层结构
├── style.css           # 核心视觉风格与动态滤镜样式
├── tide.css            # 月面主菜单、档案室与过场视觉样式
├── ui_v2.css           # 高精二次元 UI v2 皮肤与专属动效系统
├── script_data.js      # 12 章 × 4 线完整剧本、30 张 CG 与资产索引
├── engine.js           # 状态机主引擎、小游戏与彩蛋交互控制器
├── tide.js             # 月面水波倒影与塔罗速选交互模块
├── judgment.js         # 高清 CG 处决 / 重生剧场动画合成器
├── rebuttal.js         # 第 11 章弹丸言弹破防与眼部特写演出模块
├── op_pv.js            # 开幕动画 PV 播放器
├── soundtrack.js       # 场景配乐管理与自定义音频导入模块
├── Start_Game.bat      # Windows 一键启动脚本
├── assets/             # 147 张立绘、背景、CG、特效与 UI 资产
├── audio/              # 4 首 CC0 免版权氛围 BGM
├── video/              # 网页流式优化版开幕 PV（opening_1825.mp4）
└── screenshots/        # 游戏主视觉封面与全流程实机截图
```
