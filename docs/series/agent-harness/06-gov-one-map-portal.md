---
title: 06 · 落地实战：政务一张图智能门户选型评估
status: 已发布
---

# 落地实战：用 Agent Harness 搭建「自然资源一张图」智能门户，可行吗？

<span class="badge badge-done">已发布</span> <span class="badge badge-wip">定期刷新</span>

> 📅 信息截至 2026 年 11 月，基于公开资料与真实项目需求评估整理，选型结论以实际 POC 验证为准。

前五篇完成了理论篇的研究，从这篇开始进入实战篇：以一个真实需求——**面向全国政务用户的「自然资源一张图」智能问答门户**——评估 DeerFlow、DeepSeek Harness 以及替代方案的技术可行性。理论将在这里接受第一次检验：你会发现「哪个 Harness 强」根本不是落地时的第一性问题。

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

## 分层视角：先建立坐标系——引擎、底座、市场

逐条对比候选之前，得先建立一个分层坐标系，否则「DeerFlow 好不好」这个问题根本问不对。先消除一个容易混淆的点：这里的三层是**平台尺度**的分工，和第 01 篇 Harness 内部的五层组成件不是一个尺度——那五层是「一台发动机内部的零件」，这三层是「整车厂的分工」。它也是[第 04 篇](./04-two-philosophies)三梯队地图的纵向拼合：完整产品级选手站在引擎层，平台类站在底座层，市场层空缺。

智能体平台从下到上是三层：

| 层 | 职责 | 代表 |
| --- | --- | --- |
| **市场层** | 上架 / 审批 / 订阅 / 计量 / 审计 | 扣子商店、Salesforce AgentExchange、openJiuwen Agentic Hub |
| **底座层** | 多租户 / 权限 / 沙箱 / 网关 / 资产库 | Dify、openJiuwen AgentOS、腾讯 ClawPro |
| **引擎层** | 接任务 → 拆解 → 调工具 → 出结果 | DeerFlow、DeepSeek Harness、LangGraph |

DeerFlow 的全部设计（Lead Agent + Sub Agent + Skills + MCP）都围绕**单次任务执行**，它没有也不打算有：多租户隔离、智能体生命周期管理、资产注册中心、计量计费、终端用户门户。拿它类比：是一台好发动机，但「市场底座」是整车厂的生产线加 4S 店体系。

把这张职责栈和[第 04 篇](./04-two-philosophies)的横向分档拼起来，就是本门户选型的**定位地图**——每个候选在矩阵里的位置唯一，★ 标出本文的选型落点：

