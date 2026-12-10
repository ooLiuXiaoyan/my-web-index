---
title: 04 · 两条路线之争
status: 已发布
---

# 两条路线之争：编排优先 vs 插件优先

<span class="badge badge-done">已发布</span>

前两篇分别拆解了 DeerFlow 2.0 和 DeepSeek Harness。这篇把它们放到同一张桌子上正面对比，再把视野拉宽——按完整度分三个梯队，把 OpenClaw、Hermes、Claude Code、Codex、Kimi Work、WorkBuddy、LangGraph、CrewAI、Dify 等主流选手全部画进一张 2026 Harness 全景地图。

## 正面对比：DeerFlow × DeepSeek Harness

| 维度 | DeerFlow 2.0 | DeepSeek Harness |
| --- | --- | --- |
| 一句话哲学 | 给你一台装好系统的电脑 | 给你一套乐高，图纸也是积木 |
| 架构基座 | LangGraph 显式编排 | Cordis 无特权核心 |
| 核心可替换性 | 运行时核心固定 | 连 Agent Loop 都是插件 |
| 扩展方式 | Markdown 技能包 + MCP | 全栈插件（模型/工具/会话/UI 皆可换） |
| 状态管理 | LangGraph state + 长期记忆 | 仅追加事件日志，天然支持恢复/分叉/回放 |
| 部署形态 | 微服务（3-4 进程），Docker 优先 | 单命令 `dsh web`，桌面/Web/CLI/SDK |
| 目标人群 | 要快速搭建生产级 Agent 的团队 | 要彻底掌控运行时的开发者/研究者 |
| 模型策略 | 多模型配置（config.yaml） | 模型中立，官方叙事刻意去绑定 |

一句话总结分歧：**DeerFlow 赌「大多数人要的是开箱即用」，DSH 赌「总有一群人要拆开发动机」**。两个赌注都成立——它们服务的是同一枚硬币的两面。

## 拉通坐标系：2026 Harness 全景地图

先按「完整度」分梯队——完整度指第 01 篇的五大组成件（模型适配 / 工具技能 / 会话状态 / 沙箱权限 / 编排循环）自带几层。梯队之间没有高下，只有「开箱即用」与「自由组装」的取向差异：

**第一梯队 · 完整产品级 Harness**（五层基本全包，开箱即用）

| Harness | 核心架构 | 模型开放性 | 擅长方向 | 生态策略 | 本站覆盖 |
| --- | --- | --- | --- | --- | --- |
| **DeerFlow** | LangGraph 固定核心 | 多模型 | 长程任务编排、子代理并行 | 开源社区（MIT） | [第 02 篇](./02-deerflow)深拆 |
| **DSH** | 无特权核心 | 模型中立 | 极致可定制、可审计 | 开源 + 征集插件生态（MIT） | [第 03 篇](./03-deepseek-harness)深拆 |
| **OpenClaw** | Gateway 中枢 | 多模型 | IM 渠道接入 + 技能包生态 | 开源，技能包生态 | [工具实战](../tools/)3 篇 |
| **Claude Code** | 固定内置 Loop | 仅 Claude | 编程 Agent 体验天花板 | 闭源核心，体验绑定模型 | — |
| **Codex / Codex Harness** | 固定核心（CLI 开源） | 仅 OpenAI | 沙箱化编程任务 | 云端 + 终端，绑定模型 | — |
| **Kimi Work** | 本地优先 Agent 运行时 | 绑 Kimi 模型 | 桌面办公：持久 Agent、定时任务、技能 + 插件 | 闭源商业，技能/插件生态 | 本站即运行于其上 |
| **WorkBuddy** | 桌面 Agent 运行时 | 多模型 | 桌面办公，兼容 OpenClaw 技能包 | 商业产品，兼容开源生态 | — |

商业 Harness 在这一梯队内部又分两条路线：**编程垂类**（Claude Code / Codex，体验绑死模型）与**桌面办公**（Kimi Work / WorkBuddy，把 Harness 从「代码助手的外壳」泛化成「桌面员工的身体」）。

### 桌面办公三家细拆：闭环、生态锁定与框架化开放

把 Kimi Work、WorkBuddy、DSH 单独拉到一张小桌上——它们都是「你用自然语言下目标，它在你电脑上拆解、执行、交付」的执行型工作台，但开放哲学截然不同：

