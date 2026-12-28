# 2026-12-28 公开工具链复核：资产、材质、重建、摄影与出片

[首页](../README.md) · [当期方法](README.md) · [研究队列](backlog.md) · [开工流程](../docs/production.md) · [单变量试验单](../templates/experiment.md)

## 证据与用途

本轮只读核验 17 项公开规范、仓库与作者文档。它们不是 17 个已成功部署的工具；没有安装、执行外来程序、重跑大型模型、复现作者基准或取得新的商业资产授权。下述三项为工程试验提案，不是性能成绩。跳转源码与规范核验即可；软件、权重、预置资产、输入素材、输出用途和第三方依赖的许可分别审查，不能只看仓库 LICENSE。工具版本变化或得到实测反例即复核。仅保留公开来源和自主方法，不转存第三方媒体或私人项目。

## 1. 选择工具的边界

| 工具 / 官方来源 | 能解决的实际步骤 | 先核查的边界与落地顺序 |
|---|---|---|
| [OpenPBR Surface](https://github.com/AcademySoftwareFoundation/OpenPBR) · [规范](https://academysoftwarefoundation.github.io/OpenPBR/) | 统一表面材质词汇、参数定义和参考MaterialX实现；专业材质源和跨引擎测试卡 | 规范不是渲染器；不同引擎字段不等价。参考实现Apache-2.0，不意味着其他资产同许可；Three的[MaterialXLoader](https://threejs.org/docs/pages/MaterialXLoader.html)当前面向WebGPU节点材质，不是WebGL单页自动完整支持。优先 L03。 |
| [3ds Max MCP](https://github.com/cl0nazepamm/3dsmax-mcp) | 连接3ds Max，操作模型、材质、相机与渲染审查 | 第三方MCP，须运行Windows 3ds Max，渲染器和版本需实际核验；代码MIT不代表商业宿主或素材免费。 |
| [Substance Designer MCP](https://github.com/yang1190/substance-designer-mcp) | 在实际SD内生成/检查材质图、输出贴图 | 需运行SD和Python/Qt及桥接环境；图节点通过并不等于质感好。代码MIT，SD及材料库授权另核；输出实际烘焙贴图再回读。 |
| [Bloodshot](https://github.com/anomalyco/bloodshot) | 代码优先的多媒体/影视时间轴、离线场景与渲染实验 | MIT早期项目；平台和GPU支持需实际核验，Windows能力不能从演示推断。不代替Three实时关卡。 |
| [Dr.Agent](https://arxiv.org/abs/2612.14084) · [论文全文](https://arxiv.org/html/2612.14084v1) · [项目页](https://xupaya.github.io/dragent/) | 离散结构编程、连续参数拟合、灯材交替约束和留出视角审核 | 可微路径追踪非普通WebGL优化，论文和公开示例不等于完整可安装工作流；少图/镜面/复杂遮挡有不确定性。不引用未复现的耗时为生产指标；优先S05。 |
| [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) | 将Blender实物模型、摄像机、材质编辑与人审接入代理/脚本 | 社区插件+已运行Blender/Python MCP桥；新版本GPL-3.0-or-later，历史版本可能不同；任意Python执行、外部资源与付费模型需独立授权和隔离。直接bpy也可完成离线建模。 |
| [OpenUSD](https://github.com/PixarAnimationStudios/OpenUSD) · [官方简介](https://openusd.org/release/intro.html) | 共享坐标、实例、层、版本、引用和按需加载的主资产组织 | 标准不是浏览器引擎；[Blender USD](https://docs.blender.org/manual/en/latest/files/import_export/usd.html)材质/节点支持有限。实时交付可用glTF/GLB及独立状态/碰撞数据，不强制换所有工具。 |
| [Infinigen](https://github.com/princeton-vl/infinigen) · [安装矩阵](https://github.com/princeton-vl/infinigen/blob/main/docs/source/Installation.md) · [导出](https://github.com/princeton-vl/infinigen/blob/main/docs/source/ExportingToExternalFileFormats.md) | 程序化自然资产、岩体/植被与地貌的离线候选 | BSD3代码；依赖系统/CUDA及版本。完整场景导出USDC，不能直接假设GLB；单件资产转入Blender后再烘焙受支持通道，水、玻璃和动画需单独验收。先做一处小样，不直接生成整城。 |
| [BlenderGIS](https://github.com/domlysz/BlenderGIS) | GIS/DEM、地图要素及真实地貌基底 | GPL插件；高程API或底图可能需授权/账户，来源署名及数据使用权另核；基底不是精细建模。优先可核准尺度。 |
| [MoGe](https://github.com/microsoft/MoGe) · [MoGe-3](https://arxiv.org/html/2607.17967v2) | 单图可见表面深度、点、内参、部分版本法线及米制初值 | 镜面、透明、细杆、背面和无遮挡通路不能自动信任；v1能力不同于v2/v3，坐标需转换，已知尺度复核。官方权重为CC BY-NC-SA 4.0，不默认用于商业交付。只作合法研究先验，S05中单独核验。 |
| [Camera Shakify](https://github.com/EatTheFuture/camera_shakify) · [采样数据](https://github.com/EatTheFuture/camera_shakify/blob/master/shake_data.py) | 基准相机之后叠加真实采样的微运动 | 插件GPLv3，运动数据CC0，分开；勿把抖动当机位反推或碰撞机制。关键信息/实物验收机位禁抖，C03。 |
| [Gaffer](https://github.com/gregzaal/Gaffer) | Blender灯光管理与环境/光源工作台 | 此处为gregzaal的Blender插件，不是同名全套视觉特效软件；GPL2+，目标Blender版本需核验。灯光实际物理表现仍由渲染及美术负责。 |
| [SAM 3D Objects](https://github.com/facebookresearch/sam-3d-objects) · [环境](https://github.com/facebookresearch/sam-3d-objects/blob/main/doc/setup.md) · [纹理烘焙说明](https://github.com/facebookresearch/sam-3d-objects/issues/12) | 单图带遮罩对象的几何/纹理/姿态粗胚 | 32GB以上NVIDIA等依赖、权重访问和SAM许可；高级纹理烘焙也有额外非商业依赖。背面与机制不得当精确原件，商业前逐项核权；必要时人工重构。 |
| [MPFB2](https://github.com/makehumancommunity/mpfb2) · [许可](https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md) | Blender人形与比例、骨架、姿态基准 | 代码GPLv3+，自带资产CC0；第三方服装/纹理另核。人物不是只用于截图，实走与触点另做。 |
| [FreeMoCap](https://github.com/freemocap/freemocap) · [官方文档](https://docs.freemocap.org/) | 真实多摄像机同步、标定、捕捉及骨架导出 | AGPL3，需演员授权、同步标定及设备，通常多机位；单摄估计不是可靠三维真值，动作须重定向到真实资产。 |
| [MMAudio](https://github.com/hkchengrex/MMAudio) · [官方权重](https://huggingface.co/hkchengrex/MMAudio) | 视频/文本与同步环境声/音效研究 | 代码MIT但官方权重CC BY-NC 4.0，仅非商业使用；商业制作另用原创或授权的声音素材，不依赖不明许可模型，不搬运参考片配乐。 |
| [HyperFrames](https://github.com/heygen-com/hyperframes) · [Engine](https://hyperframes.heygen.com/packages/engine) | 按固定时间点渲染HTML与视频导出 | Apache2，Node/FFmpeg/Chrome依赖需验证；并非场景编辑器或实时游戏引擎；精确帧时不等同跨设备像素相同。适用于通过场景和状态验收后的出片。 |

## 2. L03 材质语义与跨引擎映射损失（试验）

适用于专业离线材质转实时交付。不是重复L01的同光材质审查：新增的是 **源参数、目标引擎版本、通道映射、导出回读及损失表**。

1. 自建五类样板：带涂层与裸露切边的钢、顺纹木、干湿岩石、带实体厚度的清透玻璃、水面。统一米制、UV比例、曝光、灰卡、同机位及主光方向。
2. 材质卡分别记录基础色、金属、粗糙、法线、遮蔽、透射/折射/膜厚、涂层/次表面参数、纹理单位、颜色空间、源规范版本、目标渲染器与导出器版本。glTF参考 [核心规范](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) 和[KHR扩展](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos)：底色/发光颜色使用sRGB，金属粗糙、AO、法线为线性数据；ORM按R=AO/G=roughness/B=metallic。检测实际引擎支持 transmission/volume/ior/clearcoat 等，透明度不等于光学透射，不能承诺完整OpenPBR层叠等价。
3. A/B仅改变材质转换路径。保留源材质和GLB回读，小样板固定正反打、掠角与横移。先判通道/UV/法线方向，再比较同一渲染器前后误差，跨渲染器差异另列；屏幕输出与原始通道分别检查。
4. 失败：金属/涂层通道串错、体积玻璃变透明贴片、纹理单位错、动态反射不一致，或交互性能超预算。记录映射损失和纹理/RAM/首帧/P95，先做局部回退，不升级整场。未运行，不提级。

## 3. S05 从参考锁离散结构再拟连续参数（试验）

适用于从少量图建立可编辑、可交互的建筑和道具。已有G1规定白模；此处补 **参考图的不确定性、独立视角反证和参数拟合的边界**。参考Dr.Agent对离散结构和连续参数的分工；不把该方法写成已部署的软件。

- 自制有真实尺度、门洞、薄栏杆、玻璃和盲区的原创样板。输入固定主视角；保留未参与拟合的逆向/斜45度两机位、已知尺寸与碰撞结果。
- 先锁对象ID、数量、结构连接、开口、可走范围和遮挡关系；每条列证据来源、可见性、置信范围。再拟合物体尺度/曲率、相机和连续材质、光线参数。照明和材质分轮冻结拟合，不让亮度歧义修改几何。
- A为人工校尺度白模；B只增加已授权可用的几何/相机先验，其他条件同。单图深度不自动转为可行走碰撞体；镜面、水、玻璃与薄杆需掩膜人工复核；遮挡背面标未见，不补猜。记录实际输入相机坐标系及外参转换。
- 预注册样板目标：例如已知尺寸误差≤2%，门净宽误差≤2cm（按任务另定，不是模型宣称数值）；盲测留出视角轮廓误差、反光错误实体、可编辑组件、实走和返工工时。若输入图更像但留出视角更差/不可走/返工成本增加，失败回人工方案。未经商业授权的非商业权重仅研究。未运行、不提级。

## 4. C03 相机基准轨迹与运动残差分离（试验）

适用影视预演中的手持/载具微运动，不掩盖结构。先冻结同一物理机位、路线、事件时间、FOV、光线和曝光，再加可关闭的局部相机运动层。

- 自建带玻璃门、可操作物和明确地标的小走廊。A为平稳轨迹，B只增加合法来源的局部运动残差（优先可授权录制数据；例如平移1–3cm及旋转0.2–0.6°作为样板起始值，非插件默认）。相机位移不改变角色或机关判定。
- 记录采样率、坐标系、小角度姿态插值和四元数连续性。按绝对时间取样，切换30/60fps、倒拖同刻矩阵一致；关掉残差须精确复现A。门槛、证据特写和物理验收场次默认禁抖。
- 核查信息可读、遮挡越框、穿模/近裁、速度突变、晕动、帧时间及自然度盲审。任何碰撞或剧情时刻被改、视角混乱、关闭不还原、无明显收益都退回平稳版本。源码与运动数据许可独立，不擅自复制GPL程序。未运行、不提级。

## 5. 开工时如何检索和维护

采用项先查询实际适用范围，试验按本次目标选择，不能把未复现的公开线索提升为项目实测。每次改动以当前剧本和坐标为事实、已有经验为检验方式，以可复现样板和失败条件决定是否切换工具。正式交付后只收有增量的方法、实测或反例，旧项目截图及私人资产不进入公开仓。本次三个新增条目均为试验，待获得许可、真实软件和设备读数后复核，下一轮优先L03及S05。


## 6. 追加实证：照片材质与几何接触分层（2026-12-28）

本项只补足 L03 的**浏览器材质通道和选择**，未完成跨引擎 GLB 回读，L03 不升级。适合离线单文件勘景工具或实时原型，不能用来证明全部场景已达影视成片质量。

- 真实拍摄材质选自 [Poly Haven](https://polyhaven.com/license)（CC0）：Rob Tuytel 的 [Fine Grained Wood](https://polyhaven.com/a/fine_grained_wood)（0.6m）与 [Blue Metal Plate](https://polyhaven.com/a/blue_metal_plate)（2.5m）；Dimitrios Savva 的 [Rock Face 04](https://polyhaven.com/a/rock_face_04)（2m）作为独立岸岩样本。官方 API 的下载URL、MD5、尺寸均须留档，遵循 [API 使用条件](https://polyhaven.com/our-api)。数据图线性，基础色 sRGB，GL 法线方向确证；ORM 用 G 粗糙、B 金属，防止将整个油漆当裸金属。
- 小样同几何、同光照、同机位实拍与程序材质 A/B：Chromium/SwiftShader，无 WebGL 错误，无外网资源请求，实际替换两类材质。木纹和磨损比规则正弦噪声更自然；蓝漆源色有明显偏蓝，适用于局部涂层，不能覆盖整间室内；岩壁照片不能机械铺满草地。真实贴图的许可、颜色空间、物理UV和原通道校验比文件尺寸更重要。真实硬件与跨引擎一致性尚未验证。
- 接触层使用实际静态碰撞几何的接地边界、各重力方向的实体支撑面，生成窄范围衰减覆盖。排除门叶、活动件、悬浮物，按支撑面裁剪；不把永久黑边写入底色，不更改碰撞。独立小样检测正倒两面、浮空过滤及边界裁切通过；较完整场景实现为每面一个透明批次。此法是局部实时遮蔽近似，不替代真实路径追踪或全局光照，必须用同光画面验证重叠处是否过黑。
- 打开速度分「首次几何可交互」「真实贴图解码完成」「反射和光照完整显示」，不要用首次 ready 代替完整画质或 Windows GPU FPS。在线资产在制作时合法下载并验证，运行时可离线嵌入；按需加载与高低档实测单列。

## 补充案例（同日）

- [电影化城市与海浪：源码级方法复核](cinematic-city-storm-wave-review-20261228.md)：独立审核真实场景、摄影与海面运动，作为试验提案，未运行外部代码。