<div style="max-width:720px;margin:24px auto;">
<svg viewBox="0 0 960 654" width="100%" role="img" aria-label="政务一张图门户的候选定位矩阵" font-family="var(--vp-font-family-base)">
  <!-- 轴标注 -->
  <text x="158" y="16" font-size="12" style="fill:var(--vp-c-text-2,#5F6368);">横向：产品形态分档（第 04 篇）→</text>
  <text x="14" y="319" font-size="12" style="fill:var(--vp-c-text-2,#5F6368);" transform="rotate(-90 14 319)" text-anchor="middle">纵向：职责栈分层（本篇）</text>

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
  <text x="409" y="136" text-anchor="middle" font-size="13.5" font-weight="600" fill="#8a4b00">★ 可私有化世界基本空缺 → 自研运营中心</text>
  <rect x="690" y="88" width="228" height="30" rx="8" fill="#ffffff" stroke="#E8710A" stroke-width="1.3"/>
  <text x="804" y="107" text-anchor="middle" font-size="12.5" fill="#1a1a1a">扣子商店</text>
  <rect x="690" y="126" width="228" height="30" rx="8" fill="#ffffff" stroke="#E8710A" stroke-width="1.3"/>
  <text x="804" y="145" text-anchor="middle" font-size="12.5" fill="#1a1a1a">AgentExchange</text>
  <text x="804" y="174" text-anchor="middle" font-size="11.5" fill="#5F6368">公有云 SaaS，政务外网出局</text>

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
  <text x="804" y="249" text-anchor="middle" font-size="12" fill="#1a1a1a">★ openJiuwen</text>
  <rect x="690" y="262" width="228" height="26" rx="7" fill="#ffffff" stroke="#1A73E8" stroke-width="1.3"/>
  <text x="804" y="279" text-anchor="middle" font-size="12" fill="#1a1a1a">ClawPro</text>
  <text x="804" y="300" text-anchor="middle" font-size="11.5" fill="#5F6368">★ 短名单，重点实测资产流通</text>

  <!-- 引擎层 -->
  <rect x="158" y="316" width="778" height="246" rx="12" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.2"/>
  <rect x="24" y="316" width="120" height="246" rx="12" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.5"/>
  <text x="84" y="431" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">⚙️ 引擎层</text>
  <text x="84" y="453" text-anchor="middle" font-size="11.5" fill="#3c4043">任务执行</text>
  <rect x="172" y="330" width="222" height="30" rx="8" fill="#ffffff" stroke="#9333EA" stroke-width="1.3"/>
  <text x="283" y="349" text-anchor="middle" font-size="12.5" fill="#1a1a1a">★ DeerFlow</text>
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
  <text x="540" y="496" text-anchor="middle" font-size="11.5" fill="#5F6368">★ 备选：超图 AgentX（按 GIS 底座定）</text>
  <text x="804" y="445" text-anchor="middle" font-size="16" fill="#9AA0A6">—</text>

  <!-- 底部结论 -->
  <text x="480" y="594" text-anchor="middle" font-size="13.5" font-weight="600" style="fill:var(--vp-c-text-1,#1a1a1a);">本门户 = 引擎层选一台 + 底座层选一家 + 市场层自己造</text>
  <text x="480" y="622" text-anchor="middle" font-size="12" style="fill:var(--vp-c-text-2,#5F6368);">★ = 本文选型落点；矩阵横向分档的完整论证见第 04 篇</text>
</svg>
</div>

**那市场上有没有现成的「市场底座」？** 盘了一遍，按可用性分三档：

**国际 SaaS 市场（参考价值最高，政务外网用不了）**

| 平台 | 市场能力 | 关键局限 |
| --- | --- | --- |
| Salesforce AgentExchange | 最成熟：1.36 万+ 资产、含 MCP 工具类目、完整购买/激活/管理流程 | 只跑在 Agentforce 内，强绑 CRM |
| Microsoft Agent Store | IT 管控路线：企业审批、Entra ID 权限、Purview 审计，3000+ 应用 | 需 M365 Copilot 许可证，云依赖 |
| AWS Marketplace AI Agents | 部署到买家自己的 AWS 账号，支持 MCP/A2A，有私有 Agent Registry | 绑 AWS 基础设施 |
| OpenAI GPT Store | 流量最大但治理最弱，经济模型残酷（中位月收入 47 美元） | 纯 SaaS，无企业治理 |

共同规律：**每家市场卖的智能体只能跑在自家平台，且全部依赖公有云**——政务外网场景直接出局，但它们的「上架审核 + 计量计费 + 权限治理」产品设计是最好的参照系。

**国内公有云平台（有市场形态，私有化是短板）**：字节扣子生态最大（300 万注册开发者、模板/技能双商店），腾讯元器、百度千帆 AppBuilder、阿里云百炼均有智能体广场和企业版——但**市场是平台方运营的**，客户不能在自己的私有环境里开市场。

**可私有化部署的底座（离本场景最近）**

| 底座 | 市场/共享能力 | 评估 |
| --- | --- | --- |
| **openJiuwen AgentOS**（开源 Apache-2.0） | **Agentic Hub**：技能/连接器/插件/专家五类资产可发布、获取、共享；多租户隔离、安全沙箱、权限管理原生内置；小时级私有化部署 | 公开世界里最接近「可自建智能体市场」的开源底座，2026 华为全联接大会发布，**值得实测** |
| **Dify**（开源） | 插件市场 + 团队空间，应用可导出 DSL 分享 | 是开发平台不是市场；「上架、审批、跨省申请」流通流程要自己造 |
| **腾讯 ClawPro** | 信通院首批企业级智能体平台认证，专有云交付 | 商业产品，政务渠道成熟，但市场是腾讯的不是你的 |

