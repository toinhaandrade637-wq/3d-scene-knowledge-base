# 2026-12-29 · 程序化电影城市：构件材质、尺度与分离后期
在 [12月28日基础报告](cinematic-city-storm-wave-review-20261228.md) 之上核实用户新提到的具体数字和源码。仅静态读实际公开源，不执行外部工具，不复制原参考画面。

来源：Prithvi-Web/cinematic-city-blender，冻结 [e507bb4](https://github.com/Prithvi-Web/cinematic-city-blender/tree/e507bb439a4e7f8b549265dad5738ed6b8b5b3d0)。代码 MIT；若复制实质代码保留许可与署名，并尊重作者明确注明的原创参考摄影构图署名。

## 实际口径
- 0–14 正文15章；基础材质库49个唯一注册名，而不是全部工程仅49种材质。十五张数值生成纹理，非从外部扫描包导入。
- 作者的「90秒」是生成纹理约50秒、组装城市约45秒，不含环境安装、缓存、模拟与出片。8K宽幅10秒240帧约17.5小时（作者自报M5 Air 16GB、Blender5.3.1/macOS），非浏览器性能。
- `source/render_pass.py` 真实太阳正交深度EXR与 `source/pipeline/atmos.py` 低分辨率视锥体积网格单散射、按相机深度截断并与beauty合成。640×268×128约2195万体素，非实时轻量算法；运动体遮蔽不是本次固定深度图的能力。
- [作者实际说明与数字](https://github.com/Prithvi-Web/cinematic-city-blender#numbers) · [建模细节](https://github.com/Prithvi-Web/cinematic-city-blender/blob/main/docs/05-modelling-detail.md) · [程序材质](https://github.com/Prithvi-Web/cinematic-city-blender/blob/main/docs/06-materials.md) · [体积雾与后期](https://github.com/Prithvi-Web/cinematic-city-blender/blob/main/docs/09-haze-and-grade.md)。

## 可迁移方法
1. 先定灰模、真实米制空间、机位与太阳，再精模：改变剪影、接触和功能的部件用真实几何，平面污渍与细缝才由程序材质表示。同一个稳定构件ID生成色差，不随时间跳动；水线/积湿/磨损取决于实际方向和部件结构。
2. 分档使用同一材质数据库：离线允许节点、高分辨率程序生成或按需烘焙；网页优先共享材质、固定米制覆盖、纹理预算和实例随机参数。近/中/远同机位检查反射率、法线、粗糙度和边缘，不以文件大小替代质量。
3. 离线成片把静态遮挡体积光作为独立pass，先检查beauty/深度/太阳阴影，最后检查实际全分辨率。网页另选固定成本深度雾/低分辨率局部体积光，逐帧测首可用时刻、FPS、拖动延迟和视觉差。不可由后期遮住真实碰撞或生成本来不可见的游戏物证。
4. 港口示例是静帧/摄影机移动，作者列出水、人、车静止等不足，参考船壳截面、实际甲板件和材质结构，不把它当可走/可操作游戏港口。

## 复验门槛
两条方法暂为「试验」。下一工程选一个同尺寸小区域，以同一世界布局做原材质→程序材质对照；不改变导航或接触部件，检查同机位近中远和邻帧。离线与网页分别提交实际截图、耗时/设备和内存数据。技术本身不能替代剧本、角色、道具、规则与时间窗口的端到端验收。
