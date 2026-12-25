# R03 · 大型静态地形的保守视锥索引裁剪

**结论：试验（工程建议）。** 适用于三角面集中在少数跨很大空间的静态地形网格、且 GPU 几何提交确为瓶颈的浏览器场景。与 R01 的相机碰撞求交不是同一个问题。与 R02 的固定面数分块也不同：不预设全设备通用的分区尺寸。

![跨分区三角与真实包围盒的原创顶视示意](figures/R03-bounds.svg)

图为原创几何示意，不是渲染截图。

## 为什么要做

整片地形合成一个网格，可以减少提交次数，但只要它的包围体与相机视锥相交，整个网格都可能参与提交。相反，将每块地形变成一个新的网格，又可能出现过多 draw calls。首先按实际每个对象的提交面数和所属区域定位瓶颈，不凭文件大小猜测。

## 最小设计（原创建议，非项目性能实测）

1. 保留完整的逻辑源网格、碰撞体和实例矩阵。只对不投影、静态、不透明、没有顶点位移的远景地形试验。
2. 从真实三角顶点构建局部空间分区：可按三角重心放入一个桶，但该桶包围盒要覆盖所有入桶顶点，包括跨桶的大三角形。不可仅以格子的名义范围进行裁剪。
3. 使用实际绘制的相机投影矩阵与世界逆矩阵建立视锥，将桶包围盒变换至世界坐标。只有确定与视锥不相交的桶才可以省略。
4. 按原三角顺序收集所有可能可见的索引。共享原顶点、法线、UV 等属性，保留原材质；另用绘制索引或分区批次提交。若 CPU 整理费用、内存或提交次数反而增加，则退回原路径。
5. 动态阴影需要独立的光源视锥与正确失效条件。**相机不可见不等于不参与阴影或反射。** 透明材质排序、镜面/门户、形变、骨骼、实例特效、多次绘制的材质组以及跨区遮挡另行研究。逻辑源网格在渲染代理释放后必须完整可用。

独立概念函数（调用者提供真实 THREE.Camera、源网格与含所有顶点的桶包围盒；不替换引擎完整渲染器）：

```js
function selectVisibleBuckets(THREE, camera, mesh, buckets) {
  camera.updateMatrixWorld();
  mesh.updateWorldMatrix(true, false);
  const clip = new THREE.Matrix4().multiplyMatrices(
    camera.projectionMatrix, camera.matrixWorldInverse
  );
  const frustum = new THREE.Frustum().setFromProjectionMatrix(clip);
  return buckets.filter(({ bounds }) =>
    frustum.intersectsBox(bounds.clone().applyMatrix4(mesh.matrixWorld))
  );
}
```

真实三维网格应再按原索引顺序收集对应三角形，并测量其 CPU 代价。上述函数未对任何具体项目给出帧率结论，也不是碰撞/遮挡查询。

## 已运行的独立几何单元测试

通过 [原创标准库测试](../tools/test_frustum_bounds.py) 检查真实三角形与六平面视锥的交集，再对比其包围盒的保守裁剪。固定随机种子 20261224、10,000 三角形，真实相交 5,379、保守额外保留 2,609、安全剔除 2,012、真实相交却被剔除的假阴性为 0，另通过跨格三角和边界两个断言。命令：`python3 tools/test_frustum_bounds.py`。该结果只说明这一测试集合的数学实现，没有运行 Three.js 或 GPU，也不证明真实图像、硬件速度或任意几何全部正确。

## 验收

| 变量 | 原组 / 优化组固定条件 | 通过标准 |
|---|---|---|
| 视觉 | 同一真实相机、准点、灯光、材质、画质、渲染尺寸 | 两张实际渲染像素/边缘对比，连续转动、拉近拉远、跨视锥边界，无漏面、闪烁或失去接触阴影 |
| 源数据 | 输入几何和完整索引，场景层级、碰撞/射线 | 前后逐项核对原索引、对象变换、拾取对象及实际可通行路线 |
| 实际提交 | renderer.info 的同一渲染阶段与统计口径 | 记录 calls、triangles 等原始读数；只在实测收益且画面一致时启用 |
| 时间与内存 | 同设备、浏览器/Three 版本、无其他并行负载；冷启动及预热后多次运行 | 分开计分区建立、索引更新、渲染 CPU 提交、GPU 完成与持续输入响应；保留 P50/P95、峰值内存及不能测的项 |
| 边界 | 视锥边缘、大跨区三角、关闭优化、异常回退 | 不剔除可能参与成像的面；关闭后恢复整套原始几何 |

测试截图只能证明对应时刻的画面；软件 WebGL 数据不可宣称用户 Windows GPU 帧率。渲染调用返回耗时也不等同于 GPU 完成。真实目标设备和完整项目动态测试未完成前，不把工程建议升为“采用”。

## 参考

- [Three.js Frustum 官方源码](https://github.com/mrdoob/three.js/blob/master/src/math/Frustum.js)：构建视锥与包围盒相交的真实接口。
- [Three.js BufferGeometry 官方源码](https://github.com/mrdoob/three.js/blob/master/src/core/BufferGeometry.js)：索引几何、绘制范围的接口。
- [Three.js WebGLRenderer 官方源码](https://github.com/mrdoob/three.js/blob/master/src/renderers/WebGLRenderer.js)：相机视锥与 renderer.info 重置口径。实际复现记录锁定所使用的 Three.js 版本，不假定主分支行为永久不变。
- 关联库内 [R01/R02](README.md)、[实验模板](../templates/experiment.md) 与 [HTML 验收](../docs/html-master.md)。

