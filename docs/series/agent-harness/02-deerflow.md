---
title: 02 · DeerFlow 2.0 深度解析
status: 已发布
---

# DeerFlow 2.0 深度解析：字节的长程 SuperAgent

<span class="badge badge-done">已发布</span> <span class="badge badge-wip">定期刷新</span>

> 📅 信息截至 2026 年 11 月，基于公开资料整理，实操以官方仓库为准。GitHub：`bytedance/deer-flow`，官网：`deerflow.tech`，MIT 协议，Stars 59k+。

DeerFlow（Deep Exploration and Efficient Research Flow）是字节跳动开源的智能体框架。它 2025 年 5 月以「开源版 Deep Research」走红，2026 年 2 月 28 日发布的 2.0 版**彻底重写、与 1.x 零共享代码**，登顶 GitHub Trending，定位也从研究工具升级为「Super Agent Harness」。

## 为什么重写：被社区「用歪了」的工具

DeerFlow 1.x 是专注深度研究的框架：协调器管理流程、规划器拆任务、研究团队执行检索、报告生成器整合结果，还能把报告变成双人播客（火山引擎 TTS）和 PPT。

但社区很快拿它干起了别的事：搭数据管道、自动生成演示文稿、构建数据仪表盘、跑内容工作流……团队意识到它的价值远不止研究——**用户要的不是「查资料的工具」，而是「能执行完整任务的底座」**。于是 2.0 从零重写，官方自述：「不再是需要自行组装的框架，而是开箱即用的超级 Agent 基础设施——电池已包含，完全可扩展。」

| 对比项 | 1.x | 2.0 |
| --- | --- | --- |
| 定位 | 深度研究助手 | Super Agent Harness |
| 架构 | 单体 | LangGraph 1.0 全栈微服务 |
| 代码执行 | 无 | Docker/K8s/本地沙箱 |
| 任务时长 | 分钟级 | 分钟到小时级长程任务 |
| 扩展性 | 有限 | Markdown 技能系统 + MCP |
| 状态 | 独立分支维护中 | 主开发分支 |

## 整体架构：四层微服务

```mermaid
flowchart TB
    N[Nginx 统一入口<br/>Port 2026]
    N --> F[Frontend<br/>Next.js · Port 3000]
    N --> G[Gateway API<br/>Port 8001<br/>Models / MCP / Skills / Memory / Uploads]
    N --> L[LangGraph Server<br/>Port 2024<br/>Lead Agent 中间件链]
    L --> S[沙箱系统<br/>Docker / K8s / 本地]
    L --> M[记忆系统<br/>长期记忆 + 上下文压缩]
```

两种运行模式：

| 模式 | 进程数 | 特点 | 适用 |
| --- | --- | --- | --- |
| Standard | 4 | Gateway 与 LangGraph 分离 | 生产环境、需要 LangGraph Platform |
| Gateway | 3 | Gateway 内嵌 Agent 运行时 | 资源敏感、启动更快 |

## 一张图看懂各角色的关系与流程

用户、Lead Agent、子代理、技能、MCP、LLM…… 它们在一次任务中如何协作，一张图讲清（除你列举的角色外，补上了架构中同样关键的**记忆系统**、**沙箱**和**交付物**）：

