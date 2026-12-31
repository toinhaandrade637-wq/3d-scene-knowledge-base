# 《李华，收到请回复》可步行场景复盘

[首页](../../README.md) · [V77 固定提交](https://github.com/toinhaandrade637-wq/lihua-world/tree/81b635c2a1e6f6b398862297dde51706c0be328f) · [在线场景](https://toinhaandrade637-wq.github.io/lihua-world/#tower) · [完整记录](../../archive/drive-2026-12-24/场景与道具制作_全流程经验手册.md) · [输入文件与日志校验](evidence/checksums.json)

2026-12-24 用 Node.js 24.24.0 复测。下图引用公开工程同一提交的机位原图。在线站点可能更新，以下结果只对应 V77。

## 1　树边邀约要从谁的视角判断

| 来客看向大楼 | 从馆门回望 |
|---|---|
| ![树池旁立牌的背撑和正对面的馆门](https://raw.githubusercontent.com/toinhaandrade637-wq/lihua-world/81b635c2a1e6f6b398862297dde51706c0be328f/stills/invite.webp) | ![招牌面对馆门，接驳站位于后方](https://raw.githubusercontent.com/toinhaandrade637-wq/lihua-world/81b635c2a1e6f6b398862297dde51706c0be328f/stills/lookBack.webp) |
| 先见树、牌背和大楼，绕到桌侧再交谈 | 正面文字朝向馆门，来车方向只需辨认出引导点 |

一场戏用三个位置完成。树边接待，在科普馆一层右侧试玩，出门后回访。接待桌距树心 4.22 米、离馆门 16.98 米。牌子的可读面朝向馆门，朝馆门的水平点积约 +1.000，朝车站约 −0.920。换视角后还要检查灯杆、箱子、树池和行人的遮挡。

| [从接待桌出发](https://toinhaandrade637-wq.github.io/lihua-world/#greeting) | [从广场出发](https://toinhaandrade637-wq.github.io/lihua-world/#invite) | [从接驳车出发](https://toinhaandrade637-wq.github.io/lihua-world/#threshold) |
|---|---|---|
| `gameEntry`　29.80 米 | `trial_arrive`　46.87 米 | `stationGame`　84.71 米 |

三条路线都到同一张试玩桌。直线距离用来摆放，路径长度用来排时间。带邀约的来路在桌前停留约 2.2 秒再转向馆门。

## 2　为什么看得见门，仍会穿过玻璃

| 9 秒，闭门 | 14.9 秒起，通道就绪 |
|---|---|
| ![闭合侧门与窗外站台门](https://raw.githubusercontent.com/toinhaandrade637-wq/lihua-world/81b635c2a1e6f6b398862297dde51706c0be328f/stills/podExit.webp) | ![侧门及站台门打开且过桥板放平](https://raw.githubusercontent.com/toinhaandrade637-wq/lihua-world/81b635c2a1e6f6b398862297dde51706c0be328f/stills/podExit-open.webp) |

视觉、脚底和相机分开测试。只测三角形边缘会漏掉大块玻璃中部。人物碰撞增加身体上下截面的检测。自由相机检查整段位移，从当前动画姿态计算最近碰撞。沿相同路径一次走完、拆成 37 次走完都要试。

| 场景时刻 | 舱内向外，目标 Y 为 3.45 米 | 站台向内，目标 Y 为 −0.23 米 | 站台回走，偏离中心 0.56 米 |
|---|---:|---:|---:|
| 14.8999 秒 | 1.190，阻挡 | 2.094，阻挡 | 2.094，阻挡 |
| 14.9000 秒 | 3.450，通过 | −0.230，通过 | 2.094，阻挡 |

另查进站时车头车尾、车体坐标和桥墩。2,048 米贯通线路与科研楼七层环廊是两种空间关系。镜头只演最后 39 米进站，不能据此把城际线缩成楼前小环路。

## 3　二楼为什么正好低一级

两层差 4 米，共 24 级。先排除真实空间不足，梯段、平台、洞口与扶手一起后移 1.92 米。再到 `(11.02, 78.42)` 比较同一几何。78.42 写成单精度约为 78.41999817。地面候选范围放宽 0.000001 米时，漏掉平台，脚底停在 −1.026667 米。只把这一项改为 0.00001 米，脚底恢复到 −0.86 米。两次差值刚好一级。

**迁移方法**　多条路线同时失败时先查第一个共同断点，再查单位、顶点精度、面片接缝和局部容差。不要全局放宽碰撞。[上楼](https://toinhaandrade637-wq.github.io/lihua-world/#stairs)与[从会议室返回](https://toinhaandrade637-wq.github.io/lihua-world/#meetingInside)各走 37.58 米。

## 4　纸板、玻璃与实际使用

| 玩家眼前 | 会议室反打 |
|---|---|
| ![纸板夹具、纸面迷宫、铅笔和胶带](https://raw.githubusercontent.com/toinhaandrade637-wq/lihua-world/81b635c2a1e6f6b398862297dde51706c0be328f/stills/pairPlay.webp) | ![会议桌、滑门和窗外中庭展品](https://raw.githubusercontent.com/toinhaandrade637-wq/lihua-world/81b635c2a1e6f6b398862297dde51706c0be328f/stills/meetingOut.webp) |
| 图纸能落笔，夹具压住纸板，桌下要能容膝 | 窗外能认出展品，出门后也能沿廊走到展台 |

从画出来的墙线和两个红点复查迷宫。16 × 8 网格按行从 0 编号，终点为 126，最短路径 67 步，128 格均可达。这个结果只覆盖图面。换成实体道具时仍需试坐、转身、拿笔和让行。

第四集复检沿用漏水时的机位。查喷流在修复后消失，03 号到抢救台，05、06 号到隔离台，各盆只有一份。任务车左前轮拆下放到地面，备车保留四轮。反向切换也要成立。

## 5　自动测试通过以后还发现了什么

| 记录 | 实际覆盖 |
|---|---|
| [几何审计](evidence/audit.log) | 109 条命名路线、718 次适用阶段检查、222,184 个采样点，0 项标记。童年两场该项各为 0 条 |
| [步行控制器](evidence/walking.log) | 44 行通过记录，含局部行走、乘梯、门、过桥板与相机扫掠 |
| [线路和状态](evidence/route-geometry.log) | 128 座桥墩，每条网格带 1,024 个连续跨度，另测视线、停留、身份与朝向 |
| [场次缓存](evidence/phase-cache.log) | 13 个园区阶段，1,594 个独立批次，90 张基础机位图 |
| [材质通道](evidence/lighting.log) | 纹理通道、局部遮挡和活动部件排除规则 |
| [计算对照](evidence/perf.log) | 每轮 360 次自由机位扫掠，预热后 5 轮耗时中位数从 5,631.25 毫秒到 156.56 毫秒，终点最大偏差 0 米。首轮约 36 倍，[同日复测](evidence/perf-repeat.log)约 23 倍。仅限这项计算 |

**2026-12-31 补测。** 上述 360 次计算对照保留了物件筛选。在[独立斜面样例](../../records/R02-camera-batches.md)中，两组能同时跳过一个影响停点的面。迁移前再加一组完全逐面参照。原场景是否触发该条件未测。

**LH-07 · V77 预览异常，后续版本待核。** 共查 90 张基础图、17 张门态图和 5 张到达图。[七层默认图](https://raw.githubusercontent.com/toinhaandrade637-wq/lihua-world/81b635c2a1e6f6b398862297dde51706c0be328f/stills/hub.webp)与[七层开门图](https://raw.githubusercontent.com/toinhaandrade637-wq/lihua-world/81b635c2a1e6f6b398862297dde51706c0be328f/stills/hub-open.webp)完全相同，画面闭门。选图键能正确切换，仍可能让兼容模式显示错误。此项与真实电梯能否乘坐分别记录。

复测时固定 `#hub`，核对按钮和轿厢，完成“关 → 开 → 关”，进出电梯，换楼层再返回。文件字节不同只能排除完全重复，仍需对比门洞和实机画面。检查脚本会把这组已知异常明确列出。

## 复现

从本经验库根目录运行下列检查。用 V77 源码所在的本地目录作为参数，工具只读取文件。

```sh
python3 tools/kb.py check
python3 tools/verify_lihua.py /path/to/lihua-world
```

在已核对版本的场景工程根目录，可分别运行下列原项目测试。复盘库未内置场景模型和引擎。

```sh
node tests/audit.js
node tests/walking.js
node tests/route-geometry.js
node tests/phase-cache.js
node tests/lighting.js
```

[附加试验](evidence/README.md)记录楼梯控制变量、迷宫求解与计算对照的复现命令。上面五项覆盖指定输入。本轮未重新测量真实设备帧率，也未逐一人工走过所有路径。
