---
title: 08 · openJiuwen AgentOS 实测
status: 已发布
---

# openJiuwen AgentOS：仓库走读与部署预演

<span class="badge badge-done">已发布</span> <span class="badge badge-wip">待实机验证</span>

> 📅 信息截至 2026 年 12 月 2 日。**诚实声明：本篇为仓库走读 + 部署预演，尚未实机部署**——我的办公机是 Windows，而 AgentOS 只支持 Linux（openEuler / Ubuntu），且安装依赖华为云 OBS 与 GitCode 拉包。文中所有结论以仓库代码、官方文档和 GitHub API 实测数据为准，并明确区分「事实」与「待验证」。

实战篇最后一篇。第 06 篇盘点市场底座时，openJiuwen AgentOS 被我标为「公开世界里最接近可自建智能体市场的开源底座，值得实测」；第 07 篇则把「注定自研」的运营中心展开成了完整设计。这篇就是检验的第一步：先把仓库翻个底朝天，搞清楚它到底是什么、热度真不真、和第 06、07 篇的政务需求与设计能不能对上，再决定要不要为它申请一台 Linux 服务器。

## 先纠正一个认知偏差

市面上的报道（包括我第 06 篇引用的量子位文章）把 openJiuwen 描述成「多智能体协同 + 自演进底座，小时级私有化部署」。翻完仓库后发现，**报道说的是产品愿景，仓库说的是工程现实**，两者之间有落差：

| 报道里的说法 | 仓库里的事实 |
| --- | --- |
| 一个企业级 AgentOS | 其实是 **24+ 个仓库组成的仓群**，`agentos-enterprise` 只是「集成交付仓」，用 Git Submodule 把各组件聚合起来一键构建部署 |
| Agentic Hub 资产流通 | Hub 是**官方托管的 SaaS**（agentichub.openjiuwen.com）；自托管对应的是 `skillhub` 等资产仓，但 `agent-store` 在 GitHub 组织里**不存在**（404） |
| 小时级私有化部署 | 部署要求 openEuler/Ubuntu + Python 3.11 + etcd 集群 + root SSH 密钥 + 华为云 OBS / GitCode 网络可达——**政务外网离线环境要额外解决拉包问题** |
| 多智能体原生 | 多智能体能力在 `jiuwenswarm`（蜂群协同），不在交付仓本体 |

这不是说项目不行，而是评估时要**对着仓库而不是对着新闻稿做判断**。

## 仓群地图：24 个仓库各管什么

openJiuwen 由华为 2012 实验室、华为云等团队联合高校企业共建，GitHub（openJiuwen-ai）与 GitCode/AtomGit（openJiuwen）双组织托管。核心仓库按职能分类：

| 层 | 仓库 | 职责 | GitHub Stars（12-02 实测） |
| --- | --- | --- | --- |
| 执行内核 | `agent-core` / `agent-core-java` | Agent 编排 SDK：模型、工具、检索、评测 | 570 |
| 企业运行 | `agent-runtime` | Agent 服务化运行、会话与生命周期管理 | — |
| 协同旗舰 | `jiuwenswarm` | 蜂群协同：声明式装配多 Agent 团队、HOTS/HITS 人机协同、自演进 | **8493** |
| 互操作 | `agent-protocol`（C++） | MCP SDK + A2A SDK + **A2X Registry**（注册中心） | — |
| 记忆 | `agent-memory` | 长期记忆：抽取、压缩、混合检索、演化（LOCOMO 准确率 85%） | — |
| 资产 | `skillhub` / `agent-plugin` / `agent-tools` | 技能托管、插件体系、工具生态 | 94 / — / — |
| 部署 | `agentos-enterprise` | 集成交付：OBS 聚合构建 + 一键集群部署 | **78** |
| 性能 | `agent-infer` / `model-router` | vLLM 推理框架、模型路由 | — |

