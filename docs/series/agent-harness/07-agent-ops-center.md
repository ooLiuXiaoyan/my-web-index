---
title: 07 · 智能体运营中心设计：上架、审批、计量、审计
status: 已发布
---

# 智能体运营中心：让智能体像应用一样上架流通

<span class="badge badge-done">已发布</span> <span class="badge badge-wip">定期刷新</span>

> 📅 信息截至 2026 年 11 月，承接[第 06 篇](./06-gov-one-map-portal)的政务一张图门户需求，展开「智能体运营中心」这一核心增量层的设计。

上一篇的结论是：政务智能门户的选型关键在底座 GIS 平台，而生态需求（地市上架、跨省申请）催生了方案里真正的核心增量——**智能体运营中心**。这篇展开讲它怎么设计。

## 从「做一个智能体」到「运营一个生态」

单个智能体是技术问题，一群智能体是运营问题。当需求变成「各地市自行上架智能体、跨省申请使用成熟智能体」时，系统要回答的问题完全变了：

| 单智能体视角 | 生态视角 |
| --- | --- |
| 这个 Agent 能不能跑通 | 谁可以上架？上架要不要审？ |
| 提示词怎么调 | 版本升级了，使用方怎么感知？ |
| 工具怎么接 | 它申请调我省的数据，边界在哪？ |
| 响应快不快 | 谁在用、用了多少、出问题找谁？ |

这套问题的答案，互联网早有成熟范式：**应用商店（审核上架）+ 包管理（版本依赖）+ API 网关（计量限流）**。智能体运营中心 = 这三者能力在 Agent 时代的重组，再加上政务场景特有的**审计与数据边界**。

## 第一原则：智能体移动，数据不动

再强调一遍这条红线，因为它决定了运营中心的全部设计：

> **共享的是智能体定义（技能包 / 工作流 / 工具配置 / 提示词），不是数据。** A 省使用 B 省的成熟智能体，是把智能体拉到 A 省环境跑 A 省数据。数据不出域，智能体下来跑。

推论：智能体包必须**自包含且环境无关**——不硬编码任何省份的数据源地址，数据连接通过标准化的工具声明在部署时注入。

## 智能体包格式：生态的地基

格式标准不定，生态无从谈起。一个可流通的智能体包至少包含四要素：

| 要素 | 内容 | 类比 |
| --- | --- | --- |
| 技能定义 | 任务说明、工作流程、提示词模板（Markdown 即可，参考 [DeerFlow Skills](./02-deerflow) 与 [DSH 插件](./03-deepseek-harness)的形态） | 应用本体 |
| 工具清单 | 依赖的 MCP 工具及能力声明（需要哪些空间查询、什么级别的数据访问） | 权限列表 |
| 数据 Schema 约束 | 期望输入的数据结构、字段、坐标系（如 CGCS2000）、脱密等级要求 | 系统要求 |
| 版本与作者信息 | 语义化版本号、变更日志、责任主体、联系方式 | 包元数据 |

各技能包上传到运营中心时做 **Schema 兼容性校验**：声明需要的数据字段在本省底座里有没有、坐标系对不对、脱密等级够不够——校验不过就不允许部署，把错误挡在运行之前。

## 生命周期一图

<div style="max-width:640px;margin:24px auto;">
<svg viewBox="0 0 630 300" width="100%" role="img" aria-label="智能体生命周期六环节" font-family="var(--vp-font-family-base)">
  <defs>
    <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#5F6368"/>
    </marker>
    <marker id="arrD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#80868b"/>
    </marker>
  </defs>

  <!-- 主流转（实线） -->
  <line x1="212" y1="92" x2="244" y2="92" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="422" y1="92" x2="454" y2="92" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="545" y1="126" x2="545" y2="194" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="458" y1="232" x2="426" y2="232" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="248" y1="232" x2="216" y2="232" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>

  <!-- 版本迭代回路（虚线） -->
  <path d="M125,266 V282 H18 V92 H36" fill="none" stroke="#80868b" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#arrD)"/>

  <!-- 第一行 -->
  <rect x="40" y="60" width="170" height="64" rx="10" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.5"/>
  <text x="125" y="87" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">① 📦 开发打包</text>
  <text x="125" y="108" text-anchor="middle" font-size="12" fill="#3c4043">技能定义 + 工具 + Schema</text>

  <rect x="250" y="60" width="170" height="64" rx="10" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="335" y="87" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">② 🛡️ 上架审核</text>
  <text x="335" y="108" text-anchor="middle" font-size="12" fill="#3c4043">安全扫描 · 权限审查</text>

  <rect x="460" y="60" width="170" height="64" rx="10" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="545" y="87" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">③ 🏪 市场中台</text>
  <text x="545" y="108" text-anchor="middle" font-size="12" fill="#3c4043">注册 · 版本 · 检索 · 评价</text>

  <!-- 第二行（右向左） -->
  <rect x="460" y="200" width="170" height="64" rx="10" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.5"/>
  <text x="545" y="227" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">④ 📋 申请审批</text>
  <text x="545" y="248" text-anchor="middle" font-size="12" fill="#3c4043">数据边界校验 · 责任确认</text>

  <rect x="250" y="200" width="170" height="64" rx="10" fill="#E6F4EA" stroke="#188038" stroke-width="1.5"/>
  <text x="335" y="227" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">⑤ 🚀 下发部署</text>
  <text x="335" y="248" text-anchor="middle" font-size="12" fill="#3c4043">拉到本省环境 · 灰度发布</text>

  <rect x="40" y="200" width="170" height="64" rx="10" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="125" y="227" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">⑥ 📊 运行管控</text>
  <text x="125" y="248" text-anchor="middle" font-size="12" fill="#3c4043">计量 · 监控 · 熔断 · 审计</text>

  <!-- 回路标签 -->
  <text x="30" y="186" text-anchor="middle" font-size="12.5" fill="#3c4043" transform="rotate(-90 30 186)" style="paint-order:stroke;stroke:var(--vp-c-bg,#fff);stroke-width:4px;stroke-linejoin:round;">版本迭代</text>
