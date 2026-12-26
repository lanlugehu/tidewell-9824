# 来源、版本与使用许可

**TIDEWELL-00995 · 1.0 · 2026-12-26**

本题按互动展台的实际开发流程构造，是模拟委托。故事、角色、关卡、输入数据、参考程序和验收用例均为这一题专门制作。没有引用真实客户内部文档、生产数据、账号信息或商业美术资源。题号 #00995 只对应本题，不将此题、关卡或回放重复用于其他订单。

| 文件或范围 | 制作方式与来源 |
|---|---|
| README.md、01-brief.md、04-rubric.md、SOURCES.md | 按泵站展台情景写出两轮要求，以编号把操作、视觉观察和数值检查对应起来。 |
| 02-input/level.json、02-input/spec.md | 自行设计井道、17 座平台顶边、三条正弦运动、相对过零碰撞、潮位及两道接近开关。按连续跳跃可达性与回放实测调整。 |
| 02-input/shaft.svg | 由本题坐标绘制矢量剖面，线、矩形、圆、拱门、刻度与文字均为 SVG 内部元素，可编辑，无嵌入外图。 |
| 03-reference/index.html、style.css、main.js | 本题编写的页面结构、内联矢量图标、响应式样式、中英文提示、计时与按键适配。 |
| 03-reference/level.js、lift.js、engine.js | 数据的离线脚本副本、自编浮台与角色运动、闸门、潮位和镜头逻辑。可用原始 JSON 校验。 |
| 03-reference/art.js | 以 Canvas 路径、渐变、线条和圆弧实时画出潜水员、台面、阀轮、井壁、水面、亮点和光影。无外部精灵、纹理或模型。 |
| 03-reference/replay.js、tests/locked.json | 从起点逐跳寻找可达的出发时机与水平输入，记录每步按键，再把相邻相同输入合并。一条成功路线，三条漏闸对照路线。 |
| 03-reference/README.md、tests/*.cjs | 根据本版运行条件编写说明及四个 Node.js 检查程序，仅使用运行时内置模块。 |
| evidence/index.html、browser.md | 本题专用的本地复验导航和浏览器观察记录。 |
| evidence/tidewell-*.png | 在运行中的网页点击相机，直接导出本题画布。每张图片的步骤、场景和适用范围见 browser.md。 |
| evidence/run.csv、events.json、tests.txt | 使用随包引擎和按键进行逐步运算得到的表格、事件及测试原始输出。 |
| .gitattributes、SHA256SUMS | 文本换行设置与文件完整性清单。清单不包含自身。 |

本题不打包第三方库、字体文件、音乐、在线接口或收费资源。浏览器和用于复验的 Node.js 由运行者提供。系统字体按设备可用性回退，未复制字体程序。图形效果与文字排版可因浏览器和设备而略有差异。

## 给委托方与最终客户的许可

就交付方对本题材料享有且有权许可的权利，交付方允许本单委托方、最终客户及其授权的项目参与方在全球范围内、持续且无需另付许可费地使用、复制、存储、整理、标注、翻译、改写、加工、组合和评测本题全部交付材料。可将其纳入数据集，用于商业或非商业的人工智能模型训练、微调、验证、基准测试与评测，可制作衍生版本并在上述用途内向受托处理方提供副本。适用范围含题面、数据、设计图、源代码、渲染画面、轨迹、测试与说明文件。此许可不涉及转授未随包分发的浏览器、系统字体或其他运行环境的权利。

The commissioning party, the end customer and their authorized project participants may use, copy, store, annotate, translate, adapt, modify and combine these deliverables worldwide on a continuing, royalty-free basis, including for commercial and non-commercial dataset preparation, AI model training, fine-tuning, evaluation and benchmarking. This covers the supplied text, design, data, code, captures, tests and records to the extent the provider controls those rights. No rights to separately installed software or system fonts are implied.
