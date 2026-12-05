# 🛠️ 工具实战

开源 Harness 的上手实录：OpenClaw 与 Hermes，从安装部署到真实业务落地。按「Agent = Model + Harness」的定义（见 [Agent Harness 系列第 01 篇](../agent-harness/01-what-is-harness)），OpenClaw 是完整的 Harness（Gateway 中枢 + 渠道 + 技能生态），Hermes 是 Harness 构造器（跨平台组件装配）——只是它们成名时这个词还没流行。不讲故事，只记录能复现的操作路径和踩过的坑。

## 📚 系列大纲

<div class="series-toc">
<a class="toc-card" href="./01-openclaw-use">
  <div class="toc-order">第 01 篇 · <span class="badge badge-done">已发布</span></div>
  <div class="toc-title">如何使用 OpenClaw</div>
  <div class="toc-desc">代码开发 / 运维 DevOps / 团队协作 / 语料库建设 / 业务应用五大场景 + 实战案例。</div>
</a>
<a class="toc-card" href="./02-openclaw-deploy">
  <div class="toc-order">第 02 篇 · <span class="badge badge-done">已发布</span></div>
  <div class="toc-title">OpenClaw 部署指南</div>
  <div class="toc-desc">自托管与托管两条部署路径，环境准备、配置要点与验收清单。</div>
</a>
<a class="toc-card" href="./03-openclaw-feishu">
  <div class="toc-order">第 03 篇 · <span class="badge badge-done">已发布</span></div>
  <div class="toc-title">飞书妙搭部署 OpenClaw</div>
  <div class="toc-desc">免运维的托管姿势：飞书妙搭平台部署全流程与数据规则核对。</div>
</a>
<a class="toc-card" href="./04-hermes-install">
  <div class="toc-order">第 04 篇 · <span class="badge badge-done">已发布</span></div>
  <div class="toc-title">Hermes 安装指南</div>
  <div class="toc-desc">macOS / Windows / WSL2 / Linux 全平台安装教程，含 WSL 网络代理 7 问排查清单。</div>
</a>
<a class="toc-card" href="./05-hermes-usage">
  <div class="toc-order">第 05 篇 · <span class="badge badge-done">已发布</span></div>
  <div class="toc-title">Hermes 使用指南</div>
  <div class="toc-desc">多模型接入、场景化智能体配置与行业实战场景。</div>
</a>
</div>

> ✅ 本专栏由原「OpenClaw 实战」「Hermes 框架」两个专栏合并而来（2026-12-03）。两个框架的设计哲学对照，推荐阅读 [Agent Harness 第 04 篇：两条路线之争](../agent-harness/04-two-philosophies)。
