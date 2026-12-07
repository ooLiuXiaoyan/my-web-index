---
title: 01 · 什么是 Harness
status: 已发布
---

# 什么是 Harness：Agent = Model + Harness

<span class="badge badge-done">已发布</span> <span class="badge badge-wip">持续更新</span>

2026 年的 Agent 圈出现了一个耐人寻味的现象：字节把 DeerFlow 2.0 定位成「Super Agent Harness」，DeepSeek 干脆把产品直接命名为 DeepSeek Harness，OpenAI 的 Codex、Anthropic 的 Claude Code 在文档里也越来越频繁地使用这个词。作为系列开篇，先把这个概念讲透——**Harness 到底是什么，为什么巨头们突然都在抢它？**

## 词源：马具的隐喻

Harness 的本义是**马具、挽具**——套在马身上的一整套装备：缰绳、鞍座、轭。它的作用不是让马跑得更快，而是**让马的力量变得可用、可控、可驾驭**：拉车、犁地、驮货，全看马具怎么设计。

引申到工程领域，harness 泛指「驾驭某种力量的外围装置」：

- **测试领域**早就用这个词：test harness（测试框架）——被测代码是那匹马，harness 提供输入、收集输出、控制环境
- 到了 Agent 时代，这个词被完美复用：**模型是那匹马，Harness 是让它在真实世界里干活的全套装备**

DeepSeek 的表述最干脆：

> **Agent = Model + Harness**

模型负责理解、推理、生成；Harness 负责其余一切——工具、会话、沙箱、上下文管理、反馈循环、执行边界。模型决定 Agent「能想出什么」，Harness 决定 Agent「能做成什么」。

## Harness 的组成件

拆开看，一个完整的 Harness 通常包含五层：

| 层 | 职责 | 典型实现 |
| --- | --- | --- |
| 模型适配 | 对接不同模型供应商，统一调用接口 | OpenAI 兼容协议、多模型路由 |
| 工具与技能 | 让模型能读写文件、跑命令、调接口 | 内置工具集、技能包、MCP |
| 会话与状态 | 管理上下文、记忆、任务进度 | 消息历史、事件日志、长期记忆 |
| 沙箱与权限 | 控制执行边界，隔离风险 | Docker 沙箱、审批节点、权限分级 |
| 编排与循环 | 驱动「感知-规划-执行-校验」循环 | Agent Loop、子代理编排 |

一张图看清五层与模型的关系（中英文对照）：

