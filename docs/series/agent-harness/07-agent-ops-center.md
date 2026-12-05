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
  <text x="335" y="108" text-anchor="middle" font-size="13" fill="#3c4043">安全扫描·权限审查</text>

  <rect x="460" y="60" width="170" height="64" rx="10" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="545" y="87" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">③ 🏪 市场中台</text>
  <text x="545" y="108" text-anchor="middle" font-size="13" fill="#3c4043">注册·版本·检索·评价</text>

  <!-- 第二行（右向左） -->
  <rect x="460" y="200" width="170" height="64" rx="10" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.5"/>
  <text x="545" y="227" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">④ 📋 申请审批</text>
  <text x="545" y="248" text-anchor="middle" font-size="13" fill="#3c4043">数据边界校验·责任确认</text>

  <rect x="250" y="200" width="170" height="64" rx="10" fill="#E6F4EA" stroke="#188038" stroke-width="1.5"/>
  <text x="335" y="227" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">⑤ 🚀 下发部署</text>
  <text x="335" y="248" text-anchor="middle" font-size="12" fill="#3c4043">拉到本省环境 · 灰度发布</text>

  <rect x="40" y="200" width="170" height="64" rx="10" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="125" y="227" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">⑥ 📊 运行管控</text>
  <text x="125" y="248" text-anchor="middle" font-size="13" fill="#3c4043">计量·监控·熔断·审计</text>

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

## 生命周期图的深度解析

这张六环图表面是流程示意，实际上藏着三层设计决策，值得展开。

**蛇形拓扑：供给侧与消费侧的分界线。** 上行（① 开发打包 → ② 上架审核 → ③ 市场中台）是「生产者 → 平台」的旅程，下行（④ 申请审批 → ⑤ 下发部署 → ⑥ 运行管控）是「消费者 → 运行」的旅程。③ 市场中台是全图枢纽——唯一同时接触两侧、所有生态信息流都经过的节点，所以它的职责最重（注册 · 版本 · 检索 · 评价）。颜色同样不是装饰：蓝 = 生产者动作，橙 = 平台治理动作，紫 = 数据主管方动作，绿 = 执行动作，灰 = 持续态。

**双闸门：这张图和 App Store 的本质区别。** 对照互联网范式：App Store 是单闸门（上架要审、下载不审，因为应用拿走的是用户自己的数据），npm 是无闸门（纯社区信誉）。本图是**双闸门**——② 管「能不能进市场」，④ 管「能不能被你用」。为什么必须有第二道闸门？因为智能体不是普通代码包，它运行时要读数据：A 省申请 B 省的智能体，本质是「B 省的方法论」要碰「A 省的数据」。② 审包的安全性，④ 审数据边界——这正是「智能体移动、数据不动」红线在流程上的投影。④ 单独标紫也是故意的：它的审批主体不是平台方，而是数据主管单位，责任链条和 ② 完全不同。

把「谁在什么时候做什么」铺开，就是下面这张角色泳道图——四类主体四条泳道，两道闸门竖线把流程切成三段：

