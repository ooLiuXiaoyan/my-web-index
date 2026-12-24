<script setup lang="ts">
// 分享专栏入口。
// 分享素材目录 docs/public/share/ 已入库并随站部署；
// 入口仍做运行时探测：/share/index.html 存在且含特征文本时才显示，兼容旧版本地快照。
import { onMounted, ref } from 'vue'

const visible = ref(false)

onMounted(async () => {
  try {
    const r = await fetch('/share/index.html')
    if (!r.ok) return
    const t = await r.text()
    visible.value = t.includes('分享专栏')
  } catch {
    /* 离线或不存在：保持隐藏 */
  }
})
</script>

<template>
  <div v-if="visible" class="share-entry-wrap">
    <!-- target="_blank"：VitePress SPA 会拦截站内 <a> 点击并按路由渲染，
         /share/ 是纯静态页不在路由表里，会被渲染成 404；新标签整页加载绕开 -->
    <a class="share-entry" href="/share/index.html" target="_blank" rel="noopener">
      <span class="share-entry-icon">🎤</span>
      <span class="share-entry-body">
        <b>分享专栏</b>
        <span>对外分享的素材存档，按日期组织，点开即放映</span>
      </span>
      <span class="share-entry-go">进入 →</span>
    </a>
  </div>
</template>

<style scoped>
.share-entry-wrap {
  max-width: 1152px;
  margin: 24px auto 0; /* VPFeatures 的 items 容器带 -8px 下边距，这里补足间距避免与卡片相叠 */
  padding: 0 24px 8px;
}
.share-entry {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 22px;
  border-radius: 14px;
  border: 1px dashed var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  color: var(--vp-c-text-1);
  transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
}
.share-entry:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
  box-shadow: 0 10px 24px -12px rgba(99, 102, 241, 0.35);
}
.share-entry-icon {
  font-size: 26px;
}
.share-entry-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.share-entry-body b {
  font-size: 15.5px;
}
.share-entry-body b i {
  font-style: normal;
  font-size: 11px;
  font-weight: 600;
  color: #b45309;
  background: rgba(245, 158, 11, 0.15);
  border: 1px solid rgba(245, 158, 11, 0.35);
  border-radius: 999px;
  padding: 1px 8px;
  margin-left: 8px;
  vertical-align: 2px;
}
.share-entry-body span {
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.share-entry-go {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  white-space: nowrap;
}
</style>