<div style="max-width:640px;margin:24px auto;">
<svg viewBox="0 0 630 500" width="100%" role="img" aria-label="DeerFlow 角色关系与流程图" font-family="var(--vp-font-family-base)">
  <defs>
    <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#5F6368"/>
    </marker>
    <marker id="arrD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#80868b"/>
    </marker>
  </defs>

  <!-- 主任务流（实线） -->
  <line x1="300" y1="76" x2="300" y2="114" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="300" y1="176" x2="300" y2="214" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="285" y1="276" x2="285" y2="314" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="315" y1="314" x2="315" y2="276" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="300" y1="376" x2="300" y2="414" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <path d="M392,447 H600 Q616,447 616,431 V65 Q616,49 600,49 H396" fill="none" stroke="#80868b" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#arrD)"/>

  <!-- 能力调用（虚线）：技能 / MCP 对 Lead Agent 与 Sub-Agent 双向可用 -->
  <line x1="147" y1="244" x2="204" y2="244" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arrD)"/>
  <line x1="396" y1="244" x2="449" y2="244" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-start="url(#arrD)" marker-end="url(#arrD)"/>
  <line x1="147" y1="302" x2="206" y2="264" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arrD)"/>
  <line x1="147" y1="322" x2="206" y2="344" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arrD)"/>
  <line x1="453" y1="302" x2="394" y2="264" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arrD)"/>
  <line x1="453" y1="322" x2="394" y2="344" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arrD)"/>
  <line x1="147" y1="382" x2="206" y2="361" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arrD)"/>

  <!-- 主脊梁节点 -->
  <rect x="210" y="22" width="180" height="54" rx="10" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.5"/>
  <text x="300" y="45" text-anchor="middle" font-size="16" font-weight="600" fill="#1a1a1a">👤 用户</text>
  <text x="300" y="64" text-anchor="middle" font-size="13" fill="#3c4043">Web 前端 / IM 渠道</text>

  <rect x="210" y="122" width="180" height="54" rx="10" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.5"/>
  <text x="300" y="145" text-anchor="middle" font-size="16" font-weight="600" fill="#1a1a1a">🚪 Gateway</text>
  <text x="300" y="164" text-anchor="middle" font-size="13" fill="#3c4043">统一入口 · 能力管理</text>

  <rect x="210" y="222" width="180" height="54" rx="10" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.5"/>
  <text x="300" y="245" text-anchor="middle" font-size="16" font-weight="600" fill="#1a1a1a">🧠 Lead Agent</text>
  <text x="300" y="264" text-anchor="middle" font-size="13" fill="#3c4043">理解 · 拆解 · 汇总</text>

  <rect x="210" y="322" width="180" height="54" rx="10" fill="#E6F4EA" stroke="#188038" stroke-width="1.5"/>
  <text x="300" y="345" text-anchor="middle" font-size="16" font-weight="600" fill="#1a1a1a">🤖 Sub-Agent × N</text>
  <text x="300" y="364" text-anchor="middle" font-size="13" fill="#3c4043">并行执行 · 上下文隔离</text>

  <rect x="210" y="422" width="180" height="54" rx="10" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="300" y="445" text-anchor="middle" font-size="16" font-weight="600" fill="#1a1a1a">📄 交付物</text>
  <text x="300" y="464" text-anchor="middle" font-size="13" fill="#3c4043">报告 / PPT / 播客 / 看板</text>

  <!-- 支撑能力节点 -->
  <rect x="15" y="224" width="130" height="40" rx="8" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="80" y="249" text-anchor="middle" font-size="13.5" fill="#1a1a1a">🧬 LLM 多模型</text>

  <rect x="455" y="224" width="130" height="40" rx="8" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="520" y="249" text-anchor="middle" font-size="13.5" fill="#1a1a1a">🧷 记忆系统</text>

  <rect x="15" y="292" width="130" height="40" rx="8" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="80" y="317" text-anchor="middle" font-size="13.5" fill="#1a1a1a">📦 Skills 技能包</text>

  <rect x="455" y="292" width="130" height="40" rx="8" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="520" y="317" text-anchor="middle" font-size="13.5" fill="#1a1a1a">🔌 MCP 服务器</text>

  <rect x="15" y="368" width="130" height="40" rx="8" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="80" y="393" text-anchor="middle" font-size="13.5" fill="#1a1a1a">🧪 沙箱 Sandbox</text>

  <!-- 流程标号与连线标签 -->
  <g font-size="13.5" fill="#3c4043" style="paint-order:stroke;stroke:var(--vp-c-bg,#fff);stroke-width:4px;stroke-linejoin:round;">
    <text x="312" y="101">① 下达任务</text>
    <text x="277" y="301" text-anchor="end">② 并行派发</text>
    <text x="323" y="301">③ 结果回传</text>
    <text x="312" y="401">④ 产出交付</text>
    <text x="508" y="38" text-anchor="middle">⑤ 送达用户</text>
    <text x="175" y="236" text-anchor="middle">推理</text>
    <text x="423" y="236" text-anchor="middle">读写</text>
  </g>
</svg>
</div>

**读图要点**：中间一条竖线是任务的生命周期（用户 → Gateway → Lead Agent ⇄ Sub-Agent → 交付物 → 回到用户）；两侧灰色的支撑能力贯穿全程，实线箭头是任务流，虚线是能力调用。注意三个容易画错的事实：**①** 交付物由 Lead Agent 再做一轮 LLM 推理汇总产出，子代理不直接交付；**②** MCP 工具直接被 Agent 调用，不需要经过 Skills——Skills 只是渐进加载的「方法论说明书」；**③** Skills 和 MCP 对 Lead Agent 同样可用（它构建时就挂了全量工具集）——简单任务 Lead Agent 自己就干了，只有可并行的重活才派出 Sub-Agent。每个 Sub-Agent 也有独立的 LLM 推理与隔离上下文，但不读写长期记忆。

