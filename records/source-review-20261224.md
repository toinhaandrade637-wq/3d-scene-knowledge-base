# 2026-12-24 · 公开参考源复核（不导入第三方媒体）

本轮读取的是公开索引和 README，不运行第三方脚本。项目描述是作者声明，不是独立复现。案例热度、漂亮封面与库中的资源数量均不构成模型性能或实时帧率的基准。

| 公开来源 | 核对到的事实 | 可以新增的验证线索 | 不直接采用 |
|---|---|---|---|
| [Flowith Awesome GPT-6.3 Astra](https://github.com/flowith-ai/awesome-gpt-6.3-astra/blob/main/README.md) · README blob 11c43012ca043dbf5b1263270d737a226127950f | 聚合案例与部分可重建入口，按多个方向组织；首页多个数量口径不同 | 只选有公开源码、环境、输入与最终演示的 3D/交互案例，记录版本；统一开工单、单变量对照，关联 M02 | 不抄动态数量作横向比较，不以点赞、封面或视频证明模型全面优越 |
| [Backyard POV](https://github.com/RezAIT00/agent-demos/tree/main/prompts/backyard-pov) · README blob c52621656c94631b1508939f3a875cec17cb0f99 | 作者描述 20 个代理在共享工程中协作，产出 60 秒 Blender 逐帧路径追踪作品；有总合同、分岗 brief、装配和审查流程入口 | 检查总合同里的统一坐标、交接、版本、评审与渲染门槛，先独立复现小段再判断岗位划分。关联 M02/Q03 | 不是 HTML 实时基准；不下载影片、声音或 1.08GB 工程作为公开知识库资产；不运行外部脚本 |
| [awesome-ai-art](https://github.com/s045pd/awesome-ai-art/blob/main/README.md) · README blob 64c2ba8273073f8bbfa978cd6b511e00dac0489e | README 索引风格拆解与现场 shader 展示；代码标示 MIT | 固定同一几何/摄像机，单独替换材质、色域映射、笔触或着色机制，再检查近景、横移、反打。关联 L01/Q01 | 参考作品、图片、模型、纹理各自核对权利；不因代码许可证推断全部艺术作品可转载，不搬运图库或第三方图像 |

优先把源项目版本、许可、复现状态录入队列；暂无项目实测结论，勿仅因发布日期更新而刷新旧方法的复核日期。

### 2027-01-01 复查

- Flowith README blob 775b1d20aee6e754c2c6f976272dc74581367e51：汇总已变更，但案例数量和互动数不作质量指标；无新增直接采用项。
- Backyard POV README blob 仍为 c52621656c94631b1508939f3a875cec17cb0f99；另读其 SOUND brief，门角、头朝向与事件输入已纳入 [A01 独立试验](portal-acoustics-and-light-20270101.md)。