<div style="max-width:720px;margin:24px auto;">
<svg viewBox="0 0 960 520" width="100%" role="img" aria-label="Harness 五层组成件结构图（中英文对照）" font-family="var(--vp-font-family-base)">
  <defs>
    <marker id="arrH" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#9AA0A6"/>
    </marker>
  </defs>

  <!-- Harness 容器（虚线框出的整体就是马具） -->
  <rect x="24" y="56" width="912" height="400" rx="16" fill="none" stroke="#9AA0A6" stroke-width="1.4" stroke-dasharray="8 6"/>
  <rect x="48" y="36" width="230" height="40" rx="20" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.3"/>
  <text x="163" y="62" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🧩 Harness · 马具</text>

  <!-- 连接线（先画线，后画块） -->
  <g stroke="#9AA0A6" stroke-width="1.8">
    <line x1="300" y1="182" x2="372" y2="226"/>
    <line x1="660" y1="182" x2="588" y2="226"/>
    <line x1="280" y1="260" x2="360" y2="252"/>
    <line x1="680" y1="260" x2="600" y2="252"/>
    <line x1="480" y1="300" x2="480" y2="332"/>
  </g>

  <!-- 中心：模型 -->
  <rect x="360" y="196" width="240" height="104" rx="16" fill="#202124" stroke="#9AA0A6" stroke-width="1.5"/>
  <text x="421" y="256" text-anchor="middle" font-size="36">🐎</text>
  <text x="462" y="232" font-size="17" font-weight="700" fill="#ffffff">模型 Model</text>
  <text x="462" y="254" font-size="11.5" fill="#E8EAED">理解 · 推理 · 生成</text>
  <text x="462" y="274" font-size="11" fill="#BDC1C6">那匹马：决定能想出什么</text>

  <!-- 五层 -->
  <rect x="80" y="96" width="220" height="88" rx="12" fill="#F1F3F4" stroke="#3C4043" stroke-width="1.5"/>
  <text x="190" y="126" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🔄 编排与循环</text>
  <text x="190" y="148" text-anchor="middle" font-size="11.5" fill="#5F6368">Orchestration &amp; Agent Loop</text>
  <text x="190" y="168" text-anchor="middle" font-size="12" fill="#3c4043">感知 · 规划 · 执行 · 校验</text>

  <rect x="660" y="96" width="220" height="88" rx="12" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.5"/>
  <text x="770" y="126" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🎗️ 模型适配</text>
  <text x="770" y="148" text-anchor="middle" font-size="11.5" fill="#5F6368">Model Adapter</text>
  <text x="770" y="168" text-anchor="middle" font-size="12" fill="#3c4043">统一接口 · 多模型路由</text>

  <rect x="60" y="216" width="220" height="88" rx="12" fill="#E6F4EA" stroke="#188038" stroke-width="1.5"/>
  <text x="170" y="246" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🛠️ 工具与技能</text>
  <text x="170" y="268" text-anchor="middle" font-size="11.5" fill="#5F6368">Tools &amp; Skills</text>
  <text x="170" y="288" text-anchor="middle" font-size="12" fill="#3c4043">文件 · 命令 · MCP</text>

  <rect x="680" y="216" width="220" height="88" rx="12" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.5"/>
  <text x="790" y="246" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🎒 会话与状态</text>
  <text x="790" y="268" text-anchor="middle" font-size="11.5" fill="#5F6368">Session &amp; State</text>
  <text x="790" y="288" text-anchor="middle" font-size="12" fill="#3c4043">上下文 · 记忆 · 进度</text>

  <rect x="370" y="336" width="220" height="88" rx="12" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="480" y="366" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🚧 沙箱与权限</text>
  <text x="480" y="388" text-anchor="middle" font-size="11.5" fill="#5F6368">Sandbox &amp; Permissions</text>
  <text x="480" y="408" text-anchor="middle" font-size="12" fill="#3c4043">执行边界 · 风险隔离</text>

  <!-- 点题（颜色跟随主题，深浅模式均可读） -->
  <text x="480" y="496" text-anchor="middle" font-size="15" font-weight="700" style="fill:var(--vp-c-text-1);">Agent = Model（马）+ Harness（马具）—— 模型决定能想出什么，Harness 决定能做成什么</text>
</svg>
</div>

**读图要点**：模型居中，五层组成件环绕四周——虚线框出的整体就是 Harness（马具）。五层各配中英文名称：编排与循环（Orchestration & Agent Loop）、模型适配（Model Adapter）、工具与技能（Tools & Skills）、会话与状态（Session & State）、沙箱与权限（Sandbox & Permissions）。

换个角度看本站的已有内容：[OpenClaw 实战](../tools/) 里的 Gateway、渠道、Agent 运行时，[Hermes 框架](../tools/) 的组件体系，其实都是 Harness——只是 2026 年之前，大家还没有统一用这个词。

## 为什么 2026 年所有人都在抢 Harness

三个原因：

