---
title: 06 · 落地实战：政务一张图智能门户选型评估
status: 已发布
---

# 落地实战：用 Agent Harness 搭建「自然资源一张图」智能门户，可行吗？

<span class="badge badge-done">已发布</span> <span class="badge badge-wip">定期刷新</span>

> 📅 信息截至 2026 年 11 月，基于公开资料与真实项目需求评估整理，选型结论以实际 POC 验证为准。

前四篇把 Agent Harness 的两条路线研究透了，这篇做一次实战演练：以一个真实需求——**面向全国政务用户的「自然资源一张图」智能问答门户**——评估 DeerFlow、DeepSeek Harness 以及替代方案的技术可行性。

## 需求背景

- **服务对象**：全国各级政务用户（省市县自然资源系统），网络环境为**政务外网**（与互联网隔离，实名认证接入）
- **核心能力**：一张图智能问答——自然语言查询地块规划用途、管控要求、资源家底等
- **生态要求**：各地市可以**自行上架智能体**，并可申请使用其他省份已成熟的智能体

## 政策窗口：恰逢其时

2026 年 11 月 10 日，自然资源部、国家发改委联合印发《关于"人工智能+自然资源"的实施意见》：到 2028 年建成时空地理信息等重点方向的高质量数据集、大模型和智能体，"一张图"智能化水平全面提升。地方已有成熟先例——江苏接入大模型落地了「智慧选地、数据得地」等 30 多个智能场景，企业选址从「按月算」变成「按分钟算」。

**方向与国家队路线图完全同频，立项正当其时。**

## 约束修正：政务外网改变了什么

最初按「面向全国公众的互联网门户」评估时，DeerFlow 存在三个错配。明确为政务外网后，结论大幅修正：

| 约束 | 互联网门户 | 政务外网门户 |
| --- | --- | --- |
| 安全定位 | DeerFlow 官方明确「仅限受信任环境，勿暴露公网」，需深度裁剪 | 政务外网 ≈ 受信任环境，**能力可全开**（含 Docker 沙箱） |
| 并发量级 | 百万级公众，Agent Loop 成本扛不住 | 千级实名政务用户，**成本可承受** |
| 模型 | 合规要求私有化 | **物理事实**：政务外网够不到公网 API，只能私有化（Qwen / DeepSeek 本地部署） |

**不变的三条硬约束**：

1. **涉密数据依然不能上**——政务外网是非涉密网络，门户只能承载经国家认定技术脱密处理后的底图 + 非涉密业务数据，数据分级分类工序省不掉
2. **等保三级 + 密评**——政务外网系统标配，架构设计期就要预留日志审计与密码应用
3. **信创适配**——鲲鹏/昇腾 + 国产 OS 环境下，Python / Node / Docker 技术栈要 POC 阶段就验证，别等上线前踩坑

## 真正的技术难点不在 Harness

一张图智能问答的硬骨头，跟选哪个 Agent 框架关系不大：

- **语义解析层**：自然语言 → 空间查询（「这块地能建厂房吗」→ 地名消歧 + 空间定位 + Text2GeoSQL）。行业语义层和指标体系是准确率的生命线
- **空间服务工具化**：把 PostGIS / GIS 服务器的 OGC 服务封装成 MCP 工具供 Agent 调用
- **结果可视化**：Agent 框架自带的都是聊天 UI，**地图联动门户前端必须自研**

## 四条路线对比

| 维度 | DeerFlow | 超图 AgentX Server | Dify | LangGraph 自研 |
| --- | --- | --- | --- | --- |
| 定位 | 长程任务 Harness | 智能体原生 GIS 平台 | 问答 / RAG 应用平台 | 编排框架 |
| 空间分析 | 需自建 MCP 工具 | **开箱即用**（专家库 + 技能库） | 弱 | 需自建 |
| 智能体市场 | 需自研运营中心 | **SkillHub 现成**（上架 / 权限 / 调用日志） | 跨实例共享弱 | 需自研 |
| 信创适配 | 需自行验证 | **产品级支持** | 需自行验证 | 自主可控 |
| 成本 | MIT 免费 | 商业授权 | 开源（有商业版） | 工程人力 |
| 适合场景 | 长链路分析报告 | 底座是超图的项目 | 问答为主、分析为辅 | 强 Python 团队 |

