# 一步踏进水里，波纹应该从哪里开始

[经验库](../README.md) · [水体方法台账](water-index.md) · [复测入口](https://toinhaandrade637-wq.github.io/otherworld-player/episodes/ep00/audit.html?v=r6) · [逐帧记录](figures/water-check.json)

在浅水里顶着墙按前进键，脚点没动，水面就不该不断生出新波纹。把视角换成楼上同一平面位置，也不应在地下水池留下脚印。从这两个反例出发，先找接触位置、持续时间和水线，再决定哪里值得增加计算量。

| 站在原地 | 前进 1.31 m 后松键 |
|---|---|
| ![亮斑随波面变化，没有额外同心波](figures/wading-still.webp) | ![两步在倒影中留下错位的扩散波](figures/wading-step.webp) |

两张均取自万界 R6 的沉没展厅。固定机位、时间 5.75 s、画质和光照，唯一改变的是前 17 次更新是否输入前进。看右图中部灯影被分开的地方。原地仍有水面底波，所以验收要同时读接触计数。

![固定视角下的 24 帧涉水过程](figures/wading-loop.webp)

动图为 24 次等时采样的循环，回到首帧时重置。只为展示传播方向，播放速度不能用来判断设备帧率。

## W02　实时浅水如何跟着动作走

**采用范围**　已在一个 WebGL 2 场景验证了接触事件、局部水面着色与回退。适用于能在一个平面附近表示的浅水、装饰性水帘和固定饮水姿态。镜头需要看到浪头卷起、身体排水、浮力或离水后的液滴时，要单独处理体积和离水动作。

1. **先找地面**　输入进入碰撞求解器，取移动前后的实际脚点，逆变换到水域局部米制坐标。先看楼层，再查水面覆盖范围与地面承托。展厅地面为 −26.88 m，水深 0.235 m，水域入口在局部 Z = −31.85 m。跨过边界的一步只累计湿区那部分距离。
2. **按路程插值**　第一步从入水后 0.09 m 起算，接下来每 0.62 m 一个接触点，沿运动方向的法线左右交错 0.098 m。若侧移越界就退回中心。长帧中可能迈过多个落点，各自保留帧内剩余时间作为初始年龄。有完整步态时改读左右脚触地事件和脚底坐标。
3. **分开计时与生成**　没有走动时只让已有事件变老。此例用 8 个循环槽，每槽存水面二维位置、年龄和权重。每次最多保留 1.65 s，满时覆盖最早的事件。切机位、拖进度、离水和单次跨越 1.3 m 以上均清空。本阈值随导览最大速度和时间步长重算。
4. **扰动反射**　以米为单位算距落点的距离。波前半径从 0.058 m 以 1.46 m/s 增长，窄带随时间展宽并衰减。对远处不足一个像素的波纹做衰减。把斜率加到同一水面的采样偏移和高光中，固定的圆片无法改变柱子与壁灯的倒影。
5. **低配也保留接触信号**　关闭展厅实时镜面时，在水面坐标系里把视线延伸到虚拟灯高，只评估最近一排拱柱两侧的灯。这样转头、后退时灯影随视点移动。没有计算真实遮挡，也无法代替建筑倒影。

| 瀑布根部的局部接触带 | 同一涉水机位的流畅档 |
|---|---|
| ![接触线上的泡沫向通道外侧散开](figures/waterfall.webp) | ![不使用完整建筑镜像仍能看到两步波纹](figures/wading-light.webp) |

### 三个容易判断错的地方

- **重复的圆环**　旧版的细环在一个位置缩放，口鼻附近高光仍然连续。现在从鹿头部件的实际变换取波心，在 1.31 m 内传播，波纹同时扭曲倒影。白鹿姿态固定，若引入抬头动作，需要逐帧更新触点，离水时停止发波。
- **水帘悬空**　旧水帘最低点为 0 m，池面为 −0.16 m。新水帘下探池面 4.3 cm，在同一局部坐标内定义接触线，让泡沫顺流漂移衰减。还要复查第二批散布的岸石。试拍时修完岩壁后，独立散布的几块石头仍堵着落水口。
- **相机看不到脚下**　平视行走时人会走到波前前面。先从展厅站定倒退几步，抬头看灯影，再从侧面观察。切到检查机位时可以俯视，从原导览接手时保留方向。

| 旧版口鼻下的几何圆环 | 新版随水面变化的涟漪 |
|---|---|
| ![原有细圆环](figures/deer-before.webp) | ![浅水和倒影同时变化](figures/deer-after.webp) |

白鹿对照使用 960 × 444 视口和同一时刻 2 s。这里还改了浅水颜色、反射及远景，属于整版前后对照。单独验证接触输入请用页首两张展厅图。

### 复现与失败判据

固定版本 [万界 R6](https://github.com/toinhaandrade637-wq/otherworld-player/tree/3733be8a09c6af650f4de31592c2dec679a6455a/episodes/ep00) 下的 [main.js](https://github.com/toinhaandrade637-wq/otherworld-player/blob/3733be8a09c6af650f4de31592c2dec679a6455a/episodes/ep00/main.js) 负责步行与导览。[museum.js](https://github.com/toinhaandrade637-wq/otherworld-player/blob/3733be8a09c6af650f4de31592c2dec679a6455a/episodes/ep00/museum.js) 中的 `basinWakes(ground)` 和 `waterMat` 处理落点与渲染。[garden.js](https://github.com/toinhaandrade637-wq/otherworld-player/blob/3733be8a09c6af650f4de31592c2dec679a6455a/episodes/ep00/garden.js) 中的 `muzzle`、`waterfall`、`toSpill` 与 `waterUniforms` 控制花园局部水面。

- 打开[沉没展厅](https://toinhaandrade637-wq.github.io/otherworld-player/episodes/ep00/?v=r6&shot=mBasin)，点「步行」，按 S 后退一两步再松开。用 `EP00.inspect().wading` 查看累计数 count 与存活数 live。应先看到扩散，停下后 count 不再增长，随后 live 降到 0。切机位应清空。用 [实景](https://toinhaandrade637-wq.github.io/otherworld-player/episodes/ep00/?full&shot=gDeer) 和 [流畅](https://toinhaandrade637-wq.github.io/otherworld-player/episodes/ep00/?fast&shot=gDeer) 分别检查花园。流畅档固定机位闲置会暂停重绘。
- [自动复测](https://github.com/toinhaandrade637-wq/otherworld-player/blob/3733be8a09c6af650f4de31592c2dec679a6455a/episodes/ep00/audit.html) 把 2.4 m 分成 3 段和 72 段，均用 1.2 s，均应触发 4 次。比较各槽位置、年龄和强度，差值超过 0.0001 即失败。另测水线、干地、上层、原地、停步、跳转、8 槽循环和浏览器实际按键。
- **固定取样**　展厅以局部 `[1.38, -25.65, -30.79]` 看向 `[0, -26.645, -28.9]`，垂直视场角 31°。在测试副本固定每步 1/24 s，调原走位函数后重置检查相机，用 `render(true)` 输出。第 0 至 16 步前进，第 17 至 23 步松键，零起始的第 1 和第 9 帧首次出现两个不同落点。对照组始终静止。第一人称后退组使用正常步行相机。
- **实测记录**　2026-12-30，WebKitGTK MiniBrowser、WebGL 2、Linux 软件渲染。实景档 72 帧含饮水、落水和前进各 24 帧，另取静止 24 帧。流畅档前进 24 帧、后退 24 帧，另取 3 张定帧。共 147 项，记录的 GL 错误均为 0。检查了样帧和每帧状态，尚未逐设备验收画质。
- **成本**　[原始记录](figures/water-check.json) 中 ms 含等待绘制完成，排除 WebP 编码。calls 仅是最后一次绘制统计。首帧含准备工作，且不同档位的分辨率不同，不可由这些时间推算线上交互帧率。入口和三个模块相比 [R5](https://github.com/toinhaandrade637-wq/otherworld-player/tree/8d32a3450553fc88af814803263083320ac0eff5/episodes/ep00) 分文件 gzip -9 后合计从 46,279 到 49,013 字节。未增水体贴图请求，移动真机与独显耗时待测。

## W01　有真实排水和浪花时，怎样安排离线河流

**源码复核，待实机复现。** Jack Spiluttini 的 [Film River 固定版本](https://github.com/jackspiluttini/film-river/tree/3a746470bf3ce5f3f45e2d4328446d57115f8795) 用 NVIDIA Warp 做 FLIP 模拟，输出水面与白水供 Blender 渲染。目标是河床上的流动水和一个运动物体。高瀑、大海、杯内液体应另选方法。万界只借用了局部细化与接触检查的思路。这里没有执行 GPU 求解，也没有复制影片、动物、扫描资产或上游脚本。[MIT 许可](https://github.com/jackspiluttini/film-river/blob/3a746470bf3ce5f3f45e2d4328446d57115f8795/LICENSE) 适用范围见上游 README，复用其代码时保留对应许可。

| 顺序 | 做什么 | 失败时先查什么 |
|---|---|---|
| 1　量体积 | 米制河床、参考水线、流向和固定机位。核对运动物体闭合与法线。先试 0.08 m 格宽的短段 | 河床不能用单值高度表达或碰撞体破面时，先修输入 |
| 2　稳住全河 | [river.py](https://github.com/jackspiluttini/film-river/blob/3a746470bf3ce5f3f45e2d4328446d57115f8795/scripts/river.py#L25-L39) 粗试可用 `save=0`。水位稳定后重跑保存主河缓存 | 看日志里的缺水量是否持续增长。主河预热按秒，常从 6–12 s 试起 |
| 3　局部求解 | [finebox.py](https://github.com/jackspiluttini/film-river/blob/3a746470bf3ce5f3f45e2d4328446d57115f8795/scripts/finebox.py) 以主河缓存给局部盒供边界条件。全程包住运动范围并在四周留至少 0.6 m 的水 | 这里的预热参数按帧，默认 24 帧。没有近景运动物体时可跳过细盒和拼接 |
| 4　消除拼缝 | [join.py](https://github.com/jackspiluttini/film-river/blob/3a746470bf3ce5f3f45e2d4328446d57115f8795/scripts/join.py#L133-L142) 先对齐水面高度，再软过渡。默认带宽 0.4 m，细粒泡沫权重 0.125 | 高低台阶先查水位。白带先查密度，再查亮度。细格间距变化后重测权重 |
| 5　白水与输出 | [white.py](https://github.com/jackspiluttini/film-river/blob/3a746470bf3ce5f3f45e2d4328446d57115f8795/scripts/white.py) 根据局部波峰、压缩与相对运动等条件生成飞溅、表面泡沫、水下气泡。[渲染阶段](https://github.com/jackspiluttini/film-river/blob/3a746470bf3ce5f3f45e2d4328446d57115f8795/scripts/render_blender.py#L237-L246) 按寿命衰减 | 连看至少一段完整入水与离水动作，检查运动方向、边界和泡沫消失，勿只挑白沫最多的一帧 |

### 先算量级，后测显存

用同一水位下扣除空气和固体的水量。满格约 8 粒，粒子数约为 `8 × 体积 / 格宽³`。同体积格宽减半，粒子数约增至 8 倍。一个 20 m³ 河段若只将 2.5 m³ 的近景局部从 4 cm 加细到 2 cm，两次求解各约 250 万粒。整段都改成 2 cm 则约 2,000 万粒。

```sh
python3 tools/river_budget.py 20 .04 --fine 2.5 .02 --gpu-gb 8
python3 -B -m unittest discover -s tools -p 'test_river_budget.py'
```

[试算工具](../tools/river_budget.py) 按独立串行阶段取较大值，采用[作者设置表](https://github.com/jackspiluttini/film-river/blob/3a746470bf3ce5f3f45e2d4328446d57115f8795/.claude/skills/film-river/references/settings.md) 每百万粒约 0.2 GB 的粗估并另留 2 GB。本例得到约 2.5 GB 含预留。先用本机短段量峰值，再决定镜头范围。

- 20 m³、0.04 m 按公式约 250 万粒，作者示例写约 270 万。求解器还另留容量，代码中为估算量的 1.45 倍再加 20 万。
- 5,000 万粒按粗估约 10 GB，作者列出的细盒用了 15.5 GB。网格、白水、临时数组、拼接、缓存和渲染会占用额外资源，不能据粗估承诺显存够用。

接着查 [水线穿帮与岸石](dual-gravity-waterline-and-timber-20261228.md)、[海面和风暴](cinematic-city-storm-wave-review-20261228.md) 或 [下一次离线对照](backlog.md)。