1. **模型能力趋同且「够用」了**。头部模型在多数任务上的差距，已经小于「同一模型配上好/差 Harness」的差距。DeepSeek 用自家 Harness 的 Minimal 模式跑基准测试，就是为了说明一个扎心的事实：**基准分数不仅反映模型权重，也反映测试时用的 Harness**。护城河从模型层上移到了运行时层。
2. **Harness 定义了 Agent 的能力边界**。同样的模型，接上文件系统就是编程助手，接上浏览器就是研究助手，接上 IM 就是办公助理（想想 [WorkBuddy](../desktop-ai/05-workbuddy) 对企业微信十项能力的调用）。模型是通用件，Harness 才是产品形态本身。
3. **战略路线分化**。OpenAI 和 Anthropic 走「向下整合」：用极致体验绑定自家模型；DeepSeek 走「横向铺开」：开源模型中立的 Harness 标准，争当基础设施；字节 DeerFlow 走「编排平台」：开源可私有部署的全栈运行时。抢 Harness，本质是抢「Agent 时代的操作系统层」。

## Harness 不能做什么

也要泼一盆冷水：**Harness 不会让模型变聪明**。它改变的是模型工作的环境——喂给模型什么上下文、允许它做什么动作、执行约束多严格。指望换个 Harness 就让弱模型变强，是缘木求鱼；反过来，强模型配上糟糕的 Harness（上下文塞爆、工具不给力、循环没校验），表现会大打折扣。

## 两条设计路线预告

本系列研究的两个主角，恰好代表 Harness 设计的两种哲学：

- **编排优先（DeerFlow 2.0）**：基于 LangGraph 的显式工作流，子代理编排、记忆、沙箱都是框架内置的一等公民——「给你一台装好系统的电脑」
- **插件优先（DeepSeek Harness）**：基于 Cordis 的「一切皆插件」，连 Agent Loop 本身都可替换，没有特权核心——「给你一套乐高和图纸」

**为什么主角只有这两家？** 2026 年的成熟 Harness 远不止两个，按完整度可分三梯队：完整产品级运行时（DeerFlow、DSH、Claude Code、Codex Harness、OpenClaw）、构造器与编排 SDK（Hermes、LangGraph、CrewAI、AutoGen）、平台类（Dify、Coze、openJiuwen）。本系列只深拆前两家，是三个标准卡出来的：① 它们站在架构哲学的**两个极端**——学透两极，中间的选手全是插值；② **开源且可私有化部署**——Claude Code / Codex 绑自家模型生态，先出局；③ 2026 年新发的**完整产品级**运行时，而非要自己组装的 SDK。其余各家不会缺席：第 04 篇会把它们全部画进全景坐标系，OpenClaw / Hermes 在[工具实战](../tools/)、Dify 在[番外篇](./05b-dify-platform-harness)与[知识库系列](../knowledge-base/)、openJiuwen 在第 08 篇各有专场。

哪种更好？没有标准答案，但有清晰的取舍逻辑——这正是第 04、05 篇要掰开揉碎的东西。

## 全系列地图：先理论，后实战

本系列共 8 篇，分两段弧线：

**理论篇（01–05）：把 Harness 这个概念研究透**

- **第 02 篇**：DeerFlow 2.0 深度解析——字节的 Super Agent Harness 架构与上手
- **第 03 篇**：DeepSeek Harness 深度解析——Cordis 插件哲学与四种模式
- **第 04 篇**：两条路线之争——加上 OpenClaw、Hermes、Claude Code、Codex 画全景坐标系
- **第 05 篇**：Harness 设计的关键取舍——状态、沙箱、核心架构的工程哲学

**实战篇（06–08）：把理论放进一个真实政务项目里过一遍**——以「自然资源一张图」智能门户为靶子，回答「学完这些理论，真到选型落地时怎么用」：

- **第 06 篇**：落地实战——政务外网约束下的选型评估，引出「引擎 / 底座 / 市场」三层视角
- **第 07 篇**：智能体运营中心设计——选型结论里「注定自研」的那一层，展开成完整方案
- **第 08 篇**：openJiuwen AgentOS 仓库走读——用开源仓群检验第 06 篇的分层判断

**下一篇：[《DeerFlow 2.0 深度解析：字节的长程 SuperAgent》](./02-deerflow)**。
