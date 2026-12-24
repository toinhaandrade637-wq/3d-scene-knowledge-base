# 高质量 HTML 三维作品怎样做、怎样验

[首页](../README.md) · [可运行样件](../lab/README.md) · [完整 HTML 源码](../lab/render-lab.html) · [场景控制实例](../cases/lihua-v77/README.md)

能否用一份网页搭出可信空间，要从打开页面、走动、看清细节、改变状态、离开后回来五个时刻判断。下面的要求面向可操作的作品，具体交付方式由项目决定。

## 1　先把目标写到能被验收

| 观众要做的事 | 设计要求 | 拿什么验收 |
|---|---|---|
| 一打开就知道在哪 | 主画面先建立尺度与场所，操作放在对象附近。主操作用具体动词，收起调试字样与制作版本 | 从冷启动进入，不读说明，能找到入口、第一步和返回方式 |
| 看出物件怎么做成 | 轮廓、结构厚度、连接件、材料分区先成立。近景足够细，远处细节服从画面主次 | 同曝光正反打、低角接地、掠射高光、近景和横移 |
| 自己走、自己看 | 门状态和脚下支撑统一。相机绕实际目标，有合理的缩放、俯仰边界和复位 | 一次长位移和多次短位移，手机拖动，走进门再倒退，站在门槛上尝试关门 |
| 看清按钮是否生效 | 开始、处理中、完成、失败有对应画面。按钮标签取自当前状态，禁止重复触发互相冲突的动作 | 连续点击、拖到一半放手、跳转机位、切到后台再回来 |
| 保存和转交 | 浏览器可操作的场景、静帧、脚本、离线单页分别标明。只提供实际需要的导出 | 重新打开交付文件。核对导出尺寸、当前视角、透明度、色彩、门态以及是否混入界面 |

**界面取舍**　先让作品占据主要视野。桌面可以把对照图和参数并排，手机把画面、关键切换和单项参数依次排列。拖拽热区大于视觉分界线，触摸只在画面范围接管手势。给键盘用户等价操作，焦点清晰，避免用颜色单独表达状态。加载时保留可理解的画面或明确进度，失败时说明失去哪些能力。

## 2　渲染要求如何落到代码

| 环节 | 实现 | 会暴露问题的画面 |
|---|---|---|
| 几何 | 统一米制和轴向，使用真实厚度、倒角、接缝和支撑。程序实体也要有可追踪的局部坐标 | 侧逆光下环的亮边、桌腿和轮子落地、门袋全开 |
| 材质 | 分开基础色、粗糙度、金属度、法线与透射。颜色数据按色彩空间处理，标量贴图保持线性 | 同一扇窗下金属、漆面、织物和石材的高光宽度 |
| 光线 | 明确主光从哪里进来，补光从哪里反弹，接触阴影来自什么。透明物与动态部件分别处理 | 关掉主光、横移看窗影、抬起道具看旧阴影是否残留 |
| 输出 | 先在线性空间计算光照，再做高光映射和显示转换。避免重复编码。抗锯齿和采样要接受运动检验 | 金属亮边、细网格、远处栏杆、低亮渐变和高对比文字 |
| 连续性 | 绑定相机、物体、事件和灯光。实时档、精细档与固定图保留同一世界状态 | 快速转动后停下、反向播放、连续换场、立刻导出 |

[轨道仪实验](../lab/README.md)的 `field` 定义结构，`material` 计算表面，`visibility` 与 `shade` 分别估算接触遮蔽和主光，`room` 给出窗光反射，`trace` 处理相机。点击“这一步怎么做”查看实际运行的 GLSL 片段。几何和着色分开，方便只替换一个假设。

| 同一机位，左边为粗糙度 0.26 | 右边为粗糙度 0.62 |
|---|---|
| ![金属窄亮带和球面窗影](../lab/plates/finish.webp) | ![黄铜和球面变得柔和，台面维持原样](../lab/plates/satin.webp) |

**现场检查**　点“磨砂”，把分界线从球面推到底座。左右高光应变化，台面应保持一致。选“无阴影”，观察底座贴地的暗边。打开实验条件可复制当前机位、参数和静帧分辨率。[离屏复现记录](../lab/render.json)保留两次分屏和分别绘制的像素比对结果。

## 3　一套状态，三种使用方式

人物能否通过、预设路线是否前进、按钮能否收桥，三者读取同一组事实。以下是独立教学函数，可直接放到浏览器控制台测试。真实项目还要对通行范围内的实际网格做扫掠。