**热度分布本身就是重要信号**：stars 高度集中在 `jiuwenswarm`（8.5k），而交付仓（78）和资产仓（94）几乎无人问津。说明社区目前在用它的「协同框架」，还没人真正在用它的「企业交付与资产流通」——这块我们是先行者，踩坑要自己填。

## Agentic Hub：和政务需求最相关的一块

五类资产的完整生命周期（创建 → 安装 → 使用 → 发布 → 再获取）是 openJiuwen 最吸引我的设计：

| 资产 | 定义 | 类比 |
| --- | --- | --- |
| 技能 Skill | 方法与流程，`SKILL.md` 为入口，可按执行经验本地演进 | 操作手册 |
| 连接器 Connector | 接入外部系统，管授权与作用域 | 数据线 |
| 插件 Plugin | 提示词 + 工具 + Rail + 技能 + MCP 的能力打包 | 装备包 |
| 专家 Expert | 带角色的能力包（角色模板，非运行实例） | 岗位说明书 |
| 专家团 Expert Team | Leader + 成员专家的协作配置 | 项目组 |

几个值得注意的实测细节：

- **技能分三类创建**：普通技能（单 Agent SOP）、团队技能（swarmskill-creator 生成角色分工）、多模态技能（从网页/视频抽取打包）——需求边界不清时系统会先反问，而不是强行选路径
- **技能自演进**：任务结束后按执行轨迹、失败信号、用户反馈生成经验记录，**不覆盖原始技能**，沉淀到本地经验文件下次读取——「越用越贴合，但不许自己改自己」，这个克制设计很工程
- **专家资产开放转换**：其他平台（如 WorkBuddy、千问办公）的专家资产可转换为 openJiuwen 专家资源——对已有资产迁移是利好
- **Hub 规模**：Agentic Hub 首页实测 256 个 Swarm Skills（开发 32 / 办公 38 / 创作 35 / 多模态 28 / 数据科研 30 / 合规法律 28 / 生活健康 55 / 金融 10）——生态刚起步，量还很小

## 对照政务需求：能映射多少

把第 06、07 篇的政务需求逐条对上：

| 政务需求 | openJiuwen 对应物 | 匹配度判断 |
| --- | --- | --- |
| 地市上架智能体 | 五类资产发布到 Hub | ⚠️ 官方 Hub 是公有 SaaS；私有化要靠自托管 `skillhub`，**是否支持私有实例间流通，待实测** |
| 省厅审批 | 技能演化的「人审入库」机制存在 | ⚠️ 资产**发布**是否有审批流，文档未见，大概率要自研 |
| 跨省申请复用 | A2X Registry 注册中心 | ⚠️ 协议层有了，跨实例联邦怎么玩，待实测 |
| 多租户隔离 | workspace + owner/member scope（仓群设计原则「核心业务对象必须有唯一 owner」） | ✅ 设计原则扎实 |
| 沙箱 | gVisor（runsc）工具沙箱 | ✅ 生产级方案，比 DeerFlow 社区版强 |
| 计量审计 | 事件可回放（PublicEvent seq 单调递增）、可观测性适配器 | ⚠️ 有原材料，计量计费界面要自研 |
| 数据不出域 | 不含模型（合规声明明示），模型自带 | ✅ 架构上天然满足 |

**初步结论：骨架对得上，血肉要自己填。** 它的「资产五分类 + 生命周期」设计是目前开源世界里和「智能体流通」语义最贴近的模型，但「地市场上架、省厅审批、跨省申请」这条政务链路没有任何一环是开箱即用的。

## 部署预演：门槛比宣传高

官方 Quick Start 看似五条命令，实际门槛清单：

```bash
# 官方单机部署流程（预演，未执行）
tar -xzf AgentOS-Server-x86_64.tgz && cd AgentOS-Server
bash deploy/install_deps.sh          # 装 bwrap/iptables/jq/fuse3
vi deploy/config.yaml                # 声明 etcd/master/ingress VIP（不可用 127.0.0.1）
ssh-keygen -t ed25519 -f /root/.ssh/agent_key   # root 直连密钥
bash deploy/agentos.sh install && bash deploy/agentos.sh init && bash deploy/agentos.sh up
bash deploy/agentos.sh status
```