<div style="max-width:720px;margin:24px auto;">
<svg viewBox="0 0 1240 600" width="100%" role="img" aria-label="智能体运营中心角色泳道图：四类主体、六环节、双闸门" font-family="var(--vp-font-family-base)">
  <defs>
    <marker id="arrS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#5F6368"/>
    </marker>
    <marker id="arrSD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#80868b"/>
    </marker>
  </defs>

  <!-- 泳道底色 -->
  <rect x="10" y="40" width="1220" height="120" rx="12" fill="#F4F8FE"/>
  <rect x="10" y="170" width="1220" height="120" rx="12" fill="#FFFBF0"/>
  <rect x="10" y="300" width="1220" height="120" rx="12" fill="#FBF5FE"/>
  <rect x="10" y="430" width="1220" height="120" rx="12" fill="#F3FAF5"/>

  <!-- 泳道标签 -->
  <text x="78" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#1A73E8">生产者</text>
  <text x="78" y="116" text-anchor="middle" font-size="13.5" fill="#3c4043">地市开发者</text>
  <text x="78" y="224" text-anchor="middle" font-size="18" font-weight="700" fill="#E8710A">平台运营方</text>
  <text x="78" y="246" text-anchor="middle" font-size="13.5" fill="#3c4043">省厅 / 运营团队</text>
  <text x="78" y="354" text-anchor="middle" font-size="18" font-weight="700" fill="#9333EA">数据主管方</text>
  <text x="78" y="376" text-anchor="middle" font-size="13.5" fill="#3c4043">数据主管单位</text>
  <text x="78" y="484" text-anchor="middle" font-size="18" font-weight="700" fill="#188038">消费省</text>
  <text x="78" y="506" text-anchor="middle" font-size="13.5" fill="#3c4043">使用方运维</text>

  <!-- 版本迭代回路（顶部虚线） -->
  <path d="M1140,196 V24 H240 V64" fill="none" stroke="#80868b" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#arrSD)"/>
  <text x="690" y="16" text-anchor="middle" font-size="15" fill="#3c4043">版本迭代回路：大版本重审 · 小版本增量审</text>

  <!-- 主流转箭头 -->
  <line x1="318" y1="120" x2="344" y2="192" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arrS)"/>
  <line x1="502" y1="230" x2="518" y2="230" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arrS)"/>
  <line x1="676" y1="254" x2="702" y2="322" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arrS)"/>
  <line x1="856" y1="384" x2="884" y2="452" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arrS)"/>
  <line x1="1036" y1="456" x2="1110" y2="268" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arrS)"/>

  <!-- 闸门竖线 -->
  <line x1="330" y1="46" x2="330" y2="544" stroke="#E8710A" stroke-width="1.6" stroke-dasharray="6 5"/>
  <line x1="690" y1="46" x2="690" y2="544" stroke="#9333EA" stroke-width="1.6" stroke-dasharray="6 5"/>
  <text x="330" y="582" text-anchor="middle" font-size="15" font-weight="600" fill="#E8710A">🛡️ 闸门一 · 包能不能进市场</text>
  <text x="690" y="582" text-anchor="middle" font-size="15" font-weight="600" fill="#9333EA">📋 闸门二 · 数据能不能给</text>

  <!-- 环节方块 -->
  <rect x="160" y="68" width="160" height="64" rx="10" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.5"/>
  <text x="240" y="95" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">① 开发打包</text>
  <text x="240" y="116" text-anchor="middle" font-size="13" fill="#3c4043">技能+工具+Schema</text>

  <rect x="340" y="198" width="160" height="64" rx="10" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="420" y="225" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">② 上架审核</text>
  <text x="420" y="246" text-anchor="middle" font-size="13" fill="#3c4043">安全扫描·权限审查</text>

  <rect x="520" y="198" width="160" height="64" rx="10" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="600" y="225" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">③ 市场中台</text>
  <text x="600" y="246" text-anchor="middle" font-size="13" fill="#3c4043">注册·版本·检索·评价</text>

  <rect x="700" y="328" width="160" height="64" rx="10" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.5"/>
  <text x="780" y="355" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">④ 申请审批</text>
  <text x="780" y="376" text-anchor="middle" font-size="13" fill="#3c4043">数据边界校验·责任确认</text>

  <rect x="880" y="458" width="160" height="64" rx="10" fill="#E6F4EA" stroke="#188038" stroke-width="1.5"/>
  <text x="960" y="485" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">⑤ 下发部署</text>
  <text x="960" y="506" text-anchor="middle" font-size="13" fill="#3c4043">本省环境·灰度发布</text>

  <rect x="1060" y="198" width="160" height="64" rx="10" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="1140" y="225" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">⑥ 运行管控</text>
  <text x="1140" y="246" text-anchor="middle" font-size="13" fill="#3c4043">计量·监控·熔断·审计</text>
