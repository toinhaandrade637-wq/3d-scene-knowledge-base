# V77 实验如何复现

[案例与结论](../README.md) · [文件清单](checksums.json) · [工程版本](https://github.com/toinhaandrade637-wq/lihua-world/tree/81b635c2a1e6f6b398862297dde51706c0be328f)

复测环境为 Node.js 24.24.0。工具针对本版本的函数名、单位和场次。仅使用本地已核对的工程，工具不下载任何素材，也不写入原工程。若源码或数据变更，请建立新版本的对照。

在经验库根目录将 `SCENE` 设为本地 V77 工程路径，用下列命令运行。最后三项会加载该版本的场景代码，内存中的替代函数仅用于对照。

```sh
KB="$PWD"
SCENE=/path/to/lihua-world
python3 tools/verify_lihua.py "$SCENE"
cd "$SCENE" || exit 1
node --permission --allow-fs-read="$KB" --allow-fs-read="$PWD" "$KB/tools/lihua/maze.cjs"
node --permission --allow-fs-read="$KB" --allow-fs-read="$PWD" "$KB/tools/lihua/inspect.cjs"
node --permission --allow-fs-read="$KB" --allow-fs-read="$PWD" "$KB/tools/lihua/bench.cjs"
```

| 工具 | 比较什么 | 读数 |
|---|---|---|
| [文件比对](../../../tools/verify_lihua.py) | 166 项输入和对应 SHA-256。检查同一门的默认图与状态图是否完全相同 | 原始 V77 会报告七层重复。加 `--strict` 时重复返回 2，文件缺失或偏离基线返回 1 |
| [图面求解](../../../tools/lihua/maze.cjs) | 从笔画截获画出的墙线和两枚红点，按 16 × 8 格重建连通图 | 从 0 到 126，最短 67 步，128 格可达。未测印刷后的可读性 |
| [空间探针](../../../tools/lihua/inspect.cjs) | 在模拟界面中读取七层选图键。比较接待桌、楼梯候选范围、舱门临界与六条路线 | [原始输出](probes.log)。末六行依次是路线 ID、长度（米）、相邻采样最大视向变化（度） |
| [相机求交](../../../tools/lihua/bench.cjs) | 只关闭三角形分组筛选。对同一组位置和输入顺序交替跑对照与 V77 | [原始输出](perf.log)。−1 为预热，其余五轮按对照组、分块组的顺序列毫秒数，末项为最大位移差 |

耗时只与当次环境可比。重新运行优先看结果一致性、样本数量和重复测量的分布。浏览器真实帧时间、冷启动、显存、总制作耗时均需另测。

### 同日再跑一次

[第二轮原始输出](perf-repeat.log)在相同版本和输入下得到 4,344.33 与 191.80 毫秒，中位数之比约 22.65，最大位移差仍为 0 米。第一轮约 35.97。两次的具体计时有波动，未记录所有主机负载条件，不能归因到某一项硬件变化。可以保留的结论是这些输入上结果一致且分块有收益。