对政务外网场景的四个「先想清楚」：

1. **网络依赖**：发布包在华为云 OBS，源码在 GitCode——离线环境需要先在有网环境把包和依赖全部摆渡进去，「小时级部署」的前提是网络通
2. **OS 限定**：openEuler 优先（信创友好 ✅），Ubuntu 亦可；没有 Windows 路径
3. **root 要求**：SSH 密钥走 root，等保环境下要过安全评审
4. **运维面**：etcd + workspace-storage + jiuwenbox + agent-runtime + redis + agent-gateway + jiuwenswarm 七个模块——比 Dify 的 docker-compose 重一个量级

## 实机 POC 清单（申请到 Linux 服务器后执行）

带着问题去验证，而不是装起来就算完：

1. **私有资产流通**：自托管 `skillhub` 能否脱离官方 Hub 独立运行？两个私有实例之间能否互相发布/订阅资产？——这是「地市上架、跨省申请」的生死题
2. **发布审批**：资产发布有没有钩子能挂审批流？没有的话改造量大不大？
3. **声明式装配**：用 YAML 声明一个「政策问答专家团」（Leader + 检索专家 + 审核专家），验证 jiuwenswarm 的装配与 HITS 人审
4. **MCP 互操作**：把 PostGIS 空间查询 MCP 工具接进来，验证 connector 机制
5. **离线部署全流程**：模拟政务外网，从有网环境摆渡安装包到离线环境，记录断点
6. **与 DeerFlow 分工**：jiuwenswarm 编排 + DeerFlow 执行长任务，两者能否通过 A2A/MCP 组合

## 小结

openJiuwen 是**仓群而不是产品**——报道里的「企业级 AgentOS」是愿景，仓库里的是 24 个活跃但冷热不均的组件。它的真正价值在于**资产模型设计**（五类资产 + 完整生命周期 + 人审演化），这是目前开源世界里对「智能体流通」想得最完整的一套语义；它的真正风险在于**企业交付层太冷**（交付仓 78 stars），我们可能是第一批在政务场景认真用它的人。

对项目的建议维持第 06 篇的判断并细化：**引擎层 DeerFlow、协同层关注 jiuwenswarm、资产流通语义借鉴 Agentic Hub、市场层自研**。下一步申请一台 openEuler 服务器，按上面的 POC 清单实测——测完回来更新这篇。

**系列回顾**：本篇是实战篇的收官，也是全系列的暂驻点。完整弧线——理论篇：Harness 概念（[01](./01-what-is-harness)）→ DeerFlow（[02](./02-deerflow)）→ DeepSeek Harness（[03](./03-deepseek-harness)）→ 路线对比（[04](./04-two-philosophies)）→ 设计取舍（[05](./05-design-tradeoffs)）；实战篇：政务门户选型（[06](./06-gov-one-map-portal)）→ 运营中心设计（[07](./07-agent-ops-center)）→ 本篇。等 openEuler 服务器的 POC 跑完，这个系列会带着实测数据回来。

## 参考来源

- [openJiuwen AgentOS Enterprise（GitHub）](https://github.com/openJiuwen-ai/agentos-enterprise)
- [openJiuwen 全栈拆解：Agent Core、Agent Runtime 与本体平台（xaomao）](https://xaomao.cc/index.php/archives/291/)
- [openJiuwen 发布首个开源智能体资产平台：五类资产详解（机器之心）](https://m.aitntnews.com/newDetail.html?newId=29633)
- [JiuwenSwarm 蜂群智能体架构发布（腾讯新闻）](https://news.qq.com/rain/a/20260518A05C8700)
- [openJiuwen Agentic Hub](https://agentichub.openjiuwen.com/)
- [GitHub API 实测数据（2026-12-02）：jiuwenswarm 8493 stars / agent-core 570 / skillhub 94 / agentos-enterprise 78](https://github.com/openJiuwen-ai)