</svg>
</div>

读法提示：方块落在哪条泳道，这件事就归谁负责——**⑥ 运行管控落在平台方泳道**，说明计量审计是平台的持续职责，数据则来自各省运行环境；两道闸门竖线之间的③是「市场内」，左侧是「供给侧」，右侧两道闸门之外才是「生产环境」。

**虚线回路与 ⑥ 的特殊性。** 回路（⑥ → ①）是生态的「心率」：没有它，市场就是一锤子买卖，版本停在 1.0，生态一年内死掉。注意回路直接回到 ① 跳过了 ②——这隐含一个必须明确的规则：**大版本（工具清单 / 数据需求变化）必须重走上架审核，小版本（提示词调优）走增量审核**，否则要么升级通道堵死，要么有人用「小版本」偷渡权限变更。另外，⑥ 是图上唯一没有出箭头的环节（回路除外）——它不是流程的一步，而是覆盖智能体整个运行期的持续状态，计量、监控、熔断、审计是一直亮着的仪表。

**图上看不到的三个隐藏维度**，落地时必须补齐：

1. **时间维度**：每个闸门的 SLA 决定生态体验——上架审核 3 天还是 3 周，直接决定地市上架意愿（互联网参照系：App Store 审核中位数 24-48 小时）
2. **角色泳道**：四类主体（生产者 / 平台方 / 消费者 / 数据主管方）在各环节的交互关系，实施阶段建议补画泳道图
3. **状态机**：一个智能体包的真实状态迁移是「草稿 → 审核中 → 已上架 → 灰度中 → 全量 → 已下线 / 已驳回」——流程图管流转，状态机管异常分支（驳回、熔断、下线），两者互补

状态机展开如下——实线是主流程，虚线是必须提前设计的异常与迭代分支：

