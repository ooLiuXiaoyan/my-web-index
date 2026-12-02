<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useRoute } from 'vitepress'
import { onMounted, watch } from 'vue'
import { refreshVisitorCounts } from './visitor'

const { Layout } = DefaultTheme
const route = useRoute()

onMounted(() => {
  refreshVisitorCounts()
})

// SPA 路由切换时刷新计数（每页 PV）
watch(
  () => route.path,
  () => {
    refreshVisitorCounts()
  },
)
</script>

<template>
  <Layout>
    <!-- 每篇文章的阅读量，显示在文档底部「上一篇/下一篇」上方 -->
    <template #doc-footer-before>
      <div class="page-pv">👁 本文阅读量 <b id="v_page_pv">·</b> 次</div>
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
</template>
