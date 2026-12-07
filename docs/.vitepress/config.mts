import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

// 系列专栏注册表：新增系列时在这里补充导航与侧边栏
const seriesNav = [
  { text: '🧩 Agent Harness 研究', link: '/series/agent-harness/' },
  { text: '📚 AI 知识库实战', link: '/series/knowledge-base/' },
  { text: '🖥️ AI 桌面办公助手', link: '/series/desktop-ai/' },
  { text: '💡 AI 通识图谱', link: '/series/ai-general/' },
  { text: '🛠️ 工具实战', link: '/series/tools/' },
]

export default withMermaid(defineConfig({
  title: '南仔的 AI 实验室',
  description: '把快速迭代的 AI 技术，沉淀成体系化的系列专栏',
  lang: 'zh-CN',
  cleanUrls: true,
  lastUpdated: true,
  // 输出到项目根 dist/（根目录 .gitignore 已覆盖），避免 .vitepress 内残留损坏目录
  outDir: '../dist',

  // dev 模式下 fastdom（mermaid 间接依赖，CJS）需要强制预打包，
  // 否则浏览器报 "does not provide an export named 'default'"
  vite: {
    optimizeDeps: {
      include: ['mermaid', 'fastdom'],
    },
  },

  head: [
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
  ],

  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '系列专栏', items: seriesNav },
      { text: '🗺️ 博客地图', link: '/map' },
      { text: '更新日志', link: '/changelog' },
      { text: '关于', link: '/about' },
    ],

    sidebar: {
      '/series/ai-general/': [
        {
          text: '💡 AI 通识图谱',
          items: [
            { text: '系列导览', link: '/series/ai-general/' },
            { text: '01 · AI 新概念速览', link: '/series/ai-general/01-terms' },
            { text: '02 · AI 厂商全景', link: '/series/ai-general/02-vendors' },
            { text: '03 · Google 产品图谱', link: '/series/ai-general/03-google' },
            { text: '04 · MCP 协议详解', link: '/series/ai-general/04-mcp' },
          ],
        },
      ],
      '/series/tools/': [
        {
          text: '🛠️ 工具实战',
          items: [
            { text: '系列导览', link: '/series/tools/' },
            { text: '01 · 如何使用 OpenClaw', link: '/series/tools/01-openclaw-use' },
            { text: '02 · OpenClaw 部署指南', link: '/series/tools/02-openclaw-deploy' },
            { text: '03 · 飞书妙搭部署 OpenClaw', link: '/series/tools/03-openclaw-feishu' },
            { text: '04 · Hermes 安装指南', link: '/series/tools/04-hermes-install' },
            { text: '05 · Hermes 使用指南', link: '/series/tools/05-hermes-usage' },
          ],
        },
      ],
      '/series/desktop-ai/': [
        {
          text: '🖥️ AI 桌面办公助手',
          items: [
            { text: '系列导览', link: '/series/desktop-ai/' },
            { text: '01 · 从聊天框到桌面 Agent', link: '/series/desktop-ai/01-from-chat-to-agent' },
            { text: '02 · 主流产品全景横评', link: '/series/desktop-ai/02-landscape' },
            { text: '03 · 核心能力拆解', link: '/series/desktop-ai/03-capabilities' },
            { text: '04 · 同一任务实测', link: '/series/desktop-ai/04-hands-on-test' },
            { text: '05 · WorkBuddy 深度体验', link: '/series/desktop-ai/05-workbuddy' },
            { text: '06 · Computer Use 原理', link: '/series/desktop-ai/06-computer-use' },
            { text: '07 · 安全与隐私边界', link: '/series/desktop-ai/07-security-privacy' },
            { text: '08 · 搭建自己的桌面工作流', link: '/series/desktop-ai/08-diy-workflow' },
          ],
        },
      ],
      '/series/agent-harness/': [
        {
          text: '🧩 Agent Harness 研究',
          items: [
            { text: '系列导览', link: '/series/agent-harness/' },
            { text: '01 · 什么是 Harness', link: '/series/agent-harness/01-what-is-harness' },
            { text: '02 · DeerFlow 2.0 深度解析', link: '/series/agent-harness/02-deerflow' },
            { text: '03 · DeepSeek Harness 深度解析', link: '/series/agent-harness/03-deepseek-harness' },
            { text: '04 · 两条路线之争', link: '/series/agent-harness/04-two-philosophies' },
            { text: '05 · Harness 设计的关键取舍', link: '/series/agent-harness/05-design-tradeoffs' },
            { text: '番外 · Dify：平台类 Harness 透视', link: '/series/agent-harness/05b-dify-platform-harness' },
            { text: '06 · 政务一张图门户选型评估', link: '/series/agent-harness/06-gov-one-map-portal' },
            { text: '07 · 智能体运营中心设计', link: '/series/agent-harness/07-agent-ops-center' },
            { text: '08 · openJiuwen AgentOS 实测', link: '/series/agent-harness/08-openjiuwen-agentos' },
          ],
        },
      ],
      '/series/knowledge-base/': [
        {
          text: '📚 AI 知识库实战',
          items: [
            { text: '系列导览', link: '/series/knowledge-base/' },
            { text: '01 · 从存起来到用起来', link: '/series/knowledge-base/01-from-storage-to-execution' },
            { text: '02 · 我的知识库实战手记', link: '/series/knowledge-base/02-my-practice' },
            { text: '03 · ima 深度', link: '/series/knowledge-base/03-ima' },
            { text: '04 · Dify 深度', link: '/series/knowledge-base/04-dify' },
            { text: '05 · Coze 深度', link: '/series/knowledge-base/05-coze' },
            { text: '06 · 横评与选型', link: '/series/knowledge-base/06-landscape' },
            { text: '07 · 知识库质量工程', link: '/series/knowledge-base/07-quality-engineering' },
            { text: '08 · 政策法规 RAG 一张图实践', link: '/series/knowledge-base/08-gov-policy-rag' },
          ],
        },
      ],
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
          modal: {
            displayDetails: '显示详细列表',
            resetButtonTitle: '重置搜索',
            backButtonTitle: '关闭搜索',
            noResultsText: '没有找到结果',
            footer: { selectText: '选择', selectKeyAriaLabel: '输入', navigateText: '导航', navigateUpKeyAriaLabel: '上箭头', navigateDownKeyAriaLabel: '下箭头', closeText: '关闭', closeKeyAriaLabel: 'Esc' },
          },
        },
      },
    },

    outline: { level: [2, 3], label: '本页目录' },
    lastUpdated: { text: '最后更新' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    darkModeSwitchLabel: '外观',

    editLink: {
      pattern: 'https://github.com/ooLiuXiaoyan/my-web-index/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/ooLiuXiaoyan/my-web-index' },
    ],

    footer: {
      message: '基于 VitePress 构建 · 内容持续迭代中',
      copyright: '© 2024-2026 南仔 · aigo.qizhentech.cn',
    },
  },
}))
