# 潮井 / Tidewell · 1.0

## 打开与操作

保留文件相对位置，完整解压，双击本目录的 [index.html](index.html)。使用支持 Canvas 2D、roundRect 和 Pointer Events 的现代 Chromium 浏览器。网页不需要构建、服务器、联网或安装 Node。若在手机系统文件预览器里看不到交互，请用浏览器加载整个静态目录。手机建议竖屏。

从旗台出发，向右跳上两级石台。等第一座金色浮台接近低位，从石台左边缘向左跳，随台上升，在高处向左跳向 A。踩实后走到轮心。绕向右边，再借第二座浮台转向，到 B 轮处关闸。最后一座浮台的行程最长，先等它降低，登上后等它升高再向右跳。出口在左上角。落水会回到最近的干燥固定台，已关的水闸和最高攀升记录保留。

| 功能 | 键盘或按钮 | 说明 |
|---|---|---|
| 走、跳 | ← → 或 A D，空格 / W / ↑ | 竖屏按住方向并点跳跃。松开跳键后才能再跳 |
| 暂停、继续 | P、Esc 或主按钮 | 窗口失焦自动暂停。点继续恢复 |
| 清局 | R 或回转箭头 | 恢复起点、初始潮位和零计时。保留界面语言 |
| 演示、接手 | 通关演示、接手操作 | 演示中用移动或跳跃键也可立即接手 |
| 出口受阻 | G 或返回未关的水闸 | 回到第一个未关的闸台，仍需走近铜轮 |
| 语言、截图 | EN / 中、相机 | 切换不重置。相机保存 960 × 1280 游戏画布 PNG |

从 [回放检验](../evidence/index.html) 可单独播放双闸成功、两闸未关、漏关 A、漏关 B 四种输入。回放期间把窗口留在前台。漏闸重放到门口后自动交还操作，返回按钮保留。R 键会切回正常手动模式。

## English quick start

Extract the whole folder and open **03-reference/index.html** in a current Chromium browser. No build, account, server or network is required for desktop play. Switch to **EN**. Select **Start**, use the arrow keys or A/D to move, then press Space, W or ↑ to jump. On portrait touchscreens, hold a direction and tap Jump. Board each brass lift when it is low and leave near the top of its travel.

Stand on a valve ledge and walk up to its wheel. Close both gates before reaching the lit arch. If the exit stays locked, press G to return to a missing valve. P or Esc pauses and resumes. R resets the run. Use **Demo** to watch a complete climb and press a movement key to take over. The camera saves the canvas without the surrounding controls. The [playback page](../evidence/index.html) also includes three locked-exit cases.

## 复验 / Verification

仅命令行检查需要 Node.js 20 或更高版本。无第三方包，在本目录执行以下命令。Each command uses only built-in modules and returns zero on success.

```sh
node --version
node tests/lift.cjs
node tests/verify.cjs
node tests/input.cjs
node tests/negative.cjs
```

- **lift** 用独立的单台场景检测上下穿越、跟随与落地。在第 120 步之后起跳，第 248 步重新落到 y=365.0174。
- **verify** 读取 [原始坐标](../02-input/level.json) 与离线副本，分别用每帧 4、2、1 个固定步驱动同一串输入，比较完整状态和事件。另验三条漏闸路线、回闸、重复触发、三处复位与再次起跳。默认只读并复核随附记录。维护者修改设计后才用 `node tests/verify.cjs --write` 重建两份记录。
- **input** 用内存中的控件、时钟和空绘图上下文驱动真实输入处理函数，检查多指并发、取消、暂停、失焦、切换语言、接手和清局。画面另见[浏览器记录](../evidence/browser.md)。
- **negative** 在临时目录中复制单台测试，分别改错周期、重力。两份副本都必须以 1 退出。原件不变，临时副本随测清除。任一独立校验失败时查看首条 AssertionError 并检查对应输入、物理参数或日志。

## 代码与记录

`level.js` 是关卡 JSON 的本地脚本副本，避免文件协议下异步读 JSON。`lift.js` 计算正弦升降和相对过零时间。`engine.js` 每次只走一个 1/120 秒的固定步，进行潮位更新、速度积分、着陆、落水复位、接近开关检测和镜头跟随。全程使用浮点坐标，输出日志时才取四位小数。

`main.js` 把键盘与不同 pointerId 的位掩码合并。用时间累加器驱动模拟，单帧最多补 0.2 秒，失焦不追算。`replay.js` 只存「步数、按键位」的连续区段，无传送或坐标写入。`art.js` 根据局面实时绘制环境、角色、灯光和水面。`style.css` 控制桌面、触屏与窄屏布局。

[逐步记录](../evidence/run.csv) 第一行是列名，后续第 k+1 行为第 k 步。mask 可将左 1、右 2、跳 4 组合使用，deck 为 −1 时在空中。x 与 footY 是脚底中心，waterY 为碰撞水线。gates 按 A=1、B=2 组合，checkpoint 为最近干台，falls 为累计落水，won 为胜利位。[事件文件](../evidence/events.json) 的每个快照与 CSV 列序一致。