| 维度 | Kimi Work | WorkBuddy | DeepSeek Harness |
| --- | --- | --- | --- |
| 厂商 / 性质 | 月之暗面 · 闭源商业 | 腾讯 · 闭源商业（有企业版/私有化） | DeepSeek · 开源（MIT） |
| 核心用户 | 知识工作者（非开发者） | 职场办公人群 / 企业 | 开发者、技术型用户 |
| 上手门槛 | 低，自然语言即用 | 低，一句话下达任务 | 中高，需自配 API Key、理解插件体系 |
| 架构特色 | Kimi Code 内核，官方口径支持数百个子 Agent 并行集群 | 多 Agent 并行，兼容 OpenClaw 技能包，深度打通腾讯文档 / 会议 / 企微 | Cordis 无特权核心，连 Agent Loop 都是插件 |
| 生态形态 | 插件 + 技能 + MCP | 官方口径数千技能 + 开放平台，MCP 标配 | GitHub 社区插件，公开调研称约六成用户在使用第三方插件 |
| 定价模式 | 订阅制 | 订阅制 + 企业版（VPC / 私有化） | 软件免费，模型自备按量付费 |
| 企业级能力 | 偏个人 / 知识工作者 | 企业版提供安全、可观测、私有化 | 需自行搭建 |

三家的本质分野不在功能列表，而在**开放哲学**：Kimi Work / WorkBuddy 走「产品化闭环」——开箱即用，但你被绑定在它的模型、它的插件市场和它的生态里（WorkBuddy 更进一步，绑定的是整个腾讯办公套件）；DSH 走「框架化开放」——选择权和组装成本一起交给用户，它的「强大」以「你得会驾驭」为前提。

三句话选型：不想碰命令行的知识工作者选 Kimi Work；组织长在腾讯生态上、要企业级管控选 WorkBuddy；要完全可控可改造、愿意用配置换自由选 DSH。

> 📅 表中数字为 2026 年下半年公开资料口径（官方宣传与第三方调研），产品迭代快，以各官网最新说明为准。

**第二梯队 · 构造器与编排 SDK**（给零件或发动机，整车自己装）

| 框架 | 定位 | 与第一梯队的差距 | 本站覆盖 |
| --- | --- | --- | --- |
| **Hermes** | 跨平台 Harness 构造器 | 组件齐全，但要自己装配成运行时；沙箱与渠道需自建 | [工具实战](../tools/)2 篇 |
| **LangGraph** | 图式编排 SDK | 只有「发动机」：无沙箱 / UI / 记忆成品——DeerFlow 的底座就是它 | — |
| **CrewAI / AutoGen** | 多智能体协作框架 | 角色化编排开箱即用，状态持久化 / 沙箱 / 记忆薄弱 | — |
| **OpenHands / Aider / Cline** | 编程垂类 Harness | 编程场景内完整，通用任务能力弱 | — |

**第三梯队 · 平台类**（Harness 能力埋在低代码平台里）

Dify、Coze、openJiuwen——运行时、工具、状态管理都在，但你面对的不是 Harness 本身，而是「应用编排界面」。Dify 已单设[番外篇「平台类 Harness 的五层透视」](./05b-dify-platform-harness)，另见[知识库系列第 04 篇](../knowledge-base/04-dify)与[本系列第 08 篇](./08-openjiuwen-agentos)。

这里值得插一句**容易混淆的边界**：Dify / Coze 这类构建平台与 Kimi Work / WorkBuddy / DSH 这类执行型工作台**不是替代关系，而是两个层级**——前者的核心动作是「搭建一个 AI 应用并部署给别人用」，后者的核心动作是「让 AI 在我的电脑上替我干活」。两者可以并存：完全可以用 Dify 搭一个内部知识库 API，同时用 Kimi Work 或 WorkBuddy 在桌面上消费它。选型时先问自己属于哪一层，再进对应的表。

回到「核心是否可替换」和「模型开放性」两根轴，可以看到清晰的阵营划分：

- **开放派**（DeerFlow / DSH / OpenClaw / Hermes）：模型可换、核心可动、生态共建
- **绑定派**（Claude Code / Codex）：模型即产品，Harness 是模型的延伸——体验极致，但你在哪个 Harness 里就用谁家的模型

有意思的是 WorkBuddy 式的「兼容打法」：直接兼容 OpenClaw 技能包（见 [WorkBuddy 深度体验](../desktop-ai/05-workbuddy)）——商业产品开始承认开源 Harness 生态的资产价值，和当年 Cursor 兼容 VS Code 插件是同一个剧本。

## 两套分类如何拼合：横向分档 × 纵向分层

读到这里常有一个疑问：本篇说 Dify 是「平台类」，[第 06 篇](./06-gov-one-map-portal) 又说它在「底座层」——矛盾吗？不矛盾，这是两个正交的维度：**梯队是按产品形态横向分档**（Harness 五层自带几层），**三层模型是按职责栈纵向分层**（一个平台从下到上的分工）。拼合起来，每个选手的位置是唯一的：

