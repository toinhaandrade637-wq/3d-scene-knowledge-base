# 2026-12-28 电影化城市与海浪：源码级方法复核

[回到公开工具链复核](toolchain-review-20261228.md) · [方法台账](README.md) · [试验单](../templates/experiment.md)

**证据级别：公开作者教程、实际源文件和仓库的静态审阅，不是本机重跑或实时帧率基准。** 没有执行第三方安装、模型、渲染脚本；没有转存媒体、参考视频、预设资产，也不包含私人项目剧本、资产或路线。来源版本为实际读取的公开 `main` 树：`Prithvi-Web/cinematic-city-blender` e507bb439a4e7f8b549265dad5738ed6b8b5b3d0；`NeoHotaru/storm-wave-blender` 8f5ada4457e1761318f9a684496571f5766802ac。源更新后复核；许可证、素材授权、依赖与输出用途分别处理。

## 一、电影化场景：不是把大模型和后期滤镜当成地编

- [参考研究](https://github.com/Prithvi-Web/cinematic-city-blender/blob/main/docs/01-study-the-reference.md)、[摄像机匹配](https://github.com/Prithvi-Web/cinematic-city-blender/blob/main/docs/02-matchmove.md)、[阴影反推光线](https://github.com/Prithvi-Web/cinematic-city-blender/blob/main/docs/03-light-from-shadows.md)：先把参考量成可验证的摄影机、地平线、透视关系、尺度、太阳方向，再开始灰模。用不移动的建筑/硬边拟合，而不是用水、烟或运动角色锁相机。保留相机/灯的唯一事实来源。
- [地编精细化](https://github.com/Prithvi-Web/cinematic-city-blender/blob/main/docs/05-modelling-detail.md)、[材质](https://github.com/Prithvi-Web/cinematic-city-blender/blob/main/docs/06-materials.md)、[港区实际代码](https://github.com/Prithvi-Web/cinematic-city-blender/tree/main/examples/harbour)与[村落实际代码](https://github.com/Prithvi-Web/cinematic-city-blender/tree/main/examples/village)：建筑先确定用途/进深/道路/承重，再按镜头尺度决定几何 detail 与局部材质；表面使用痕迹依实际工序、触摸、雨水、盐水及接触点分布。不同材料通过色温、粗糙度、微法线和反射层分开，而不是把整场改一种颜色。
- 参考港区包含真实比例码头、护舷、船体与工业装配几何，但其仓门仍有视觉构件附在实墙、部分吊运/海面静止等限制。因此它适合离线画面和资产构成研究，不能作为实际碰撞/门洞可通过或真实生产链的证明。村落生成地块时约束坡度、道路与房屋，不能用随意撒房替代功能地编。勿照搬其巨大船型、吊机、浓雾或静止人物。
- [大气透视](https://github.com/Prithvi-Web/cinematic-city-blender/blob/main/docs/09-haze-and-grade.md)、[实际复审](https://github.com/Prithvi-Web/cinematic-city-blender/blob/main/docs/10-review.md)、[最终渲染](https://github.com/Prithvi-Web/cinematic-city-blender/blob/main/docs/11-final-render.md)：灰模到真材质、真成像分阶段。真正的输出尺寸检查局部，而非只看缩略图。按图块坐标定位缺陷，回到世界坐标和资产来源，修复后同机位重新比较；用相邻帧查看闪烁、漂移、运动异常。低分辨率预览只用于快速反馈，不把放大预览称作最终高分辨率成片。参考的离线路径追踪、OIDN/采样数、CPU/GPU时长不换算实时帧率。

## 二、海浪：尺度、真实光学关系和时间稳定性

- [制作复盘](https://github.com/NeoHotaru/storm-wave-blender/blob/main/docs/making-of.md)、[真实海面脚本](https://github.com/NeoHotaru/storm-wave-blender/blob/main/mini_sea.py) 与 [相机追踪](https://github.com/NeoHotaru/storm-wave-blender/blob/main/measure/track.py)：先反推相机/刚体船比例、角度与运动、地平线，再拟合波形。作者复盘记录过相机俯仰符号错误导致假性高浪，说明镜头错误不能用加大波浪掩盖。
- [波峰拟合](https://github.com/NeoHotaru/storm-wave-blender/blob/main/measure/crest_fit.py)包含人工轮廓条件；海浪脚本使用四个谱段、可重复随机种子、坡度和受控位移，亚像素波纹能量可转到粗糙度，防止远景闪烁。泡沫标签随真实形变并按时间衰减。不能把带人工控制的结果称为纯全物理模拟；不能把风暴运动直接搬到平静港区。
- [泡沫定量](https://github.com/NeoHotaru/storm-wave-blender/blob/main/measure/foam_measure.py)、[海缘](https://github.com/NeoHotaru/storm-wave-blender/blob/main/check/seaedge.py)、[稳定性](https://github.com/NeoHotaru/storm-wave-blender/blob/main/check/steady.py)、[水面统计](https://github.com/NeoHotaru/storm-wave-blender/blob/main/check/waterstat.py)：保留真实岸水接触、船吃水、反射同一世界、连续地平线。对相同画幅以局部ROI检查波纹速度、光色分位数、轮廓、相邻帧一阶/二阶变化。水面静止、反射贴片或泡沫漂移均应被明确指出。离线频谱/流体/样本设置只能用来学习机制，不能声称已部署于实时网页。

## 三、实时场景的验收试验提案（尚未作为新采用方法）

| 步骤 | 明确合格条件 | 不合格反例 |
|---|---|---|
| 场景功能图 | 每个地块的用途、真实入口、储存/输入输出、人员避让、不同尺度层次；同一坐标中的真实走面 | 实墙前贴窗、空壳道具假称使用、纯装饰机械代替实际工序 |
| 相机与光 | 真实主要目标进入画幅安全区；同光方向/曝光，主物材料与背景可分辨；上下或反射面的相机明确世界参照 | 镜头穿墙、只提高全局曝光、剪切空间误称连续移动 |
| 水与岸 | 同一水面、真实吃水接触与尺度，用真实相机小步移动检查透视/水光；固定帧号验证连续相位 | 表面静止贴图随相机漂、规则或遮挡随摄影机任意换面 |
| 低分辨率到终检 | 快速预览定位，再真尺寸渲染；至少一轮新审查者独立挑错再返工；相邻帧与实际用户操作必须检查 | 通过CPU判例就宣布电影级、截图放大冒充实渲、不同机器/画幅测时直接比较 |
| 性能 | 等几何、等画幅、等灯位/材质的单变量A/B；记录首可交互时间、绘制调用、提交三角、帧时间与真实硬件 | 仅增体积，牺牲完整场景/碰撞来提高FPS，或者为离线高样本数给实时性能承诺 |

这两组参考归为制作与验证方法，不新增已采用方法条目。以后有完整目标硬件测量、原始尺寸输出或实际几何/时序反例，再进入方法台账的试验和复核。