**结论：分层组合，各选各的。** 引擎层选 DeerFlow/超图 AgentX（按 GIS 底座定）；底座层把 openJiuwen AgentOS 加入短名单实测（重点验证资产发布/订阅流程能否映射成「地市场上架、省厅审批、跨省申请」）；市场层的审批流、计量、审计、门户集成——**无论选哪个底座，这一层都注定自研**。这与下文「自研运营中心」的判断互相咬合，并不矛盾。

## 四条路线对比

有了坐标系再比候选，位置关系就清楚了——四条路线分别在三层里各站一格：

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

## 生态成熟度：公开案例盘点

选型不能只看能力清单，还要看**别人用它做成了什么**。对 DeerFlow 公开案例做了一次系统盘点，结论值得冷静看待：

**官方示范（字节/火山引擎）**

- 火山引擎官方用 DeerFlow 2.0 + 方舟 Coding Plan 完成长程任务示范：一次对话产出深度调研报告、科普配图、PPT、介绍视频，展示跨数十轮对话不「忘目标」的能力
- 官网 deerflow.tech 设 Case Studies 案例墙（只读 showcase），官网产品体验本身即建在 DeerFlow 技术栈上
- 入驻火山引擎 FaaS 应用中心支持一键部署——这是分发渠道，不是客户案例

**社区实践（教程/试点性质，均非规模化生产）**

| 方向 | 公开案例 | 性质 |
| --- | --- | --- |
| 企业长任务平台 | 用 DeerFlow 构建「企业自己的 Manus」，含市场研究、内容、研发三条团队工作流 | 教程+方案 |
| 合规审核 | 数据安全审核智能体：需求拆解→法规知识库→审核报告五步自动化 | 试点实践 |
| 流程评审 | 华为 LTC / IPD 流程评审智能体设计（知识锚定 + 三层校验） | 设计稿 |
| 内容生产 | 新闻摘要自动生成、多 Agent 应试答题系统 | 试点实践 |

**生态信号**：GitHub 46k+ stars、发布即登顶 Trending、MIT 可商用；生态集成开始出现（如 Tessl 注册中心的 Claude Code ↔ DeerFlow 技能）。但生产化警告同样明确：社区评估一致指出权限、沙箱、审计需自行补齐，Gateway 默认单 worker 影响任务取消与断连重连，不建议直接暴露公网。

**对我们的关键启示**：公开案例里**没有一家**拿 DeerFlow 做过「多租户智能体流通平台」——大家都在做单点长任务，没人把它当智能体市场底座。这意味着两件事：

1. 本文「自研运营中心」的判断被印证——这一层在公开世界**没有现成参照**，是项目真正的差异化增量，也是工作量所在
2. DeerFlow 适合做**执行引擎**（单点长任务已被反复验证），而不是直接当平台——用它要接受「平台能力自己建」的前提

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
- [DeerFlow 2.0 开源升级：依托 Harness，让 Agent 不再"半途而废"（火山引擎开发者社区）](https://developer.volcengine.com/articles/7622159746254307391)
- [Harness 平台实战：用 DeerFlow 构建企业自己的 Manus 平台（博客园）](https://www.cnblogs.com/crazymakercircle/p/19954805)
- [DeerFlow 实践：基于数据安全的审核智能体（CSDN）](https://blog.csdn.net/Peter_Changyb/article/details/151609303)
- [bytedance/deer-flow（GitHub）](https://github.com/bytedance/deer-flow)
- [DeerFlow 官方仓库与安全声明（GitHub）](https://github.com/bytedance/deer-flow)
- [SuperMap 地理空间 AI 技术体系与 AgentX Server（超图官网）](https://www.supermap.com/zh-cn/a/product/gis-tec-4-2026.html)
- [地理信息数据合规要点解读（中伦律师事务所）](https://www.zhonglun.com/research/articles/53364.html)
- [openJiuwen 开源企业级 AgentOS：多智能体协同加自演进底座（量子位）](https://www.qbitai.com/2026/10/502106.html)
- [AI Agent Marketplace Comparison of AWS, Google, Microsoft, Salesforce and ServiceNow](https://agentmarketplace.ai/ai-agent-marketplaces)
- [2026 年 Agent 商店生态全景：五大市场模型的竞争格局（CSDN）](https://blog.csdn.net/Ai_easygo/article/details/163247801)