</svg>
</div>

各环节的设计要点：

1. **开发打包**：提供模板仓库与本地自检工具（lint 技能包格式），降低地市开发门槛
2. **上架审核**：自动化安全扫描（工具权限越界、提示词注入特征、外联地址黑名单）+ 人工复核，参考应用商店的双层审核
3. **市场中台**：注册表 + 版本管理 + 检索评价；每个智能体一页「详情档案」：能力说明、工具清单、数据要求、使用统计、兄弟省份的使用评价
4. **申请审批**：跨省申请时的关键是**数据边界确认书**——智能体声明要什么数据、我省底座能不能给、给到什么精度，审批留痕、责任到岗
5. **下发部署**：包拉取到本省执行引擎（DeerFlow / AgentX Server）本地运行，支持灰度（先内部用户试用）与快速回滚
6. **运行管控**：调用计量（支撑将来省内结算或考核）、运行监控、异常熔断；**审计直接抄 DSH 的事件日志设计**——会话即仅追加事件流，任何一次问答可回放重建，天然满足等保审计留痕（详见 [第 03 篇](./03-deepseek-harness)）

虚线回路是生态能活多久的关键：运行管控的计量与评价回流给作者，驱动版本迭代，形成正循环。

## 能力域清单与成熟机制对照

| 能力域 | 做什么 | 抄谁 |
| --- | --- | --- |
| 注册与上架 | 包格式校验、安全扫描、审核流 | App Store 审核机制 |
| 版本与兼容 | 语义化版本、依赖声明、Schema 校验 | npm / Maven 包管理 |
| 申请与审批 | 跨省申请、数据边界确认、审批留痕 | 政务现有的数据共享审批流程 |
| 计量与监控 | 调用量、成功率、延迟、熔断降级 | API 网关 |
| 审计与追溯 | 会话事件日志、回放重建 | [DSH 事件日志](./03-deepseek-harness) |
| 市场体验 | 检索、详情页、评价、排行 | 超图 SkillHub 技能市场 |

## 落地三步走

1. **先做注册表 + 人工审批**：一个带版本管理的智能体仓库 + 审批工单流，两个月内可上线，支撑首批试点省份
2. **再加自动化校验与计量**：包格式 lint、Schema 兼容校验、调用计量看板
3. **最后做市场体验**：评价、排行、推荐——生态冷启动靠行政推广，长期活跃靠市场机制

⚠️ 最常见的失败模式是把顺序反过来：先做了个漂亮的市场前台，后面审核、计量、审计全是窟窿。政务生态的信任来自管控能力，不来自界面。

## 小结

智能体运营中心是「平台 + 生态」打法的中枢：**包格式标准定地基，六环生命周期定流转，审计与数据边界定生死**。技术上看，它没有发明任何新东西——应用商店、包管理、API 网关的成熟机制各取一块，再用 Agent 时代的包格式（技能 Markdown + MCP 工具清单）粘起来。真正的挑战依旧不在技术，而在各省之间数据边界与责任边界的共识。

至此本系列从概念（01）到架构（02–05）、再到落地（06）与运营（07）形成完整闭环。

## 参考来源

- [DeerFlow 官方仓库（GitHub）](https://github.com/bytedance/deer-flow)
- [SuperMap 地理空间 AI 技术体系与 SkillHub（超图官网）](https://www.supermap.com/zh-cn/a/product/gis-tec-4-2026.html)
- [自然资源部、国家发改委《关于"人工智能+自然资源"的实施意见》报道（IT之家）](https://www.ithome.com/1/025/575.htm)
