<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { authEnabled, isAuthed, login, logout, lockRemainingMs, failsLeft } from './auth'

const authed = ref(true)
const enabled = ref(false)
const password = ref('')
const error = ref('')
const locked = ref(false)
const lockText = ref('')
const busy = ref(false)
const shaking = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

function tickLock() {
  const ms = lockRemainingMs()
  locked.value = ms > 0
  if (ms > 0) {
    const m = Math.floor(ms / 60000)
    const s = Math.ceil((ms % 60000) / 1000)
    lockText.value = m > 0 ? `约 ${m} 分 ${s} 秒后解锁` : `约 ${s} 秒后解锁`
  } else {
    lockText.value = ''
  }
}

function notifyAuth() {
  window.dispatchEvent(new Event('aigo-auth'))
}

async function submit() {
  if (busy.value || locked.value || !password.value) return
  busy.value = true
  error.value = ''
  try {
    let r: Awaited<ReturnType<typeof login>>
    try {
      r = await login(password.value)
    } catch {
      error.value = '当前浏览器环境不支持登录组件，请换用系统浏览器或最新版 Chrome / Safari 再试'
      return
    }
    if (r === 'ok') {
      authed.value = true
      password.value = ''
      notifyAuth()
    } else if (r === 'locked') {
      tickLock()
      error.value = '尝试次数过多，已临时锁定'
    } else {
      const left = failsLeft()
      error.value = left > 0 ? `口令不对，还可再试 ${left} 次` : '尝试次数过多，已临时锁定'
      shaking.value = true
      setTimeout(() => (shaking.value = false), 500)
    }
  } finally {
    busy.value = false
  }
}

function onLogout() {
  logout()
  authed.value = false
  password.value = ''
  error.value = ''
  notifyAuth()
}

onMounted(() => {
  enabled.value = authEnabled()
  authed.value = isAuthed()
  // 仅开发环境：?gate=off 跳门禁，便于本地截图验证（构建产物中无效）
  if (import.meta.env.DEV && new URLSearchParams(location.search).get('gate') === 'off') {
    authed.value = true
    enabled.value = false
  }
  window.addEventListener('aigo-logout', onLogout)
  timer = setInterval(() => {
    if (enabled.value && authed.value && !isAuthed()) {
      authed.value = false // 会话过期自动登出
      notifyAuth()
    }
    if (locked.value) tickLock()
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  window.removeEventListener('aigo-logout', onLogout)
})
</script>

<template>
  <!-- 登出入口已收纳进 FabDock -->

  <!-- 门禁 -->
  <div v-if="enabled && !authed" class="lg-mask">
    <div class="lg-card" :class="{ shake: shaking }">
      <div class="lg-seal">南</div>
      <h1 class="lg-title">南仔的 AI 实验室</h1>
      <p class="lg-sub">私藏手帖，凭口令入内</p>
      <template v-if="!locked">
        <input
          v-model="password"
          class="lg-input"
          type="password"
          placeholder="请输入口令"
          autocomplete="current-password"
          @keyup.enter="submit"
        />
        <button class="lg-btn" :disabled="busy || !password" @click="submit">
          {{ busy ? '查验中…' : '入 内' }}
        </button>
      </template>
      <div v-else class="lg-locked">
        <div class="lg-lockicon">🚫</div>
        <p>口令错误次数过多，门禁临时落锁</p>
        <p class="lg-locktext">{{ lockText }}</p>
      </div>
      <p v-if="error && !locked" class="lg-error">{{ error }}</p>
      <p class="lg-foot">口令由站长发放 · 会话 8 小时有效</p>
    </div>
  </div>
</template>
