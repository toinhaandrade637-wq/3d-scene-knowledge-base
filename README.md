# 三维场景与道具制作经验库

从一场戏里找出最容易搭错的动作，用可运行的例子和对照画面检查它。这里汇集场景建模、道具、材质、光线、摄影、浏览器交互与性能的制作经验。

**[下载单文件 HTML 实验](https://github.com/toinhaandrade637-wq/3d-scene-knowledge-base/raw/refs/heads/main/lab/render-lab.html)**　·　[看图和代码](lab/README.md)　·　[制作标准](docs/html-master.md)　·　[通用方法](records/README.md)　·　[水体方法](records/water-index.md)　·　[完整资料](archive/README.md)

| 基础着色 | 材质与光线 |
|---|---|
| [![统一高光](lab/plates/base.webp)](lab/README.md) | [![黄铜、球面与台面](lab/plates/finish.webp)](lab/README.md) |

先看底座是否站稳，再看金属边缘和球面高光。两图使用同一台相机。进入[轨道仪实验](lab/README.md)，可以单独改变粗糙度、投影和倒角，查看实际参与渲染的代码。下载后直接用浏览器打开，未开启 WebGL 2 时提供固定图对照。

## 按手头的问题进入

| 现在要做什么 | 从哪里开始 | 可以直接拿走什么 |
|---|---|---|
| 剧本变成空间，确定距离、尺度、先后和朝向 | [从一场戏搭出能用的空间](docs/production.md) | [开工单](templates/scene.md) |
| 从室外走入舱内时声音如何跟门态与位置变化 | [门洞声学与间接光复核](records/portal-acoustics-and-light-20270101.md) | [HTML 交互试验](lab/acoustic-portal.html) · [开关门对照图](records/figures/acoustic-portal.svg) |
| 人物踏进浅水，白鹿低头饮水，水面怎样响应 | [局部水纹、落水点和离线河流](records/film-river-water-20261230.md) | [涉水动图](records/figures/wading-loop.webp) · [粒子量级试算](tools/river_budget.py) |
| 确认“塑料感”来自结构、反射还是照明 | [建模与材质](docs/lookdev.md) | [单变量渲染对照](lab/README.md) |
| 做出可直接操作的 HTML 场景 | [HTML 和渲染要求](docs/html-master.md) | [完整源码](lab/render-lab.html)与[控制器自检](tools/test_lab.cjs) |
| 处理穿玻璃、门异常、梯顶差一级、路线断开 | [《李华》V77 图解与实测](cases/lihua-v77/README.md) | [复现工具和日志](cases/lihua-v77/evidence/README.md) |
| 多人同步、重力切换、道具身份连续 | [EP02 山城水厂](cases/ep02.md) · [八面骰](cases/props.md) | [复测与缺陷单](templates/review.md) |
| 决定新模型、引擎或分工值不值得换 | [新旧方案的取舍](docs/evolution.md) | [对照试验单](templates/experiment.md) |
| 搜集新技术，防止沿用过时做法 | [方法台账](records/README.md) · [研究队列](records/backlog.md) | [17项公开工具复核与三项试验](records/toolchain-review-20261228.md) · [新增经验模板](templates/lesson.md)与[更新记录](CHANGELOG.md) |

## 一个容易被静帧掩盖的问题

| 关闭 | 开启 |
|---|---|
| ![接驳舱关门](https://raw.githubusercontent.com/toinhaandrade637-wq/lihua-world/81b635c2a1e6f6b398862297dde51706c0be328f/stills/podExit.webp) | ![接驳舱开门](https://raw.githubusercontent.com/toinhaandrade637-wq/lihua-world/81b635c2a1e6f6b398862297dde51706c0be328f/stills/podExit-open.webp) |

两张图看似已经说明可以下车。真正出错的时间却在两张图之间。V77 的过桥板到场景时间 14.9 秒才就绪。提前 0.0001 秒向前仍被挡住，放平后居中才能通过，向侧边偏 0.56 米仍会碰上屏障。[查看实际终点、复测代码与门态反例](cases/lihua-v77/README.md)。

## 怎样使用这里的经验

- **做项目**。先取适用的条目，核对版本、证据与触发条件。实测、复盘、工程建议、公开线索分开标注。新稿设定和本次交付目标优先。
- **补经验**。画面类附同机位原图、参数、源码位置和判断依据。交互类加失败输入与状态变化。性能类加设备条件、原始读数、质量差异。缺材料就标待验证。
- **淘汰旧方案**。到期提醒复核，有反例时收窄范围或替换。历史保留在台账和 Git 记录里。不同设备或媒介可以有不同结论。

### 本地检索与自检

Python 3.10 及以上可直接使用标准库。Node.js 用于 HTML 控制逻辑测试。阅读仓库和打开实验页都无需安装依赖。

```sh
python3 tools/kb.py find 接驳 --current
python3 tools/kb.py find Blender --all
python3 tools/kb.py review
python3 tools/kb.py check
node tools/test_lab.cjs
```

`--current` 仅列仍在复核期内的采用项。`--all` 同时查询 169 个初筛案例与 280 条源文件核验记录。首次归档完整保留[原手册](archive/drive-2026-12-24/场景与道具制作_全流程经验手册.md)、[案例索引](archive/drive-2026-12-24/案例索引_169条.csv)、[核验清单](archive/drive-2026-12-24/源文件核验清单_280条.csv)、阅读指南与更新记录。新内容在本仓库维护。

[参与维护](CONTRIBUTING.md) · [原始文件清单和范围](archive/README.md) · [上游场景项目](https://github.com/toinhaandrade637-wq/lihua-world)