<div style="max-width:720px;margin:24px auto;">
<svg viewBox="0 0 1240 430" width="100%" role="img" aria-label="智能体包状态机：主流程与异常分支" font-family="var(--vp-font-family-base)">
  <defs>
    <marker id="arrM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#5F6368"/>
    </marker>
    <marker id="arrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#E8710A"/>
    </marker>
    <marker id="arrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#80868b"/>
    </marker>
  </defs>

  <!-- 版本迭代（顶部虚线回路） -->
  <path d="M940,126 V52 H340 V124" fill="none" stroke="#80868b" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#arrG)"/>
  <text x="640" y="40" text-anchor="middle" font-size="14" fill="#3c4043">版本迭代：大版本重走审核 · 小版本增量审核</text>

  <!-- 主流程箭头与标签（标签在方框上方留白区） -->
  <line x1="217" y1="158" x2="261" y2="158" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arrM)"/>
  <line x1="417" y1="158" x2="461" y2="158" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arrM)"/>
  <line x1="617" y1="158" x2="661" y2="158" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arrM)"/>
  <line x1="817" y1="158" x2="861" y2="158" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arrM)"/>
  <line x1="1017" y1="158" x2="1061" y2="158" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arrM)"/>
  <text x="239" y="118" text-anchor="middle" font-size="13" fill="#3c4043">提交审核</text>
  <text x="439" y="118" text-anchor="middle" font-size="13" fill="#3c4043">审核通过</text>
  <text x="639" y="118" text-anchor="middle" font-size="13" fill="#3c4043">获批·灰度</text>
  <text x="839" y="118" text-anchor="middle" font-size="13" fill="#3c4043">验收·全量</text>
  <text x="1039" y="118" text-anchor="middle" font-size="13" fill="#3c4043">下架/强审</text>

  <!-- 状态方块 -->
  <rect x="65" y="130" width="150" height="56" rx="10" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.3"/>
  <text x="140" y="154" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">草稿</text>
  <text x="140" y="173" text-anchor="middle" font-size="12.5" fill="#3c4043">本地开发打包</text>

  <rect x="265" y="130" width="150" height="56" rx="10" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="340" y="154" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">审核中</text>
  <text x="340" y="173" text-anchor="middle" font-size="12.5" fill="#3c4043">安全扫描+人工复核</text>

  <rect x="465" y="130" width="150" height="56" rx="10" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.5"/>
  <text x="540" y="154" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">已上架</text>
  <text x="540" y="173" text-anchor="middle" font-size="12.5" fill="#3c4043">市场可见·可申请</text>

  <rect x="665" y="130" width="150" height="56" rx="10" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.5"/>
  <text x="740" y="154" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">灰度中</text>
  <text x="740" y="173" text-anchor="middle" font-size="12.5" fill="#3c4043">小范围试用验证</text>

  <rect x="865" y="130" width="150" height="56" rx="10" fill="#E6F4EA" stroke="#188038" stroke-width="1.5"/>
  <text x="940" y="154" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">全量运行</text>
  <text x="940" y="173" text-anchor="middle" font-size="12.5" fill="#3c4043">正式服务·计量审计</text>

  <rect x="1065" y="130" width="150" height="56" rx="10" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.3"/>
  <text x="1140" y="154" text-anchor="middle" font-size="17" font-weight="600" fill="#1a1a1a">已下线</text>
  <text x="1140" y="173" text-anchor="middle" font-size="12.5" fill="#3c4043">停止服务·留档</text>

  <!-- 异常分支（橙色虚线，标签在线条下方留白区） -->
  <path d="M340,188 V248 H142 V192" fill="none" stroke="#E8710A" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#arrO)"/>
  <text x="241" y="272" text-anchor="middle" font-size="13.5" fill="#E8710A">审核驳回·回炉修改</text>

  <path d="M740,188 V298 H542 V192" fill="none" stroke="#E8710A" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#arrO)"/>
  <text x="641" y="322" text-anchor="middle" font-size="13.5" fill="#E8710A">灰度异常·回退上架</text>

  <path d="M940,188 V348 H742 V192" fill="none" stroke="#E8710A" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#arrO)"/>
  <text x="841" y="372" text-anchor="middle" font-size="13.5" fill="#E8710A">运行熔断·降级灰度</text>

  <!-- 图例 -->
  <line x1="70" y1="404" x2="110" y2="404" stroke="#5F6368" stroke-width="1.8"/>
  <text x="118" y="408" font-size="13" fill="#3c4043">主流程</text>
  <line x1="190" y1="404" x2="230" y2="404" stroke="#E8710A" stroke-width="1.6" stroke-dasharray="5 4"/>
  <text x="238" y="408" font-size="13" fill="#3c4043">异常回退</text>
  <line x1="330" y1="404" x2="370" y2="404" stroke="#80868b" stroke-width="1.6" stroke-dasharray="5 4"/>
  <text x="378" y="408" font-size="13" fill="#3c4043">版本迭代</text>
</svg>
</div>

一句话总结这张图：**蛇形拓扑分供给与消费、双色闸门卡安全与数据、虚线回路保生态活性**。② 是应用商店就有的，④ 才是这套设计真正的灵魂。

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

这套设计有没有开源世界的对应物？下一篇拿 openJiuwen AgentOS 的 24 个仓库做一次走读检验——它的「五类资产 + 生命周期」模型和本篇的运营中心设计能互相印证多少，实测见分晓。

**下一篇：[《openJiuwen AgentOS：仓库走读与部署预演》](./08-openjiuwen-agentos)**。

## 参考来源

- [DeerFlow 官方仓库（GitHub）](https://github.com/bytedance/deer-flow)
- [SuperMap 地理空间 AI 技术体系与 SkillHub（超图官网）](https://www.supermap.com/zh-cn/a/product/gis-tec-4-2026.html)
- [自然资源部、国家发改委《关于"人工智能+自然资源"的实施意见》报道（IT之家）](https://www.ithome.com/1/025/575.htm)
