# 扫描资产、合法公开网页与可玩的影视级关卡
核验日期：2026-12-29。政策、发布许可及软件支持随时间变化，查询当次来源和资产页面。
本记录只收录通用方法、公开来源及可验证工程经验；不上传第三方扫描文件、参考影像或私人剧本。

## 1. 新政策，不等于所有文件可公开再分发

| 第一方来源 | 当前可据此确认 | 不应推出的结论 |
|---|---|---|
| [Quixel：2026-11-05 公告](https://quixel.com/news/update-megascans-are-going-free-again) | 全 Megascans 库再次在 Fab 免费；新条款增加与 Megascans、Megaplants 的 AI 训练权利；2025-01-01 起购买的 Megascans/Quixel bundles 按公告退至 Epic Account Balance，预计 2026 年底可见；具体需按账户资格和条款处理，企业合同继续。 | 免费不等于 CC0、源文件公开许可、任意模型训练权利转让或每项已在当前账号到账。 |
| [Quixel 官方 AI 信息](https://quixel.com/ai-info) | 页面曾列出 2,000+ 免费 Megascans 及全部 Megaplants 免费。与较新且有日期的公告口径不同，单个资产需查看当前条款和列表。 | 不能把不同日期的数量合并或覆盖具体资产的许可证。 |
| [Fab EULA](https://www.fab.com/eula) | 官网摘要允许使用/改编于项目、发布合并到项目中的内容、兼容的非 UE 工具、向同项目协作者私下共享；不允许独立销售或免费再分发资产，或让他人如此再分发。Personal/Professional 不表示不同使用权；Reference-only 不含源文件。CC-BY 另计。 | 摘要非具有约束力的完整条款；本次公开入口可核验摘要，未取得完整当前法律条款文本。不对某一网页分发方式做绝对合法断言。 |
| [Fab 官方购买与下载说明](https://dev.epicgames.com/documentation/fab/purchasing-and-downloading-assets-in-fab) · [许可与价格说明](https://dev.epicgames.com/documentation/fab/licenses-and-pricing-in-fab?lang=en-US) | 历史 Quixel/Bridge 获取物遵循其获取时许可；Fab 当前获取或更新后下载可能对应 Fab Standard 条款。查看单品许可与实际版本。 | 不把新公告自动追溯给所有老下载物，不把免费价格当许可类型。 |
| [Epic Content License Agreement](https://www.unrealengine.com/eula/content) | 对该协议覆盖的历史资产，第3/4/5/7节及 Megascans 附录区分项目不可分离目标代码、线性媒体、协作者源文件共享、UE-Only、旧计划等限制。 | 不把此历史获取协议当作所有 2026 Fab 单品的现行合同。 |
| [Poly Haven License](https://polyhaven.com/license) · [ambientCG 示例](https://ambientcg.com/view?id=Gravel042) | 对标有 CC0 的实际资产允许广泛使用和再分发；网站标识/示例、网页图文及 API 服务是另外的权利和使用规则。 | 不批量抓站、不复制商标和作者示例、不以 CC0 名义提交来源不明的其他文件。 |

**公开网页的保守发布门禁：** 静态站、公开 Git/Pages、单 HTML（含 base64）、可下载 GLB、WebP/KTX2、浏览器网络请求均可能使源资产可逐件获取。改名、混入 ZIP、嵌入 GLB、压缩、合并提交、降低贴图分辨率、修改几何不当然获得独立再分发权。对 Fab Standard/Megascans，先取得具体资产、实际取得版本、完整适用条款及公开交付方式许可核验；否则仅作参考，不进入可提取的公开源码或客户端包。私有生产环境按具体许可使用，线性输出另核对应权利。公开包优先原创、明确可再分发的 CC0、满足全部署名义务的合规资产；第三方 CC-BY 单独检查作者、链接、许可文本与改动说明，不能混同 CC0。本次未执行领取、登录、购买、下载 Fab 扫描或变更许可。

### 最小资产清单
每一文件（含派生图）至少有：assetId；作者/发布者；精确项目页与原文件 URL；取得日期与版本；原件 SHA256、派生文件 SHA256；实际许可证 URL/文本存档时间；尺寸、米制 UV 比例、色彩空间、纹理通道、LOD/碰撞体；修改记录；允许出现场所（私有制作、线性成片、公开源码、公开网络 payload）；状态（未核实/许可/拒绝）。审查构建文件与 URL manifest，递归检查打包内容、远程运行时请求和公开历史，而非只看仓库根表。许可证不明，一律不通过公开发布门禁。方法 M05 的落地试验要用可核验文件清单模拟正反例，而非宣称法律意见。

## 2. 从真实扫描素材变成有功能关卡
[Quixel](https://quixel.com/) 的实景摄影测量、拓扑与比例适合建立真实表面，不是自动完成地编。官方扫描教程：[大山崖/建筑](https://dev.epicgames.com/community/learning/courses/Lep/unreal-engine-realityscan-scanning-by-quixel/MkKM/unreal-engine-realityscan-scanning-large-cliffs-mountains-buildings-and-more)、[模块化采集](https://dev.epicgames.com/community/learning/courses/Lep/unreal-engine-realityscan-scanning-by-quixel/oEDx/unreal-engine-realityscan-modular-asset-scanning)。远景整体轮廓、多个角度、近距细节属于不同尺度信息；可重复部件应独立处理但仍匹配整体。不要把纹理当山体起伏。

### 合法公共资产的选材示范（仅官方参考链接，未下载）
- 海蚀岩体形态：Fab [Coast Rauk cliff L01](https://www.fab.com/listings/d76f1ba7-8142-4e72-b4bd-31bf65e8a1d6)（约 3.26×4.67×9.15 m）与 [L02](https://www.fab.com/listings/4060dde1-7263-4158-92e4-16a5bf5f9404)（约 10.61×4.42×3.86 m）；[Sandstone Cliff](https://www.fab.com/listings/528018f8-ee95-4d97-ad81-cb78c0be1593)。用其分层裂面、足部侵蚀与量感作观察，不将其源数据放在公共包。
- 可选 CC0 海岸：[Coastal Cliff 01](https://polyhaven.com/a/coastal_cliff_01) 约 92 m、866K 面；[Coast Rocks 03](https://polyhaven.com/a/coast_rocks_03) 宽约28.3 m、2M面；[Coast Rocks 02](https://polyhaven.com/a/coast_rocks_02) 约49.5 m、2M面。大扫描是地形模块的参考与输入，不直接原分辨率铺满岛屿。
- CC0 表面：[Seaside Rock](https://polyhaven.com/a/seaside_rock)、[Lichen Rock](https://polyhaven.com/a/lichen_rock)、[Coast Land Rocks](https://polyhaven.com/a/coast_land_rocks_01)、[Weathered Planks](https://polyhaven.com/a/weathered_planks)、[White Plaster Rough](https://polyhaven.com/a/white_plaster_rough_01)、[Cobblestone Pavement](https://polyhaven.com/a/cobblestone_pavement)、[Gravel042](https://ambientcg.com/view?id=Gravel042)；[Modular Wooden Pier](https://polyhaven.com/a/modular_wooden_pier) 的木构造参考。

### 建立真正的关卡空间
1. 先确定玩家身高/手臂、真实承重面和实际足点。由剧情动作确定路径，留窗口、梯口、转弯、两人会车、载货手推车宽度和观察眼位，而非先铺扫描碎石再加无形行走板。可用胶囊打通主路线；动画用完整身体/袖口/携物包络做补充。所有硬物落地、有连接、有日常使用/排水/清洁/维护入口。站内尺寸是导演制作决策时，应注明而非冒称原剧本规定。
2. 关卡标志在远景能定位，在脚下可解释下一步；一眼确立入口、目标和退路。地铺从码头→工作区→观察位置→离场有连续关系；同一空间的导演轨迹、自由行走和操作测试均取真实网格。未写剧情不必杂乱堆物件。
3. 山体用多尺度轮廓（基岩控制大势、侵蚀控制中尺度、层理裂痕控制近尺度），不要密集同尺寸石柱或纹理圆锥。用扫描截取自然互补的裸岩面，分块避免同向复制；水线色深变化与潮间带磨损随世界实际高度；不把植被生长于倒置或无支撑面。材质粗糙度变化、墙脚水痕、磨损、接触阴影从真实结构得来，不依赖灰雾/泛光。
4. [Unreal 官方 Mesh Terrain](https://dev.epicgames.com/documentation/unreal-engine/mesh-terrain-in-unreal-engine) 的网格地貌支持复杂悬垂；[高度图](https://dev.epicgames.com/documentation/unreal-engine/creating-and-using-custom-heightmaps-and-layers-in-unreal-engine?lang=en-US) 适合大面积连续坡度。浏览器项目可同理采取高程主地形+少数真实岩面补充，不假设 UE 专用技术一键迁移。Lod0优先剧情近景的物证、手/锁、脚下踏面、门窗；远山/远岸减面；实际可走几何和碰撞依据固定、不能由远景 LOD 切换而改变。
5. 单独测每个包的实际下载、解码、纹理上传、绘制、主线程输入，不能把面数或 MB 当质量指标。先建立低耗可编辑粗样，再在工作量预算内迭代可见缺陷；新增素材都在正常用户的快档与高档实际机器上回读。

## 3. 专业案例给出的具体关卡方法
| 来源（仅研究方法） | 迁移做法 |
|---|---|
| [Naughty Dog：Uncharted 4 climbing](https://www.naughtydog.com/blog/uncharted_4_climbing_legacy_of_thieves_collection_pc) | 可调的攀爬拍摄墙、多种握点组合及真实重心，使动画从可触及接触点出发。先测角色脚底与手的位置和可达范围，机件/道具不按绿灯直接穿过手。 |
| [Naughty Dog GDC 2017](https://www.naughtydog.com/blog/naughty_dog_gdc_2017) · [五周年回顾](https://www.naughtydog.com/blog/uncharted_4_a_thiefs_end_the_5_year_anniversary_retrospective) | 真实载具/道路互动与叙事环境并行，不把叙事机位另做物理世界；大分区要有各自功能和地方性。 |
| [PlayStation：Gravity Rush 2 官方介绍](https://blog.playstation.com/2016/08/24/the-new-characters-and-places-in-gravity-rush-2/) | 具有生活与生产逻辑的漂浮住区、往来贸易与补给，使上下/悬空空间也需要明确交通、物流和角色支撑。重力方向另于相机方向定义；连续体运动同一世界。 |
| [Return of the Obra Dinn 作者站](https://obradinn.com/) · [PlayStation 发布介绍](https://blog.playstation.com/2019/10/11/the-drop-new-playstation-games-for-october-15-2019/) | 身份推断来自真实观察和证据交叉，而不是路线位置直接给答案。制作“证据→比较→主动选择→结果”，允许相似表象和失败代价。 |
| [Outer Wilds 发行商](https://new.annapurnainteractive.com/en/games/outer-wilds)（搜索索引可见官方简介，本次未完整打开网页，不作具体代码结论） | 同一世界的时间循环与线索变化；将时间做成可理解的现场事件，而不是每次重置人物坐标。 |
| [HSE 港口登船通行](https://www.hse.gov.uk/ports/access-to-vessels.htm) · [UK MCA MGN 533](https://www.gov.uk/government/publications/mgn-533-m-amendment-3-means-of-access/mgn-533-m-amendment-3-means-of-access) | 只作虚构船岸交接的可理解性参考：船/岸实际高差、舷梯落点、扶手、平台面、潮位、伸缩、缆位与围护关系；非真实安全工程认证。 |

## 4. 玩法必须由同一实体状态驱动
方法 P05：物证的实物几何、玩家实际眼位/耳位、实际取样窗口与状态必须直接关联。能看到/听到某物不等于身份答案；原人用自己的身体/道具；验证事件要写入同一实体账本，包括唯一物件 ID、原持有人和当前实体父节点、实际双方接触、动作前后状态、失败/退件/时限、角色连续轨迹。导演镜头可复现具体行为，不得用预置答案替代正式输入；玩家到达一处不应制造另一身份或重新赋予真钥。

建议压测：正确/错误身份、不同时到达、仅一人握、不完全入槽、松手、离港同刻、逆向重置、遮挡、脚点/道具失去支撑、真实退件、跨班次锁定、回访、最终全员真实越线。若物证流转与收件账本根本未集成，即使局部截图正确仍关闭正式胜利宣称。转场在同一连续实体路线做，静态上下视角切换只标“摄影机”。

## 5. 实例经验：扫描贴图异步加载的实际失败模式
跨引擎通道降级已有 L03（不重复建立第二套 OpenPBR 规范）。[OpenPBR](https://academysoftwarefoundation.github.io/OpenPBR/index.html) 是表面规范；[Blender glTF 导出](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) 的 metallic-roughness、baseColor sRGB、线性法线和 ORM 通道不能自动做到完整 OpenPBR 外观一致。常规 glTF 法线 +Y，AO/R/metal 的 R/G/B 分别对应；GLB 内嵌不绕过许可。可选压缩 KTX2 [KHR_texture_basisu](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_texture_basisu) 必须有真实浏览器解码支持，在相同质量与设备预算上对比。

新实测 R04：某大型实时网页的渐进式本地照材质先上传 1×1 占位，再替换 512×512，运行中出现 GL_INVALID_VALUE/Offset overflows；由于纹理数据存储尺寸已固定。改为从初始化就固定实际 512×512 Canvas，并异步绘制像素至同一尺寸，再标记纹理更新。独立软件渲染首轮没有撞上竞态，因此需要故意延迟纹理网络请求、在加载/暂停/切换场景时测试。修复后实际四张纹理全部 ready，GL 与 JS 错误均为 0；此证据仅针对该加载路径，不代表所有浏览器/硬件。新纹理尺度、mip、格式、绑定生命周期变化须回归。照材质加载失败可回落到有清晰标示的程序材质，不能把静态旧图假装实时渲染。

## 6. 验收门槛
- 同一机位、曝光、色调映射和真实构件比较快档、高档、素材清晰度和接触关系；真实光照/高光/阴影的区别单独验证。
- 首帧、首有效输入、90%/99% 帧时间、峰值主线程长任务、贴图就绪分别测。用户常用 Windows 有硬件结果才称实机流畅；软件浏览器是真实渲染但不代替目标设备。
- 人物、物证、船/岸与工作区：远景地图、正常玩家视角、近距手/脚/钥匙三个尺度必有。两相邻帧与动态关键段，不只静帧。未通过的证据写清。
