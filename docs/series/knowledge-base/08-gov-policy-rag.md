---
title: 08 · 政策法规知识库 RAG：一张图门户的知识底座实践
status: 已发布
---

# 政策法规知识库 RAG：一张图门户的知识底座实践

<span class="badge badge-done">已发布</span> <span class="badge badge-wip">定期刷新</span>

> 📅 信息截至 2026 年 11 月，承接 [Agent Harness 系列第 06 篇](../agent-harness/06-gov-one-map-portal)的政务一张图门户方案，展开其中「政策知识库 RAG」这条线的设计与实践要点。

一张图门户的智能问答其实是**双通道**的：「这块地能建厂房吗」要调空间服务算管控规则，「设施农用地备案要什么材料」要查政策法规。前者走 MCP 空间工具，后者就是本篇的主角——**政策法规知识库 RAG**。政务场景的知识库和一般企业知识库长得不太一样，坑也更深。

## 政务知识库的三个特殊性

| 特殊性 | 意味着什么 |
| --- | --- |
| **权威性**：红头文件有文号、效力层级、发文机关 | 回答必须**条款级可溯源**，「大概是这么规定的」在政务场景等于事故 |
| **时效性**：法规会修订、废止、被新规替代 | 检索到已废止文件还引用，比答不上来更糟——效力状态是一等公民元数据 |
| **数据边界**：涉密与非密分级 | 知识库本身也要分级，脱密处理过的才能进政务外网库（联动[第 06 篇](../agent-harness/06-gov-one-map-portal)的约束） |

## 语料治理：按条款切，不按字数切

政策法规是天然结构化文本（章 / 节 / 条 / 款 / 项），**切分策略要服从法条结构**：

- **以「条」为基本切分单元**，保留完整语义；过长的条按款再拆，并在每个分片头部注入上下文路径（文件名 + 章 + 条号），解决分片丢失语境的老问题（通用切分策略见[第 07 篇](./07-quality-engineering)）
- **元数据必须齐全**：文号、发文机关、效力层级（法律/行政法规/部门规章/地方性文件）、发布与施行日期、**效力状态（有效/已修订/已废止）**、适用行政区
- **新旧法规建关联**：修订关系、替代关系建成图谱边，检索到旧规时主动提示新规

## 检索与回答设计

**检索侧**：

- 混合检索（向量 + 关键词）是底线——文号、条款号、专有名词（「耕地占补平衡」）靠关键词精确命中，语义问法靠向量
- **元数据过滤前置**：按行政区、效力层级、效力状态过滤掉不适用分片再排序；已废止文件默认不进候选，除非用户明确问历史沿革
- 重排（Rerank）之后宁缺毋滥：置信度不足就触发拒答，而不是硬答

**生成侧**（政务回答的三条纪律）：

1. **引用条款原文**：回答里直接给出条款原文 + 出处（文件名 + 条号），不改写法条表述
2. **效力提示**：引用文件临近修订或有替代新规时主动标注
3. **库外拒答**：知识库没有依据的问题，明确说「现行库内未见相关规定」并给出咨询渠道——政务问答的「不知道」是功能不是缺陷

## 与空间通道的协同

门户里 Agent 是双通道的编排者：

<div style="max-width:640px;margin:24px auto;">
<svg viewBox="0 0 630 370" width="100%" role="img" aria-label="一张图门户双通道问答架构" font-family="var(--vp-font-family-base)">
  <defs>
    <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#5F6368"/>
    </marker>
  </defs>

  <line x1="315" y1="76" x2="315" y2="104" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="280" y1="166" x2="150" y2="194" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="350" y1="166" x2="500" y2="194" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="190" y1="256" x2="272" y2="284" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>
  <line x1="460" y1="256" x2="378" y2="284" stroke="#5F6368" stroke-width="1.8" marker-end="url(#arr)"/>

  <rect x="225" y="22" width="180" height="54" rx="10" fill="#E8F0FE" stroke="#1A73E8" stroke-width="1.5"/>
  <text x="315" y="45" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">💬 用户问题</text>
  <text x="315" y="64" text-anchor="middle" font-size="12" fill="#3c4043">政策类 / 空间类 / 混合</text>

  <rect x="225" y="110" width="180" height="54" rx="10" fill="#F3E8FD" stroke="#9333EA" stroke-width="1.5"/>
  <text x="315" y="133" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🧠 Agent 意图分流</text>
  <text x="315" y="152" text-anchor="middle" font-size="12" fill="#3c4043">可两通道并行</text>

  <rect x="40" y="200" width="180" height="54" rx="10" fill="#E6F4EA" stroke="#188038" stroke-width="1.5"/>
  <text x="130" y="223" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">📚 政策通道 · RAG</text>
  <text x="130" y="242" text-anchor="middle" font-size="12" fill="#3c4043">条款切分 · 混合检索 · 引用</text>

  <rect x="430" y="200" width="180" height="54" rx="10" fill="#F1F3F4" stroke="#5F6368" stroke-width="1.2"/>
  <text x="520" y="223" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">🗺️ 空间通道 · MCP</text>
  <text x="520" y="242" text-anchor="middle" font-size="12" fill="#3c4043">GeoSQL · GIS 服务调用</text>

  <rect x="225" y="290" width="180" height="54" rx="10" fill="#FEF7E0" stroke="#E8710A" stroke-width="1.5"/>
  <text x="315" y="313" text-anchor="middle" font-size="15" font-weight="600" fill="#1a1a1a">📄 带引用的回答</text>
  <text x="315" y="332" text-anchor="middle" font-size="12" fill="#3c4043">条款出处 · 效力提示 · 图斑联动</text>
</svg>
</div>

复杂问题往往两通道都要走：「这块地能不能做设施农用地」= 空间通道算出地类与管控规则 + 政策通道检索设施农用地的适用条款，Agent 汇总成带条款出处和图斑定位的回答。这也是为什么门户编排层需要 Harness 而非纯 RAG 平台（选型详见[第 06 篇](../agent-harness/06-gov-one-map-portal)）。

## 质量工程：评测集先行

政务知识库上线前，用评测集说话（方法论见[第 07 篇](./07-quality-engineering)）：

- 按业务科室收集 **100+ 真实高频问题**，标注标准答案与应引用条款，作为回归评测集
- 三类指标分开看：**召回命中率**（该查到的查到没）、**引用准确率**（条款出处对不对）、**拒答正确率**（库外问题有没有硬答）
- 上线后「未命中查询复盘」周会制度：badcase 归类到语料缺口、切分问题还是检索问题，分别闭环

## 落地清单

1. 语料盘点与分级：非密政策法规入库，效力状态元数据补齐
2. 条款级切分 + 上下文路径注入，建修订/替代关联
3. 混合检索 + 元数据前置过滤 + Rerank + 拒答阈值
4. 回答模板固化三条纪律（原文引用 / 效力提示 / 库外拒答）
5. 评测集回归通过后灰度上线，badcase 周会复盘

## 小结

政务 RAG 和企业 RAG 的技术栈相同，但**评价标准完全不同**：企业知识库答错了是体验问题，政务知识库答错了是责任问题。所以这一篇的关键词不是「更聪明的模型」，而是**条款级溯源、效力状态管理、库外拒答**——把「说得对、引得出、认得怂」做到位，知识底座才算立住。

**系列回顾**：RAG 基础四步 → [第 01 篇](./01-from-storage-to-execution)；切分与检索工程化 → [第 07 篇](./07-quality-engineering)；门户整体架构 → [Agent Harness 第 06 篇](../agent-harness/06-gov-one-map-portal)。
