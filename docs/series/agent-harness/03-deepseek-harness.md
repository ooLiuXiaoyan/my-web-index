---
title: 03 · DeepSeek Harness 深度解析
status: 已发布
---

# DeepSeek Harness 深度解析：一切皆插件

<span class="badge badge-done">已发布</span> <span class="badge badge-wip">定期刷新</span>

> 📅 信息截至 2026 年 11 月，基于 DataCamp 技术解析与官方文档整理。GitHub：`deepseek-ai/deepseek-harness`，官网：`deepseek.com/harness`，MIT 协议。

2026 年 8 月 13 日，DeepSeek 随 V4 Pro 模型一同发布了 DeepSeek Harness（命令行 `dsh`）。如果说 DeerFlow 的思路是「给你一台装好系统的电脑」，DeepSeek 的思路是另一个极端：**给你一套乐高——连图纸本身都是积木**。

## 核心哲学：Agent = Model + Harness

DeepSeek 把这个等式写进了产品叙事：模型负责推理与生成，Harness 是让推理作用于真实文件系统、并让任务持续推进的一切。两个推论：

1. **模型中立**：Harness 不绑定 DeepSeek 自家模型，DeepSeek、Anthropic、OpenAI 或任何 OpenAI 兼容端点都能接入——换模型不换工具链
2. **Harness 比想象中重要**：它的 Minimal 模式专门用于模型基准测试，因为**测试分数不仅反映模型权重，也反映测试用的 Harness**——这个认知直接戳破了「跑分 = 模型能力」的朴素理解

战略上，这是一次「祛魅」：OpenAI 和 Anthropic 用深度绑定自家模型的 Harness 巩固应用层优势（向下整合）；DeepSeek 选择开源一个模型中立的运行时标准，试图成为 Agent 基础设施（横向铺开）。

## Cordis：一切皆插件

DSH 构建在 Cordis 元框架之上，设计理念源自北大与 DeepSeek 联合提出的**时空可组合性**范式：

- **空间可组合性**：响应式共效应——组件声明自己的依赖，运行时自动协调依赖变化，动态激活与停用
- **时间可组合性**：可逆效应——加载过程即决定卸载过程，组件卸载后的副作用被自动记录并撤销，保证系统长期运行状态一致

落地形态是「**一切皆插件，无特权核心**」：模型适配器、工具注册表、会话存储、沙箱、UI，**甚至驱动 Agent 的主循环本身**——全部是插件。Cordis 内核只做三件事：加载、卸载、依赖解析。插件之间通过稳定的服务键互相发现（`ctx.tools`、`ctx.llm`、`ctx.sessions`），工具调用 `ctx.llm` 时根本不需要知道背后是哪家模型。

配置是分层的：bundles（插件包）→ profile 的 `cordis.patch` → 用户级 patch → 命令行参数，每一层都可以针对具体插件 ID 覆盖配置或插入新插件。`dump config` 命令能打印出整棵启动树，每一行都可改写。

## 一张图看懂各角色的关系与流程

用户、Agent Loop、LLM 适配器、工具管线、沙箱、事件日志、Cordis 内核…… 它们在一次任务中如何协作，一张图讲清：

