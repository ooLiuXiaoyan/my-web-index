<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useRoute } from 'vitepress'
import { nextTick, onMounted, watch } from 'vue'
import { refreshVisitorCounts } from './visitor'
import BookmarkPanel from './BookmarkPanel.vue'
import ThemeBg from './ThemeBg.vue'
import LoginGate from './LoginGate.vue'
import FabDock from './FabDock.vue'
import ShareEntry from './ShareEntry.vue'
import { bmInit, highlightPage } from './bookmarks'

const { Layout } = DefaultTheme
const route = useRoute()

onMounted(() => {
  refreshVisitorCounts()
  bmInit()
  nextTick(() => highlightPage(route.path))
})

// SPA 路由切换时刷新计数（每页 PV）并重绘书签高亮
watch(
  () => route.path,
  async (p) => {
    refreshVisitorCounts()
    await nextTick()
    setTimeout(() => highlightPage(p), 50)
  },
)
</script>

<template>
  <Layout>
    <!-- 每篇文章的阅读量，显示在文档底部「上一篇/下一篇」上方 -->
    <template #doc-footer-before>
      <div class="page-pv">👁 本文阅读量 <b id="v_page_pv">·</b> 次</div>
    </template>

    <!-- 首页：分享专栏入口（仅本地显示，线上 /share/ 404 自动隐藏） -->
    <template #home-features-after>
      <ShareEntry />
    </template>

    <!-- 全站页脚：总访客 / 总访问（版权行由 themeConfig.footer 输出） -->
    <template #layout-bottom>
      <footer class="site-stats">
        <span>👣 总访客 <b id="v_site_uv">·</b> 人</span>
        <span class="sep">·</span>
        <span>📖 总访问 <b id="v_site_pv">·</b> 次</span>
      </footer>
    </template>
  </Layout>

  <!-- 书签标注系统：悬浮球 + 抽屉面板 + 选文标注 -->
  <BookmarkPanel />

  <!-- 古风背景主题切换器 -->
  <ThemeBg />

  <!-- 登录门禁 -->
  <LoginGate />
  <FabDock />
</template>