**流程走一遍**（对应图中 ①—⑤）：

1. **① 下达任务**：用户从 **Web 前端或 IM 渠道** 提交需求，经 **Gateway** 统一入口进入系统
2. **② 并行派发**：**Lead Agent** 借助 **LLM** 推理与**记忆系统**中的长期上下文理解需求，把任务拆解后并行派给多个 **Sub-Agent**（彼此上下文隔离）
3. **③ 结果回传**：每个 Sub-Agent 按需加载 **Skills**、通过 **MCP** 调外部工具、在**沙箱**里安全执行生成的代码，完成后把结果回传 Lead Agent 汇总校验
4. **④ 产出交付**：Lead Agent 汇总各子代理结果，**再做一轮 LLM 推理**（写作、排版、校验）后产出**交付物**（报告 / PPT / 播客 / 看板）——子代理不直接交付
5. **⑤ 送达用户**：交付物经 Gateway 送回用户；过程中的新经验同时写入记忆系统，供下次任务使用

**设计精髓在三个隔离**：子代理之间**上下文隔离**（互不干扰、可并行）、代码在**沙箱隔离**（执行不危及宿主）、技能**渐进加载**（不一次性撑爆上下文）。

## 核心机制拆解

### 子代理编排

长程任务的标准流程：主 Agent 分析需求 → 拆解任务 → **派出多个子代理并行执行** → 汇总交付。这是 DeerFlow 能扛「小时级任务」的关键——长任务被拆成可并行、可校验的子任务，而不是让一个 Agent 一条链路跑到黑。

### 沙箱执行

Agent 生成的代码在隔离沙箱里跑：支持 Docker、Kubernetes、本地三种模式。Docker 是默认推荐——既能执行任意代码，又把风险关在容器里。

### 长期记忆与上下文压缩

跨会话的记忆持久化，让 Agent 「越用越懂你」；上下文压缩机制则解决长程任务中上下文窗口被撑爆的问题。

### 技能系统（Markdown Skills）

技能用 Markdown 文件定义，**渐进加载**——Agent 只在需要时读入对应技能的完整说明，避免一次性把所有技能塞进上下文。这个设计与 Claude 的 Skills、OpenClaw 的技能包思路一致（联动 [OpenClaw 实战](../openclaw/)）。

### MCP 与生态

DeerFlow 是 MCP Host，可通过 MCP 接入私域搜索、知识库、Browser Use 等能力（联动 [MCP 详解](../mcp/01-mcp-detail)）。同时提供 `DeerFlowClient`，可以作为 Python 库嵌入你自己的系统。

## 部署上手

```bash
# 推荐：Docker 一键部署
git clone https://github.com/bytedance/deer-flow.git
cd deer-flow
make docker-start
# 访问 http://localhost:2026

# 本地开发模式
make dev
```

模型配置在 `config.yaml`：支持 OpenAI、OpenRouter、Codex CLI、Claude Code 等多种提供方，API Key 建议通过环境变量注入，不要硬编码进配置文件。

IM 渠道集成是它的一个亮点：**Telegram（轮询）、Slack（Socket Mode）、飞书（WebSocket）都不需要公网 IP**，在 `config.yaml` 里启用并配置令牌即可——在企业内网里部署一个「专属研究员 Agent」成本很低。

> ⚠️ **安全提示**：DeerFlow 具备代码执行与文件操作能力，官方明确建议仅在受信任的本地/内网环境部署，不要直接暴露到公网。

## 适用场景与局限

**擅长**：深度研究报告、数据管道、内容工作流、长程多步骤任务、企业内私有部署（数据主权 + 零授权成本）。

**局限**：微服务架构带来部署复杂度（对比单进程的 Harness 类工具）；编排逻辑基于 LangGraph，深度定制需要理解其图编程模型；作为「编排优先」路线的代表，它的运行时核心是不可替换的——这正是下一篇 DeepSeek Harness 要挑战的点。

## 小结

DeerFlow 2.0 的答案是：**把长程任务需要的所有基础设施（编排、沙箱、记忆、技能）全部内置，让你开箱即用**。如果你的目标是「尽快让 Agent 稳定干活」，它是 2026 年开源方案里的第一梯队。

**下一篇：《DeepSeek Harness 深度解析：一切皆插件》**——看另一条完全相反的路线。
