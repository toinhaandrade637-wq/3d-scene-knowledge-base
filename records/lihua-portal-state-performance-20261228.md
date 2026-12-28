# Web3D 勘景台：真实机位预览、停稳质量及分层缓存（2026-12-28）

## 已核实来源
- [Li Hua World 公开版本 81b635c2](https://github.com/toinhaandrade637-wq/lihua-world/tree/81b635c2a1e6f6b398862297dde51706c0be328f)：公开 Pages 与该版本入口字节一致，tower/gate/cabin 三张 1600×900 预渲染图与 Git blob 一致。
- [交互与预览](https://github.com/toinhaandrade637-wq/lihua-world/blob/81b635c2a1e6f6b398862297dde51706c0be328f/src/studio.js#L232-L316)、[资产组织与批次](https://github.com/toinhaandrade637-wq/lihua-world/blob/81b635c2a1e6f6b398862297dde51706c0be328f/src/core.js#L64-L195)、[PBR 与阴影](https://github.com/toinhaandrade637-wq/lihua-world/blob/81b635c2a1e6f6b398862297dde51706c0be328f/src/engine.js)、[空间照明](https://github.com/toinhaandrade637-wq/lihua-world/blob/81b635c2a1e6f6b398862297dde51706c0be328f/src/light.js#L320-L395)、[实际行走](https://github.com/toinhaandrade637-wq/lihua-world/blob/81b635c2a1e6f6b398862297dde51706c0be328f/src/walking.js#L4-L77)。
- 本记录为源码和真实发布静帧核验，不是同硬件帧率横评。

## 经验及验收
1. **首张静态参考应真正先于重型 iframe。** 给每次场景选择唯一 generation/epoch。真实图片解码后等待两次 RAF 呈现机会再开始重工作；错误、无图或短截止（例如 650ms）放行。RAF 回调不是实际显示时间；Element Timing 的 renderTime 或独立 CDP screencast + 网络请求时标可作为独立证据。旧选择迟到不得替换新画面。历史参考明确标识，不能冒充当前实时像素。
2. **分离真实首帧、首次可操作和最终材质。** GPU 提交成功、视口尺寸与实际非零三角/绘制量验证后才命名为 live ready。可单独延迟纯摄影材质模块，不能延迟关键几何、碰撞/规则和实际控制；加载失败显式回退，摄影材质完整呈现另计时。禁止把显示静态图或 CPU 创建材质等同真实首帧。
3. **停止操作必须恢复静帧质量。** 活动阶段按真实帧耗时降低临时渲染成本，停止220–350ms后恢复用户目标分辨率并至少实绘一帧，不等待低频 idle 采样的“高 FPS”。否则闲置节流会永远阻止自动恢复。首帧、移动、停止、快速切换都测试实际画布尺寸及正式时钟不被门面操作推进。
4. **状态签名而不仅是机位 ID。** 只有 source / asset / material / light SHA，真实机位、面、FOV、镜头姿态、机关状态、时间、显示选项一致时，才把已渲染静帧用于精确静态兼容；不等同实时FPS。移动立即使用实时渲染，停稳恢复目标画质。截图导出原生画布；导演特权链接不可用于正式游戏绕过访问限制。
5. **批次与阴影缓存必须按真实状态。** 示例校园域有约 161 万三角及 2341 部件；不能把小文件或少面当质感标准。仓库代码采用完整域分卷并行取回 gzip，按材质/遮挡状态/空间 tile/移动类组织批次，近远场阴影分别维护，静态与动件分开。具体迁移需要同机位同硬件 A/B，记录 draw calls、实际 GPU 时间、首帧及静止质量；不能直接把自研 WebGL2 优化数字搬到 Three.js。
6. **材质真实感来自局部几何和照明。** 窗开口、实体厚度、门槽、承重件、接触阴影与光方向首先应正确；独立材质通道和有实际来源的粗糙度/反射，而不是整体拉曝光或加无效噪声。实际步行按三角与可支撑脚点验证，避免通过动画平滑穿墙。

验收优先按真实可见输出、同状态对照、脚点连续、截图真实性和响应时序。不得用静图、代码通过或模型体积作为最终画质/实时性能认证。
