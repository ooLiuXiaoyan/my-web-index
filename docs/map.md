---
title: 智能体基础设施架构：全站知识地图
status: 已发布
source: infrastructure-architecture.md
---

# 智能体基础设施架构：一张分层地图

<span class="badge badge-done">已发布</span>

> 🔄 本文于 2026-12-02 重写。旧版是典型的「技术货架」——把 Docker、K8s、Kafka、Claude 一股脑往上堆，看似全面实则没有一句决策。重写后只回答一个问题：**一个智能体系统自下而上六层，每层真正要解决的问题是什么，我们实战里怎么选的。**

## 整体架构概览

![智能体基础设施六层架构图：自下而上依次为基础设施层、平台软件层、AI/大模型层、服务层、接入层、应用层](./assets/overall-architecture.svg)

这张图别当清单背，当**地图**用：每一层对应一个必须回答的问题，每个问题在本站都有一篇（或一个系列）的实战展开。

## 🔷 基础设施层：机器从哪来？

**核心问题**：算力、网络、容器环境从哪来——以及更根本的，**数据能不能出域**。

**实战取舍**（详见[政务一张图选型评估](/series/agent-harness/06-gov-one-map-portal)）：

- 政务外网是个物理事实：**够不到公网 API**。所以模型私有化不是「合规偏好」，是唯一解——Qwen / DeepSeek 本地部署
- 信创适配（鲲鹏/昇腾 + 国产 OS）必须在 POC 阶段就验证 Python / Node / Docker 技术栈，别等上线前踩坑
- 涉密红线：政务外网 ≠ 涉密网，底图数据必须经脱密处理才能进系统，数据分级分类的工序省不掉

## 🟢 平台软件层：数据放哪、服务怎么跑？

**核心问题**：结构化和非结构化数据怎么存，应用怎么发布运维。

**实战取舍**（详见[知识库实战手记](/series/knowledge-base/02-my-practice)）：

- PostgreSQL 走得很远：关系数据、全文检索、甚至向量（pgvector）都能扛，中小规模别急着上专用组件
- 涉密内网私有化时，Dify 一套 Docker Compose 就能落地，比想象中轻
- **反面教训**：Kafka、Istio 这类重型中间件，在千级用户的门户里基本是过度设计——先把单体跑顺，痛了再拆

## 🟡 AI/大模型层：大脑选谁？

**核心问题**：模型私有化还是调 API、推理怎么加速、知识怎么增强。

**实战取舍**：

- 政务场景答案被约束锁死：私有化 Qwen / DeepSeek，剩下的问题是推理资源规划，不是选型纠结
- 向量库别迷信专用产品：pgvector 在我们的政策 RAG 里完全够用（见[政策法规 RAG](/series/knowledge-base/08-gov-policy-rag)）
- 真正的硬骨头不在模型层本身：自然语言 → 空间查询（Text2GeoSQL）、行业语义层和指标体系，才是「一张图问答」准确率的生死线

## 🟣 服务层：能力怎么组织？

**核心问题**：Agent 编排框架选哪条路线，工具生态怎么接。

**实战取舍**（详见 [Agent Harness 系列](/series/agent-harness/)）：

- 长程复杂任务（多步调研、分析报告）→ Harness 路线：[DeerFlow 深度解析](/series/agent-harness/02-deerflow)、[DeepSeek Harness 拆解](/series/agent-harness/03-deepseek-harness)
- 问答 / RAG 为主 → Dify 这类应用平台更省力
- 四条路线对比的结论：**选型关键往往不是框架，而是底座**（GIS 项目看 GIS 平台，纯问答看 RAG 平台）
- 框架自带的聊天 UI ≠ 产品 UI：地图联动的门户前端必须自研，这笔工作量别漏算

## 🟠 接入层：用户从哪来？

**核心问题**：谁在用、怎么进、怎么管。

**实战取舍**：

- 政务外网门户是**千级实名用户**，不是百万级公众：限流、CDN 这些互联网标配在这里权重很低
- 权重高的是**审计**：等保三级 + 密评是政务系统标配，日志审计与密码应用在架构设计期就要预留，后补代价大
- 多端接入在政务场景会自然收敛：Web 门户为主，政务微信/移动端为辅，别为「全渠道」过度设计

## 🔴 应用层：智能体怎么流通？

**核心问题**：从「做一个智能体」到「运营一个生态」。

**实战取舍**（详见[智能体运营中心设计](/series/agent-harness/07-agent-ops-center)）：

- 当需求变成「各地市自行上架、跨省申请使用」，系统要回答的问题完全变了：谁可以上架？要不要审？版本升级怎么感知？用量怎么计量？
- 第一原则：**智能体移动，数据不动**——共享的是智能体定义（技能包/工作流/提示词），不是数据。这条红线决定运营中心的全部设计
- 成熟范式可以借鉴：应用商店（审核上架）+ 包管理（版本依赖）+ API 网关（计量限流）

## 我们踩过的坑

1. **别先画货架图再选型**。从场景倒推约束，让约束替你排除选项——本文旧版就是反面教材
2. **涉密红线决定一切架构**。先搞清楚数据边界，再谈技术方案
3. **中间件焦虑要不得**。千级用户的系统，单体 + PostgreSQL 能跑很远
4. **框架 UI ≠ 产品 UI**。面向最终用户的交互层基本都要自研
5. **图是地图不是终点**。每一层都值得钻进去，钻进去的地方都写成了系列文章

## 继续阅读

<div class="series-toc">
<a class="toc-card" href="/series/agent-harness/">
  <div class="toc-order">系列</div>
  <div class="toc-title">🧩 Agent Harness 研究</div>
  <div class="toc-desc">服务层的两条路线：DeerFlow / DeepSeek Harness 拆解，政务一张图选型实战，智能体运营中心设计。</div>
</a>
<a class="toc-card" href="/series/knowledge-base/">
  <div class="toc-order">系列</div>
  <div class="toc-title">📚 知识库实战</div>
  <div class="toc-desc">平台软件层与模型层的纵深：从 SaaS 验证到涉密内网私有化，政策 RAG 双通道实践。</div>
</a>
<a class="toc-card" href="/series/desktop-ai/">
  <div class="toc-order">系列</div>
  <div class="toc-title">🖥️ AI 桌面办公助手</div>
  <div class="toc-desc">应用层的产品化视角：从 Chat 到 Agent，能力边界、WorkBuddy 产品观察与安全隐私。</div>
</a>
</div>