两个特别说明：

**超图 AgentX Server 是本场景的最强变量。** 如果一张图底座是超图（自然资源行业市占率很高），它提供工作流式 / 长规划式 / 循环推理式三种智能体形态，内置空间分析、遥感解译、数据质检等专家技能，自带 iServer / iPortal / 空间数据库 MCP 工具集，且 SkillHub 技能市场已实现「上架、权限、调用日志」的完整机制——正好覆盖生态需求。底座是易智瑞或中地，同理先评估其官方 AI 能力。

**DeepSeek Harness 出局。** 它是面向开发者的 Agent 运行时（CLI / 仓库工作 / 模型基准测试），无多租户、无门户服务、无市场机制、无政务案例（详见 [第 03 篇](./03-deepseek-harness)）。但两个设计值得抄进架构：**会话即事件日志**（天然满足审计留痕）和**一切皆插件**（地市扩展能力的理想形态）。

## 生态需求的关键原则：智能体移动，数据不动

「地市上架、跨省申请」的本质是**智能体注册与分发中心**。有一条红线原则：

> **共享的是智能体定义（技能包 / 工作流 / 工具配置），不是数据。** A 省使用 B 省的成熟智能体，正确姿势是把智能体拉到 A 省环境跑 A 省数据——数据不出域，智能体下来跑。反过来在合规上不可行。

主流方案的「技能 / 插件」恰好都是可打包分发的形态（DeerFlow Skills 是 Markdown，超图 Skill 可上架）。要重点建设的是**产品化机制**：上架审核、版本管理、申请审批、权限控制、运行计量、调用审计。

⚠️ 另有一条隐性要求：**智能体包格式要尽早立标准**（技能定义 + 工具清单 + 数据 Schema 约束 + 版本号），否则各省做出来的智能体互不兼容，生态起不来。

## 推荐架构

<div style="max-width:640px;margin:24px auto;">
<svg viewBox="0 0 630 440" width="100%" role="img" aria-label="政务一张图智能门户推荐架构图" font-family="var(--vp-font-family-base)">
  <defs>
    <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#5F6368"/>
    </marker>
    <marker id="arrD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#80868b"/>
    </marker>
  </defs>

  <!-- 左侧合规竖条 -->
  <rect x="8" y="20" width="28" height="388" rx="8" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.2"/>
  <text x="22" y="214" text-anchor="middle" font-size="12" fill="#8a4b00" transform="rotate(-90 22 214)">等保三级 · 密评 · 审计留痕</text>

  <!-- 层间箭头 -->
  <line x1="255" y1="80" x2="255" y2="98" stroke="#5F6368" stroke-width="1.8" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <line x1="255" y1="162" x2="255" y2="180" stroke="#5F6368" stroke-width="1.8" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <line x1="255" y1="244" x2="255" y2="262" stroke="#5F6368" stroke-width="1.8" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <line x1="255" y1="326" x2="255" y2="344" stroke="#5F6368" stroke-width="1.8" marker-start="url(#arr)" marker-end="url(#arr)"/>

  <!-- 私有化模型侧挂 -->
  <line x1="470" y1="214" x2="486" y2="214" stroke="#80868b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arrD)"/>

  <!-- 五层架构 -->
  <rect x="40" y="20" width="430" height="60" rx="10" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.5"/>
  <text x="255" y="45" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🖥️ 政务外网门户</text>
  <text x="255" y="66" text-anchor="middle" font-size="12.5" fill="#3c4043">地图 + 对话 + 智能体市场前台 · 统一身份认证</text>

  <rect x="40" y="102" width="430" height="60" rx="10" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="255" y="127" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🏪 智能体运营中心</text>
  <text x="255" y="148" text-anchor="middle" font-size="12.5" fill="#3c4043">注册 / 上架 / 版本 / 申请审批 / 计量 / 审计</text>

  <rect x="40" y="184" width="430" height="60" rx="10" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.5"/>
  <text x="255" y="209" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">⚙️ 执行引擎</text>
  <text x="255" y="230" text-anchor="middle" font-size="12.5" fill="#3c4043">DeerFlow / AgentX Server · 各省市本地部署</text>

  <rect x="40" y="266" width="430" height="60" rx="10" fill="#E6F4EA" stroke="#188038" stroke-width="1.5"/>
  <text x="255" y="291" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🔌 工具层</text>
  <text x="255" y="312" text-anchor="middle" font-size="12.5" fill="#3c4043">MCP / Skill：空间服务 · 指标计算 · 知识库 RAG</text>

  <rect x="40" y="348" width="430" height="60" rx="10" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="255" y="373" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🗺️ 本省一张图数据底座</text>
  <text x="255" y="394" text-anchor="middle" font-size="12.5" fill="#3c4043">脱密底图 + 非涉密业务数据 · 数据不出省</text>

  <!-- 私有化模型 -->
  <rect x="490" y="169" width="130" height="90" rx="10" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="555" y="196" text-anchor="middle" font-size="13.5" font-weight="600" fill="#1a1a1a">🧬 私有化大模型</text>
  <text x="555" y="218" text-anchor="middle" font-size="12" fill="#3c4043">Qwen / DeepSeek</text>
  <text x="555" y="238" text-anchor="middle" font-size="12" fill="#3c4043">信创 GPU 本地部署</text>