```js
function passage({ stopped, cabinOpen, gateOpen, bridgeLevel, occupied, width }, x, radius) {
  const ready = stopped && cabinOpen && gateOpen && bridgeLevel
  const fits = Math.abs(x) + radius <= width / 2
  return { canPass: ready && fits, canRetract: ready && !occupied }
}
const sample = { stopped: true, cabinOpen: true, gateOpen: true,
  bridgeLevel: true, occupied: true, width: 1.20 }
console.assert(passage(sample, 0, 0.205).canPass)
console.assert(!passage(sample, 0.56, 0.205).canPass)
console.assert(!passage({...sample, bridgeLevel:false}, 0, 0.205).canPass)
console.assert(!passage(sample, 0, 0.205).canRetract)
```

检查固定玻璃、舱门运动和临界时刻时，参考[实际步行代码](https://github.com/toinhaandrade637-wq/lihua-world/blob/81b635c2a1e6f6b398862297dde51706c0be328f/src/walking.js)及[自动测试](https://github.com/toinhaandrade637-wq/lihua-world/blob/81b635c2a1e6f6b398862297dde51706c0be328f/tests/walking.js)。

## 4　低配、缓存与响应速度

- **只在需要时重绘**。静止画面无需持续占用 GPU。输入期间降低像素预算，停稳后恢复。交互降档不能改变碰撞、剧情时间或实际状态。
- **分开预算**。CPU 检查脚本、空间索引、对象分配和场次切换。GPU 检查像素数、透明层、阴影、反射、绘制批次。CPU 提交命令耗时不能当作 GPU 完成一帧的耗时。
- **异步请求有归属**。请求完成时重新核对机位、光向、门态和版本。旧请求晚到不得盖住新画面。切换模型后释放不再使用的缓冲、纹理、监听器与定时器。
- **没有 WebGL 2 时**，可以提供同源固定图、文字说明或简化实时管线，清楚标出功能范围。固定图与真实行走的验收分开。
- **尺寸要跟容器走**。用 CSS 控制可见尺寸，用实际像素预算限制绘制尺寸。视口比例和投影矩阵一起更新。导出前先恢复目标相机、灯光和分辨率，再保存。

一次真实复测至少记录设备、浏览器、画质、物理分辨率、场景、样本数量和未测范围。示例目标为 60 帧每秒时，每帧预算约 16.67 毫秒。30 帧目标约为 33.33 毫秒。检查 P95 和最慢的动作，不能只看平均值。下例在前台按显示帧回调采样，运行后请在实景中执行预先约定的路线。

```js
function sampleFrameTimes(n = 300) {
  if (!Number.isSafeInteger(n) || n < 1) throw RangeError('采样数须为正整数')
  const samples = []
  let last, request
  return new Promise((resolve, reject) => {
    function cleanup() {
      document.removeEventListener('visibilitychange', interrupt)
      cancelAnimationFrame(request)
    }
    function interrupt() {
      cleanup()
      reject(Error('本轮页面不可见，请重测'))
    }
    function frame(t) {
      if (document.hidden) return interrupt()
      if (last !== undefined) samples.push(t - last)
      last = t
      if (samples.length < n) { request = requestAnimationFrame(frame); return }
      cleanup()
      const sorted = samples.slice().sort((a,b)=>a-b)
      const q = r => sorted[Math.ceil(r*n)-1]
      resolve({ n, p50_ms:q(.5), p95_ms:q(.95), p99_ms:q(.99),
        longest_ms:q(1), over33_ms:samples.filter(x=>x>1000/30).length })
    }
    if (document.hidden) return interrupt()
    document.addEventListener('visibilitychange', interrupt)
    request = requestAnimationFrame(frame)
  })
}
sampleFrameTimes().then(console.table, console.warn)
```

这段代码只量回调间隔。静止不重绘时，回调仍可能跟随显示刷新，不能据此证明场景渲染帧率。正式测试还需验证每帧是否实际提交，以及输入响应、显存、冷启动和重入后资源释放。

## 5　交付前最后一轮

- 同一段操作分别在桌面、窄屏和目标低配环境执行。进入、离开、快速切换、复位、导出、重新打开。
- 关掉帮助文案后观察界面。关键控件能否找到，焦点能否看见，画面有没有被面板遮住。
- 记录最差机位，同时交回有效的正反打。对照图写清唯一变量。画面与交互都要有失败条件。
- 引擎、模型或浏览器升级后，用[同一份试验单](../templates/experiment.md)回归。好看的旧图、一次满帧或更长代码均不能代替这轮检查。