<div style="max-width:720px;margin:24px auto;">
<svg viewBox="0 0 960 626" width="100%" role="img" aria-label="三梯队与三层模型的拼合矩阵" font-family="var(--vp-font-family-base)">
  <!-- 轴标注 -->
  <text x="158" y="16" font-size="12" style="fill:var(--vp-c-text-2,#5F6368);">横向：产品形态分档 →</text>
  <text x="14" y="319" font-size="12" style="fill:var(--vp-c-text-2,#5F6368);" transform="rotate(-90 14 319)" text-anchor="middle">纵向：职责栈分层（第 06 篇）</text>

  <!-- 列头 -->
  <rect x="158" y="28" width="250" height="38" rx="10" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.3"/>
  <text x="283" y="52" text-anchor="middle" font-size="13.5" font-weight="600" fill="#1a1a1a">① 完整产品级 Harness</text>
  <rect x="420" y="28" width="240" height="38" rx="10" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.3"/>
  <text x="540" y="52" text-anchor="middle" font-size="13.5" font-weight="600" fill="#1a1a1a">② 构造器 / 编排 SDK</text>
  <rect x="672" y="28" width="264" height="38" rx="10" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.3"/>
  <text x="804" y="52" text-anchor="middle" font-size="13.5" font-weight="600" fill="#1a1a1a">③ 平台类</text>

  <!-- 市场层 -->
  <rect x="158" y="76" width="778" height="110" rx="12" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.2"/>
  <rect x="24" y="76" width="120" height="110" rx="12" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="84" y="124" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🏪 市场层</text>
  <text x="84" y="146" text-anchor="middle" font-size="11.5" fill="#3c4043">流通 · 计量</text>
  <text x="409" y="136" text-anchor="middle" font-size="13.5" font-weight="600" fill="#8a4b00">可私有化世界 · 基本空缺 → 注定自研</text>
  <rect x="690" y="88" width="228" height="30" rx="8" fill="#ffffff" stroke="#E8710A" stroke-width="1.3"/>
  <text x="804" y="107" text-anchor="middle" font-size="12.5" fill="#1a1a1a">扣子商店</text>
  <rect x="690" y="126" width="228" height="30" rx="8" fill="#ffffff" stroke="#E8710A" stroke-width="1.3"/>
  <text x="804" y="145" text-anchor="middle" font-size="12.5" fill="#1a1a1a">AgentExchange</text>
  <text x="804" y="174" text-anchor="middle" font-size="11.5" fill="#5F6368">仅公有云 SaaS 参照系</text>

  <!-- 底座层 -->
  <rect x="158" y="196" width="778" height="110" rx="12" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.2"/>
  <rect x="24" y="196" width="120" height="110" rx="12" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.5"/>
  <text x="84" y="244" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🏗️ 底座层</text>
  <text x="84" y="266" text-anchor="middle" font-size="11.5" fill="#3c4043">多租户 · 权限</text>
  <text x="283" y="258" text-anchor="middle" font-size="16" fill="#9AA0A6">—</text>
  <text x="540" y="258" text-anchor="middle" font-size="16" fill="#9AA0A6">—</text>
  <rect x="690" y="202" width="228" height="26" rx="7" fill="#ffffff" stroke="#1A73E8" stroke-width="1.3"/>
  <text x="804" y="219" text-anchor="middle" font-size="12" fill="#1a1a1a">Dify</text>
  <rect x="690" y="232" width="228" height="26" rx="7" fill="#ffffff" stroke="#1A73E8" stroke-width="1.3"/>
  <text x="804" y="249" text-anchor="middle" font-size="12" fill="#1a1a1a">openJiuwen</text>
  <rect x="690" y="262" width="228" height="26" rx="7" fill="#ffffff" stroke="#1A73E8" stroke-width="1.3"/>
  <text x="804" y="279" text-anchor="middle" font-size="12" fill="#1a1a1a">ClawPro</text>
  <text x="804" y="300" text-anchor="middle" font-size="11.5" fill="#5F6368">多租户 · 权限 · 资产库</text>

  <!-- 引擎层 -->
  <rect x="158" y="316" width="778" height="246" rx="12" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.2"/>
  <rect x="24" y="316" width="120" height="246" rx="12" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.5"/>
  <text x="84" y="431" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">⚙️ 引擎层</text>
  <text x="84" y="453" text-anchor="middle" font-size="11.5" fill="#3c4043">任务执行</text>
  <rect x="172" y="330" width="222" height="30" rx="8" fill="#ffffff" stroke="#9333EA" stroke-width="1.3"/>
  <text x="283" y="349" text-anchor="middle" font-size="12.5" fill="#1a1a1a">DeerFlow</text>
  <rect x="172" y="366" width="222" height="30" rx="8" fill="#ffffff" stroke="#9333EA" stroke-width="1.3"/>
  <text x="283" y="385" text-anchor="middle" font-size="12.5" fill="#1a1a1a">DeepSeek Harness</text>
  <rect x="172" y="402" width="222" height="30" rx="8" fill="#ffffff" stroke="#9333EA" stroke-width="1.3"/>
  <text x="283" y="421" text-anchor="middle" font-size="12.5" fill="#1a1a1a">Claude Code</text>
  <rect x="172" y="438" width="222" height="30" rx="8" fill="#ffffff" stroke="#9333EA" stroke-width="1.3"/>
  <text x="283" y="457" text-anchor="middle" font-size="12.5" fill="#1a1a1a">Codex</text>
  <rect x="172" y="474" width="222" height="30" rx="8" fill="#ffffff" stroke="#9333EA" stroke-width="1.3"/>
  <text x="283" y="493" text-anchor="middle" font-size="12.5" fill="#1a1a1a">Kimi Work</text>
  <rect x="172" y="510" width="222" height="30" rx="8" fill="#ffffff" stroke="#9333EA" stroke-width="1.3"/>
  <text x="283" y="529" text-anchor="middle" font-size="12.5" fill="#1a1a1a">WorkBuddy</text>
  <rect x="434" y="330" width="212" height="30" rx="8" fill="#ffffff" stroke="#9333EA" stroke-width="1.3"/>
  <text x="540" y="349" text-anchor="middle" font-size="12.5" fill="#1a1a1a">LangGraph</text>
  <rect x="434" y="366" width="212" height="30" rx="8" fill="#ffffff" stroke="#9333EA" stroke-width="1.3"/>
  <text x="540" y="385" text-anchor="middle" font-size="12.5" fill="#1a1a1a">CrewAI</text>
  <rect x="434" y="402" width="212" height="30" rx="8" fill="#ffffff" stroke="#9333EA" stroke-width="1.3"/>
  <text x="540" y="421" text-anchor="middle" font-size="12.5" fill="#1a1a1a">Hermes</text>
  <rect x="434" y="438" width="212" height="30" rx="8" fill="#ffffff" stroke="#9333EA" stroke-width="1.3"/>
  <text x="540" y="457" text-anchor="middle" font-size="12.5" fill="#1a1a1a">AutoGen</text>
  <text x="540" y="496" text-anchor="middle" font-size="11.5" fill="#5F6368">引擎的零件供应商</text>
  <text x="804" y="445" text-anchor="middle" font-size="16" fill="#9AA0A6">—</text>

  <!-- 底部结论 -->
  <text x="480" y="594" text-anchor="middle" font-size="13.5" font-weight="600" style="fill:var(--vp-c-text-1,#1a1a1a);">横向分档 × 纵向分层，拼起来才看得见：市场层空缺 →「注定自研」的推论来源</text>