</svg>
</div>

**架构要点**：门户自研（地图联动没人能替你做）；运营中心是生态需求的核心增量；执行引擎各省本地部署、数据不出省；智能体包通过运营中心在各省间流转；合规能力（等保 / 密评 / 审计）像图中左侧竖条一样**纵贯全栈**，不是某一层的附加功能。

## POC 验证路径

1. **POC（约 1 个月）**：选 1 个高频场景（如地块规划用途查询），核心验证三件事——**语义解析准确率、信创环境适配、脱密数据的问答边界控制**。若底座是超图，同一场景在 AgentX Server 与 DeerFlow 各跑一次对照
2. **场景扩展（2-3 个月）**：扩到 5-10 个场景，加高频问题缓存层，门户前端地图联动；同步制定智能体包格式标准
3. **合规上线**：等保三级测评、密评、压测，先行试点 2-3 个省再铺开

## 小结

政务外网环境下，这条路线的技术可行性是**高**的：政策有窗口、行业有先例、开源有底座。选型的第一性问题不是「哪个框架强」，而是「**底座 GIS 平台是哪家**」——是超图就先评估 AgentX Server + SkillHub，不是就按「自研运营中心 + DeerFlow 执行引擎」规划。DeepSeek Harness 不进生产链路，但它的事件日志与全插件设计值得吸收。最后再次提醒：框架是这套方案里最容易的部分，**语义层建设和数据分级分类才是工作量的大头**。

**系列回顾**：Harness 概念 → [第 01 篇](./01-what-is-harness)；DeerFlow 能力细节 → [第 02 篇](./02-deerflow)；路线之争 → [第 04 篇](./04-two-philosophies)；知识库 RAG 实战 → [知识库系列](../knowledge-base/)。

## 参考来源

- [自然资源部、国家发改委《关于"人工智能+自然资源"的实施意见》报道（IT之家）](https://www.ithome.com/1/025/575.htm)
- [打通数据壁垒，自然资源"一张图"建设赋能国土空间治理（北京日报网）](https://news.bjd.com.cn/2026/08/12/11912455.shtml)
- [DeerFlow 官方仓库与安全声明（GitHub）](https://github.com/bytedance/deer-flow)
- [SuperMap 地理空间 AI 技术体系与 AgentX Server（超图官网）](https://www.supermap.com/zh-cn/a/product/gis-tec-4-2026.html)
- [地理信息数据合规要点解读（中伦律师事务所）](https://www.zhonglun.com/research/articles/53364.html)
