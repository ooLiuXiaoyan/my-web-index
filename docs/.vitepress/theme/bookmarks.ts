// 书签标注系统：数据层 + 文本锚定/高亮引擎
// 纯前端实现，localStorage 按域名持久化
import { reactive, watch } from 'vue'

export interface Bookmark {
  id: string
  path: string // 路由路径（cleanUrls）
  title: string // 页面标题（列表展示用）
  quote: string // 标注的原文（空串 = 整页收藏）
  note: string // 标注笔记
  cat: string // 分类名
  created: number
  updated: number
}

export interface BmCategory {
  name: string
  color: string
}

const BM_KEY = 'nz-bookmarks-v1'
const CAT_KEY = 'nz-bookmark-cats-v1'
const PALETTE = ['#E8710A', '#9333EA', '#1A73E8', '#188038', '#DC2626', '#0891B2', '#CA8A04', '#DB2777']

const DEFAULT_CATS: BmCategory[] = [
  { name: '重要', color: '#E8710A' },
  { name: '疑问', color: '#9333EA' },
  { name: '想法', color: '#1A73E8' },
  { name: '待读', color: '#188038' },
]

export const bmState = reactive({
  bookmarks: [] as Bookmark[],
  cats: [] as BmCategory[],
  pendingJumpId: '', // 跨页跳转后待定位的书签 id
})

// UI 状态（面板开关、编辑目标、草稿）
export const bmUi = reactive({
  open: false,
  focusId: '',
  editing: null as Bookmark | null,
  draft: null as { path: string; title: string; quote: string; note: string; cat: string } | null,
})

export function openPanel(focusId = '') {
  bmUi.open = true
  bmUi.focusId = focusId
}

function persist() {
  try {
    localStorage.setItem(BM_KEY, JSON.stringify(bmState.bookmarks))
    localStorage.setItem(CAT_KEY, JSON.stringify(bmState.cats))
  } catch {
    /* 存储满或隐私模式，静默降级 */
  }
}

export function bmInit() {
  try {
    bmState.bookmarks = JSON.parse(localStorage.getItem(BM_KEY) || '[]')
    bmState.cats = JSON.parse(localStorage.getItem(CAT_KEY) || 'null') || DEFAULT_CATS.slice()
  } catch {
    bmState.bookmarks = []
    bmState.cats = DEFAULT_CATS.slice()
  }
  watch(
    () => [bmState.bookmarks, bmState.cats],
    persist,
    { deep: true },
  )
}

export function bmCatColor(name: string): string {
  return bmState.cats.find((c) => c.name === name)?.color || '#5F6368'
}

export function bmAdd(draft: { path: string; title: string; quote: string; note: string; cat: string }): Bookmark {
  const now = Date.now()
  const b: Bookmark = { id: 'bm' + now.toString(36) + Math.random().toString(36).slice(2, 6), created: now, updated: now, ...draft }
  bmState.bookmarks.unshift(b)
  return b
}

export function bmUpdate(id: string, patch: Partial<Bookmark>) {
  const b = bmState.bookmarks.find((x) => x.id === id)
  if (b) Object.assign(b, patch, { updated: Date.now() })
}

export function bmRemove(id: string) {
  bmState.bookmarks = bmState.bookmarks.filter((x) => x.id !== id)
  unwrapMarks(id)
}

export function bmAddCat(name: string) {
  const n = name.trim()
  if (!n || bmState.cats.some((c) => c.name === n)) return
  bmState.cats.push({ name: n, color: PALETTE[bmState.cats.length % PALETTE.length] })
}

// ---------------- 文本锚定与高亮 ----------------

interface Seg {
  node: Text
  start: number
  end: number
}

function docTextNodes(): Text[] {
  const root = document.querySelector('.vp-doc')
  if (!root) return []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  })
  const out: Text[] = []
  while (walker.nextNode()) out.push(walker.currentNode as Text)
  return out
}

// 在文档文本流中定位 quote，返回跨节点的片段序列
function findQuote(quote: string): Seg[] | null {
  if (!quote) return null
  const nodes = docTextNodes()
  const full = nodes.map((n) => n.data).join('')
  const idx = full.indexOf(quote)
  if (idx < 0) return null
  const end = idx + quote.length
  const segs: Seg[] = []
  let off = 0
  for (const n of nodes) {
    const ns = off
    const ne = off + n.data.length
    off = ne
    if (ne <= idx || ns >= end) continue
    segs.push({ node: n, start: Math.max(0, idx - ns), end: Math.min(n.data.length, end - ns) })
  }
  return segs
}

function wrapQuote(b: Bookmark): boolean {
  const segs = findQuote(b.quote)
  if (!segs) return false
  for (let i = segs.length - 1; i >= 0; i--) {
    const { node, start, end } = segs[i]
    const target = node.splitText(start)
    target.splitText(end - start)
    const mark = document.createElement('span')
    mark.className = 'bm-mark'
    mark.dataset.bmId = b.id
    mark.style.setProperty('--bm-color', bmCatColor(b.cat))
    mark.textContent = target.data
    mark.title = b.note || '点击查看书签'
    target.parentNode?.replaceChild(mark, target)
    mark.addEventListener('click', (e) => {
      e.stopPropagation()
      openPanel(b.id)
    })
  }
  return true
}

// 拆除高亮（不传 id 拆全部）
export function unwrapMarks(id?: string) {
  const sel = id ? `.bm-mark[data-bm-id="${id}"]` : '.bm-mark'
  document.querySelectorAll<HTMLElement>(sel).forEach((m) => {
    const t = document.createTextNode(m.textContent || '')
    m.parentNode?.replaceChild(t, m)
    t.parentNode?.normalize()
  })
}

// 路由切换后重绘当前页高亮；若有跨页待跳转书签则定位
export function highlightPage(path: string) {
  unwrapMarks()
  for (const b of bmState.bookmarks.filter((x) => x.path === path && x.quote)) wrapQuote(b)
  if (bmState.pendingJumpId) {
    const id = bmState.pendingJumpId
    bmState.pendingJumpId = ''
    scrollToMark(id)
  }
}

export function scrollToMark(id: string) {
  const el = document.querySelector(`.bm-mark[data-bm-id="${id}"]`)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el.classList.add('bm-flash')
    setTimeout(() => el.classList.remove('bm-flash'), 2400)
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