<div style="max-width:640px;margin:24px auto;">
<svg viewBox="0 0 630 580" width="100%" role="img" aria-label="DeepSeek Harness 角色关系与流程图" font-family="var(--vp-font-family-base)">
  <defs>
    <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#5F6368"/>
    </marker>
    <marker id="arrD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#80868b"/>
    </marker>
  </defs>

  <!-- 插件层容器 -->
  <rect x="15" y="104" width="600" height="390" rx="12" fill="none" stroke="#9AA0A6" stroke-width="1.2" stroke-dasharray="6 5"/>
  <text x="38" y="128" font-size="13" fill="#5F6368">插件层 · 一切皆插件，无特权核心</text>

  <!-- 主任务流（实线） -->
  <line x1="315" y1="76" x2="315" y2="134" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="315" y1="194" x2="315" y2="234" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="315" y1="294" x2="315" y2="324" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>

  <!-- 能力调用与事件写入（虚线） -->
  <line x1="405" y1="167" x2="431" y2="167" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-start="url(#arrD)" marker-end="url(#arrD)"/>
  <line x1="405" y1="186" x2="495" y2="236" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-start="url(#arrD)" marker-end="url(#arrD)"/>
  <line x1="225" y1="167" x2="94" y2="167" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arrD)"/>
  <line x1="165" y1="267" x2="94" y2="267" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arrD)"/>
  <line x1="225" y1="357" x2="94" y2="357" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arrD)"/>
  <line x1="350" y1="508" x2="350" y2="498" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arrD)"/>

  <!-- 用户 -->
  <rect x="225" y="20" width="180" height="54" rx="10" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.5"/>
  <text x="315" y="43" text-anchor="middle" font-size="16" font-weight="600" fill="#1a1a1a">👤 用户</text>
  <text x="315" y="62" text-anchor="middle" font-size="13" fill="#3c4043">Web UI / 桌面 / Python SDK</text>

  <!-- Agent Loop -->
  <rect x="225" y="140" width="180" height="54" rx="10" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.5"/>
  <text x="315" y="163" text-anchor="middle" font-size="16" font-weight="600" fill="#1a1a1a">🧠 Agent Loop</text>
  <text x="315" y="182" text-anchor="middle" font-size="13" fill="#3c4043">主循环本身也是插件</text>

  <!-- 工具执行管线 -->
  <rect x="165" y="240" width="300" height="54" rx="10" fill="#E6F4EA" stroke="#188038" stroke-width="1.5"/>
  <text x="315" y="263" text-anchor="middle" font-size="16" font-weight="600" fill="#1a1a1a">🛡️ 工具执行管线</text>
  <text x="315" y="282" text-anchor="middle" font-size="13" fill="#3c4043">策略检查 → 执行 → 结果处理</text>

  <!-- 沙箱 -->
  <rect x="225" y="330" width="180" height="54" rx="10" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="315" y="353" text-anchor="middle" font-size="16" font-weight="600" fill="#1a1a1a">🧪 沙箱 / 文件系统</text>
  <text x="315" y="372" text-anchor="middle" font-size="13" fill="#3c4043">在哪执行 · 以什么权限</text>

  <!-- LLM 适配器 -->
  <rect x="435" y="140" width="150" height="54" rx="8" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="510" y="163" text-anchor="middle" font-size="16" font-weight="600" fill="#1a1a1a">🧬 LLM 适配器</text>
  <text x="510" y="182" text-anchor="middle" font-size="13" fill="#3c4043">多家模型 · 可替换</text>

  <!-- Sub-Agent -->
  <rect x="435" y="240" width="150" height="54" rx="8" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="510" y="263" text-anchor="middle" font-size="16" font-weight="600" fill="#1a1a1a">🤖 Sub-Agent</text>
  <text x="510" y="282" text-anchor="middle" font-size="13" fill="#3c4043">并行 · 上下文隔离</text>

  <!-- 会话事件日志 -->
  <rect x="30" y="150" width="60" height="320" rx="10" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="70" y="310" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a" transform="rotate(-90 70 310)">📜 会话事件日志 · append-only</text>
  <text x="46" y="310" text-anchor="middle" font-size="12" fill="#3c4043" transform="rotate(-90 46 310)">Resume · Fork · Replay</text>

  <!-- Cordis 内核 -->
  <rect x="115" y="514" width="470" height="44" rx="10" fill="#3C4043"/>
  <text x="350" y="541" text-anchor="middle" font-size="15" font-weight="600" fill="#ffffff">🧩 Cordis 内核：加载 · 卸载 · 依赖解析</text>

  <!-- 流程标号 -->
  <g font-size="13.5" fill="#3c4043" style="paint-order:stroke;stroke:var(--vp-c-bg,#fff);stroke-width:4px;stroke-linejoin:round;">
    <text x="327" y="112">① 下达任务</text>
    <text x="327" y="227">② 请求工具</text>
    <text x="327" y="317">③ 受控执行</text>
    <text x="155" y="159" text-anchor="middle">④ 全量事件写入</text>
  </g>
</svg>
</div>

**读图要点**：中间一条竖线是任务的生命周期（用户 → Agent Loop → 工具管线 → 沙箱）；右侧是模型与子代理，左侧橙色竖条是事件日志，底部深色条是 Cordis 内核。实线是任务流，虚线是能力调用与事件写入。四个最容易忽略的事实：**①** 驱动 Agent 的主循环本身也是插件，可以被替换成别的实现；**②** 模型只能「按名字请求」工具，必须经过策略检查才能执行——安全约束在执行层，不在提示词层；**③** 一切皆事件——任何发给模型的内容都能从事件日志重建，Resume / Fork / Replay 全靠它；**④** Cordis 内核只做加载、卸载、依赖解析三件事，没有任何特权逻辑。

