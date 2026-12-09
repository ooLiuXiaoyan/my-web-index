<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'

interface BgTheme { id: string; name: string; icon: string; desc: string }

const themes: BgTheme[] = [
  { id: 'none', name: '素白', icon: '⬜', desc: '默认无背景' },
  { id: 'paper', name: '宣纸', icon: '📜', desc: '纸纹肌理，最百搭' },
  { id: 'landscape', name: '远山', icon: '⛰️', desc: '淡墨山水，归雁扁舟' },
  { id: 'bamboo', name: '竹影', icon: '🎋', desc: '虚心有节，清雅之最' },
  { id: 'mist', name: '云水', icon: '☁️', desc: '云雾水波，空灵流动' },
  { id: 'flower-girl', name: '簪花', icon: '🌸', desc: '蟳埔女簪花围，淡彩手绘' },
  { id: 'jimmy', name: '星空', icon: '🌙', desc: '几米风绘本，陪你看月亮' },
]

const KEY = 'aigo-bg-theme'
const current = ref('none')
const open = ref(false)
const rootEl = ref<HTMLElement | null>(null)

function apply(id: string) {
  current.value = id
  if (id === 'none') delete document.documentElement.dataset.bg
  else document.documentElement.dataset.bg = id
  try { localStorage.setItem(KEY, id) } catch {}
}

function pick(id: string) {
  apply(id)
  open.value = false
}

function onDocClick(e: MouseEvent) {
  if (rootEl.value && !rootEl.value.contains(e.target as Node)) open.value = false
}

onMounted(() => {
  // 支持 ?bg=paper 这类链接参数，便于分享带主题的背景
  const params = new URLSearchParams(location.search)
  const scheme = params.get('scheme')
  if (scheme === 'light') document.documentElement.classList.remove('dark')
  else if (scheme === 'dark') document.documentElement.classList.add('dark')
  const param = params.get('bg')
  let saved = 'none'
  try { saved = localStorage.getItem(KEY) || 'none' } catch {}
  const want = param && themes.some((t) => t.id === param) ? param : saved
  if (themes.some((t) => t.id === want)) apply(want)
  document.addEventListener('click', onDocClick, true)
})

onBeforeUnmount(() => document.removeEventListener('click', onDocClick, true))
</script>

<template>
  <div ref="rootEl" class="tbg-root">
    <transition name="tbg-pop">
      <div v-if="open" class="tbg-panel">
        <div class="tbg-title">🎐 背景主题</div>
        <button
          v-for="t in themes"
          :key="t.id"
          class="tbg-item"
          :class="{ on: current === t.id, [`tbg-${t.id}`]: true }"
          @click="pick(t.id)"
        >
          <span class="tbg-swatch" />
          <span class="tbg-meta">
            <b>{{ t.icon }} {{ t.name }}</b>
            <i>{{ t.desc }}</i>
          </span>
          <span v-if="current === t.id" class="tbg-check">✓</span>
        </button>
      </div>
    </transition>
    <button class="tbg-fab" :class="{ active: open }" title="切换背景主题" @click.stop="open = !open">
      🏞️
    </button>
  </div>
</template>
