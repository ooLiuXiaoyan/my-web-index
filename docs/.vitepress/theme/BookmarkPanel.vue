<script setup lang="ts">
// 书签标注面板：悬浮球 + 抽屉 + 编辑弹窗 + 选文标注气泡
import { computed, onBeforeUnmount, onMounted, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vitepress'
import {
  bmState,
  bmUi,
  bmAdd,
  bmUpdate,
  bmRemove,
  bmAddCat,
  bmCatColor,
  scrollToMark,
  highlightPage,
  type Bookmark,
} from './bookmarks'

const route = useRoute()
const router = useRouter()

// ---------- 选文标注气泡 ----------
const pop = reactive({ show: false, x: 0, y: 0, quote: '' })

function onSelect() {
  const sel = window.getSelection()
  if (!sel || sel.isCollapsed) {
    pop.show = false
    return
  }
  const text = sel.toString()
  const root = document.querySelector('.vp-doc')
  if (!root || !root.contains(sel.anchorNode) || text.trim().length < 2 || text.length > 500) {
    pop.show = false
    return
  }
  const rect = sel.getRangeAt(0).getBoundingClientRect()
  pop.quote = text
  pop.x = rect.left + rect.width / 2 + window.scrollX
  pop.y = rect.top + window.scrollY
  pop.show = true
}

function startAnnotate() {
  pop.show = false
  bmUi.editing = null
  bmUi.draft = {
    path: route.path,
    title: document.title.replace(/\s*\|.*$/, ''),
    quote: pop.quote,
    note: '',
    cat: form.cat || bmState.cats[0]?.name || '重要',
  }
  form.note = ''
  window.getSelection()?.removeAllRanges()
}

// ---------- 面板筛选 ----------
const filter = reactive({ cat: '', thisPage: false })
const list = computed(() =>
  bmState.bookmarks.filter(
    (b) => (!filter.cat || b.cat === filter.cat) && (!filter.thisPage || b.path === route.path),
  ),
)
const pageCount = computed(() => bmState.bookmarks.filter((b) => b.path === route.path).length)

// ---------- 编辑弹窗 ----------
const form = reactive({ note: '', cat: '', newCat: '' })
const showDialog = computed(() => !!(bmUi.draft || bmUi.editing))

watch(
  () => bmUi.editing,
  (b) => {
    if (b) {
      form.note = b.note
      form.cat = b.cat
    }
  },
)
watch(
  () => bmUi.draft,
  (d) => {
    if (d) {
      form.note = d.note
      form.cat = d.cat
    }
  },
)

function closeDialog() {
  bmUi.draft = null
  bmUi.editing = null
  form.newCat = ''
}

function saveDialog() {
  if (bmUi.editing) {
    bmUpdate(bmUi.editing.id, { note: form.note.trim(), cat: form.cat })
  } else if (bmUi.draft) {
    bmAdd({ ...bmUi.draft, note: form.note.trim(), cat: form.cat })
  }
  closeDialog()
  // 重绘当前页高亮（新增标注 / 改分类颜色后立即生效）
  setTimeout(() => highlightPage(route.path), 0)
}

function addCat() {
  const n = form.newCat.trim()
  if (!n) return
  bmAddCat(n)
  form.cat = n
  form.newCat = ''
}

// ---------- 卡片操作 ----------
function jump(b: Bookmark) {
  bmUi.open = false
  if (b.path === route.path) {
    scrollToMark(b.id)
  } else {
    bmState.pendingJumpId = b.id
    router.go(b.path)
  }
}

function edit(b: Bookmark) {
  bmUi.draft = null
  bmUi.editing = b
}

function remove(b: Bookmark) {
  if (window.confirm(`删除这条${b.quote ? '标注' : '收藏'}？`)) bmRemove(b.id)
}

function favPage() {
  bmUi.editing = null
  bmUi.draft = {
    path: route.path,
    title: document.title.replace(/\s*\|.*$/, ''),
    quote: '',
    note: '',
    cat: form.cat || bmState.cats[0]?.name || '重要',
  }
  form.note = ''
}

function fmtTime(ts: number) {
  const d = new Date(ts)
  return `${d.getMonth() + 1}-${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function hidePop() {
  pop.show = false
}

onMounted(() => {
  document.addEventListener('mouseup', onSelect)
  document.addEventListener('scroll', hidePop, true)
})
onBeforeUnmount(() => {
  document.removeEventListener('mouseup', onSelect)
  document.removeEventListener('scroll', hidePop, true)
})
</script>

<template>
  <Teleport to="body">
    <!-- 悬浮球 -->
    <button class="bm-fab" :class="{ active: bmUi.open }" title="我的书签" @click="bmUi.open = !bmUi.open">
      🔖<span v-if="bmState.bookmarks.length" class="bm-fab-count">{{ bmState.bookmarks.length }}</span>
    </button>

    <!-- 选文标注气泡 -->
    <button
      v-if="pop.show"
      class="bm-pop"
      :style="{ left: pop.x + 'px', top: pop.y + 'px' }"
      @mousedown.prevent
      @click="startAnnotate"
    >
      📌 添加标注
    </button>

    <!-- 抽屉面板（常驻 DOM + class 开关，避免后台标签页 rAF 冻结导致 Transition 卡死） -->
    <aside class="bm-drawer" :class="{ open: bmUi.open }" :aria-hidden="!bmUi.open" @click.stop>
        <header class="bm-head">
          <b>🔖 我的书签</b>
          <span class="bm-head-actions">
            <button class="bm-mini" title="收藏本页" @click="favPage">⭐ 收藏本页</button>
            <button class="bm-mini" title="关闭" @click="bmUi.open = false">✕</button>
          </span>
        </header>

        <div class="bm-filters">
          <button class="bm-chip" :class="{ on: !filter.cat }" @click="filter.cat = ''">全部 {{ bmState.bookmarks.length }}</button>
          <button
            v-for="c in bmState.cats"
            :key="c.name"
            class="bm-chip"
            :class="{ on: filter.cat === c.name }"
            :style="{ '--bm-color': c.color }"
            @click="filter.cat = filter.cat === c.name ? '' : c.name"
          >
            {{ c.name }}
          </button>
          <label class="bm-thispage">
            <input type="checkbox" v-model="filter.thisPage" /> 仅本页（{{ pageCount }}）
          </label>
        </div>

        <div v-if="!list.length" class="bm-empty">
          还没有书签。<br />在文章里<b>选中一段文字</b>，点「📌 添加标注」试试。
        </div>

        <ul class="bm-list">
          <li
            v-for="b in list"
            :key="b.id"
            class="bm-card"
            :class="{ focus: bmUi.focusId === b.id, orphan: false }"
            :style="{ '--bm-color': bmCatColor(b.cat) }"
          >
            <div class="bm-quote">{{ b.quote ? '「' + (b.quote.length > 80 ? b.quote.slice(0, 80) + '…' : b.quote) + '」' : '⭐ 整页收藏' }}</div>
            <div v-if="b.note" class="bm-note">{{ b.note }}</div>
            <div class="bm-meta">
              <span class="bm-cat">{{ b.cat }}</span>
              <span class="bm-title" :title="b.title">{{ b.title }}</span>
              <span class="bm-time">{{ fmtTime(b.updated) }}</span>
            </div>
            <div class="bm-actions">
              <button @click="jump(b)">📍 定位</button>
              <button @click="edit(b)">✏️ 编辑</button>
              <button class="danger" @click="remove(b)">🗑 删除</button>
            </div>
          </li>
        </ul>
    </aside>
    <div class="bm-mask" :class="{ open: bmUi.open }" @click="bmUi.open = false" />

    <!-- 编辑/新建弹窗 -->
    <div v-if="showDialog" class="bm-dialog-mask" @click.self="closeDialog">
      <div class="bm-dialog">
        <h3>{{ bmUi.editing ? '✏️ 编辑书签' : '📌 添加标注' }}</h3>
        <div v-if="(bmUi.draft || bmUi.editing)?.quote" class="bm-dialog-quote">
          「{{ (bmUi.draft || bmUi.editing)!.quote.slice(0, 120) }}{{ (bmUi.draft || bmUi.editing)!.quote.length > 120 ? '…' : '' }}」
        </div>
        <div v-else class="bm-dialog-quote">⭐ 整页收藏：{{ (bmUi.draft || bmUi.editing)?.title }}</div>

        <textarea v-model="form.note" class="bm-textarea" rows="3" placeholder="写点笔记…（可留空）" />

        <div class="bm-dialog-cats">
          <button
            v-for="c in bmState.cats"
            :key="c.name"
            class="bm-chip"
            :class="{ on: form.cat === c.name }"
            :style="{ '--bm-color': c.color }"
            @click="form.cat = c.name"
          >
            {{ c.name }}
          </button>
        </div>
        <div class="bm-newcat">
          <input v-model="form.newCat" placeholder="新分类名" maxlength="8" @keyup.enter="addCat" />
          <button @click="addCat">＋ 添加</button>
        </div>

        <div class="bm-dialog-actions">
          <button class="bm-btn-primary" @click="saveDialog">保存</button>
          <button class="bm-btn" @click="closeDialog">取消</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