## 四种运行模式

模式 = 不同的插件包组合，回答「这次会话该暴露多少运行时能力」：

| 模式 | 暴露能力 | 用途 |
| --- | --- | --- |
| **Standard** | 文件编辑、Shell、文件/网页搜索、技能、规划、目标、子代理、工作流 | 通用主力，日常仓库工作从这里开始 |
| **PTC**（原 Code 模式） | 工具集与 Standard 几乎相同，但模型改为**编写程序**通过 `run_code` 批量调用工具 | 把多步工具调用压缩成一段程序，权限检查不变 |
| **Minimal** | 只剩持久 Shell + 字符串替换文件编辑器 | 模型基准测试——剥离 Harness 影响，逼近模型裸能力 |
| **Creator** | 可检视运行时、在内存中测试插件 | 开发 preset；甚至可以**在对话中让 Agent 自己写插件、安装并验证** |

注意区分两层概念：**运行时 profile**（web / headless / sdk / sdk-minimal / acp）决定程序如何启动、启动时堆叠哪些插件包；**Agent preset**（上述四种模式）决定会话内能用什么。普通用户跑 `dsh web` 只会碰到后者。

## 会话即事件日志

这是 DSH 最值得借鉴的设计：**会话不是消息数组，而是一条仅追加（append-only）的类型化事件日志**。系统提示、思维链、工具调用、子代理调度、上下文注入，全部序列化为不可变事件。官方文档要求：任何发送给模型的内容，都必须能从这个日志重建。

一份事件流同时支撑了：

- **恢复**（Resume）：中断后接着跑
- **分叉**（Fork）：从任意历史点开一条新支线
- **回放**（Replay）与 **Trajectory 视图**：可视化审计 Agent 的每一步

需要说明：从历史重建上下文 ≠ 确定性重放——模型输出和外部状态可能已经变化，但日志提供了可审计的完整记录。

## 工具执行管线：模型请求 ≠ 直接执行

模型可以按名字请求工具，但无权直接运行。每次调用经过：**策略检查 → 执行 → 结果处理**。模型选择工具，运行时决定是否以及如何执行。

DSH 刻意把两件事分开：**审批**（该不该让用户确认）和**沙箱**（在哪、以什么权限执行）。权限 preset 会把两者打包，但概念上它们正交。

> ⚠️ 一个重要的清醒剂：在系统提示词里写「只许读文件」只是**模型可以遵守的建议**，不是 OS 级沙箱那样的强制边界。安全约束必须落在执行层，不能落在提示词层。（联动 [桌面助手系列第 07 篇](../desktop-ai/07-security-privacy)）

## 安装上手

```bash
# 前置：Node.js（建议 nvm + pnpm）、Git、DeepSeek API Key
git clone https://github.com/deepseek-ai/deepseek-harness.git
cd deepseek-harness

export DEEPSEEK_API_KEY=sk-your-key-here   # 或之后在 UI 里配置

pnpm install
pnpm run build
pnpm dsh web   # 启动 Web UI；也可作为桌面应用运行
```

进阶：官方提供 Python SDK，可以用脚本驱动和编排 Agent，适合自动化流水线与既有工作流集成。省钱提示：DeepSeek API 采用峰谷定价，长时任务挑空闲时段跑；配合低价缓存机制，单次任务成本可以压得很低。

## 局限与忠告

- **「一切皆可换」不等于「换起来免费」**：替换模型适配器或 Agent Loop 仍需遵循服务契约写插件，工程投入是真实的
- **插件供应链风险**：加载第三方插件前务必审查——它运行在你的环境里
- **爱惜的仓库请上副本**：在副本或分支上工作，生产凭据不要放进环境

## 小结

DSH 的答案是：**Harness 不该有黑箱**。把运行时拆到「连 Loop 都是插件」的极致，换来的是彻底的可定制与可审计。代价也明显：自由越大，需要的工程能力越强。

两条路线都看完了，下一篇正面碰撞：**《两条路线之争：编排优先 vs 插件优先》**。
