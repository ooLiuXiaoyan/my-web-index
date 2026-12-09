<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { dockOpen, tbgOpen } from './dock'
import { bmState, bmUi, openPanel } from './bookmarks'
import { authEnabled, isAuthed } from './auth'

const rootEl = ref<HTMLElement | null>(null)
const authed = ref(false)

function act(fn: () => void) {
  fn()
  dockOpen.value = false
}

const openBookmarks = () => act(() => openPanel())
const toggleTheme = () => act(() => (tbgOpen.value = !tbgOpen.value))
const doLogout = () => act(() => window.dispatchEvent(new Event('aigo-logout')))

function onDocClick(e: MouseEvent) {
  if (rootEl.value && !rootEl.value.contains(e.target as Node)) dockOpen.value = false
}

function refreshAuth() {
  authed.value = authEnabled() && isAuthed()
}

onMounted(() => {
  refreshAuth()
  document.addEventListener('click', onDocClick, true)
  window.addEventListener('aigo-auth', refreshAuth)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick, true)
  window.removeEventListener('aigo-auth', refreshAuth)
})
</script>

<template>
  <div ref="rootEl" class="dock-root">
    <!-- 展开的菜单项 -->
    <transition-group name="dock-item" tag="div" class="dock-items">
      <div v-if="dockOpen && authed" key="logout" class="dock-item" style="--i: 0">
        <span class="dock-label">退出登录</span>
        <button class="dock-ball" title="退出登录" @click="doLogout">🔒</button>
      </div>
      <div v-if="dockOpen" key="theme" class="dock-item" style="--i: 1">
        <span class="dock-label">背景主题</span>
        <button class="dock-ball" :class="{ active: tbgOpen }" title="背景主题" @click="toggleTheme">🏞️</button>
      </div>
      <div v-if="dockOpen" key="bookmark" class="dock-item" style="--i: 2">
        <span class="dock-label">我的书签</span>
        <button class="dock-ball" :class="{ active: bmUi.open }" title="我的书签" @click="openBookmarks">
          🔖<span v-if="bmState.bookmarks.length" class="dock-count">{{ bmState.bookmarks.length }}</span>
        </button>
      </div>
    </transition-group>

    <!-- 主球 -->
    <button class="dock-main" :class="{ open: dockOpen }" title="功能菜单" @click.stop="dockOpen = !dockOpen">
      <span class="dock-main-icon">✿</span>
    </button>
  </div>
</template>