</svg>
</div>

**读图要点**：完整产品级选手全部落在引擎层；构造器与 SDK 是引擎层的零件供应商；平台类站在底座层（Dify 因此既叫「平台类」又叫「底座层」，各答一个问题）；市场层只剩公有云 SaaS 参照系。这张矩阵也是第 06 篇政务选型的地图。

## 选型决策树

```
你的首要诉求是什么？
├─ 尽快让 Agent 稳定干活（研究/办公流水线）
│   ├─ 团队有部署运维能力 → DeerFlow 2.0
│   └─ 个人/小团队要省事 → WorkBuddy 等商业产品
├─ 彻底掌控/研究运行时本身
│   └─ DeepSeek Harness（Creator 模式就是为这准备的）
├─ 深度绑定某个模型生态
│   ├─ Claude 重度用户 → Claude Code
│   └─ OpenAI 生态 → Codex
└─ IM 渠道驱动的智能体（飞书/微信/Slack 机器人）
    └─ OpenClaw / DeerFlow（都内置 IM 渠道）
```

## 小结：没有银弹，只有取舍

编排优先赢在**确定性**：流程显式、行为可预测、团队接手成本低。插件优先赢在**自由度**：研究友好、任何组件可换、审计到每一行。

2026 年的现实是两条路线都在快速收敛对方的优点：DeerFlow 的技能系统和 MCP 支持在补「开放性」，DSH 的 preset 模式在补「开箱即用」。最终拼的不是架构纯度，而是**谁的默认配置能让 80% 的用户不碰底层就达成目标**。

**下一篇：《Harness 设计的关键取舍》**——往再深一层，聊架构背后的工程哲学。
