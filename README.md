# 潮井 · Tidewell

**#00995　·　Visual Coding　·　平台跳跃　·　中等　·　v1.0**

一名巡检员要在水漫上来之前关闭两道水闸。先等金色浮台降低，跳上去，随它升高，再向对岸起跳。最后一段落差有 150 px，只靠原地起跳到不了。

<p><img src="evidence/tidewell-00000.png" width="31%" alt="井底与第一座浮台"> <img src="evidence/tidewell-01925.png" width="31%" alt="B 泵房"> <img src="evidence/tidewell-02803.png" width="31%" alt="井口拱门"></p>

## 先玩一局

下载并解压整个仓库，双击 [03-reference/index.html](03-reference/index.html)。网页无需安装、构建、联网或登录。按左右键移动，空格起跳，P 暂停，R 重开。点击「通关演示」看完整路线，按方向键随时接手。

**English**　Download and extract the entire repository. Open **03-reference/index.html**, select **EN** and press **Start** or **Demo**. Move with the arrows and jump with Space. Ride the brass lifts, close both valves, then reach the illuminated arch. No build or external assets are needed. [Full controls and tests](03-reference/README.md).

## 任务目录

| 部分 | 文件 | 用途 |
|---|---|---|
| 01 原始需求 | [展台委托](01-brief.md) | 两轮场景要求，R01–R11 |
| 02 输入素材 | [竖井剖面](02-input/shaft.svg) · [坐标数据](02-input/level.json) · [设计规范](02-input/spec.md) | 与 01 一起提供给受测者 |
| 03 参考成品 | [完整代码](03-reference/) · [启动与复验](03-reference/README.md) | 离线网页、中英文界面、自动检查 |
| 04 验收 | [逐项判定表](04-rubric.md) | 逐行对照视觉、功能与数值条件 |

## 复核记录

解压后打开 [evidence/index.html](evidence/index.html)，从四个入口任选一个。成功路线在第 838、1914 步关闭两闸，第 2803 步登顶。其余三条路线会在井口受阻。每段只重放按键，可手动接管。

从项目根目录运行以下四条命令。仅这些命令需 Node.js 20+，不用安装依赖。

```sh
node 03-reference/tests/lift.cjs
node 03-reference/tests/verify.cjs
node 03-reference/tests/input.cjs
node 03-reference/tests/negative.cjs
```

[实机观察](evidence/browser.md) · [测试原始输出](evidence/tests.txt) · [逐步 CSV](evidence/run.csv) · [关键事件](evidence/events.json) · [来源与授权](SOURCES.md) · [SHA-256 清单](SHA256SUMS)

本题为独立设计的模拟委托。用作编程测评时，请仅向受测者发放 01 和 02 两部分，保留其他目录供验收。
