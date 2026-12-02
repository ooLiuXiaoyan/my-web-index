// 访客统计：Vercount 计数（免注册，按域名隔离）
// 逻辑复刻官方脚本：localStorage 缓存 + cookie 判定新访客（UV）
// 官方文档：https://vercount.one
const API = 'https://events.vercount.one/api/v2/log'

function uvCookieName(): string {
  const host = window.location.host || 'unknown-host'
  return `vercount_uv_${host.replace(/[^a-zA-Z0-9_-]/g, '_')}`
}

function hasUvCookie(): boolean {
  return document.cookie.split('; ').some((c) => c.startsWith(`${uvCookieName()}=`))
}

function setText(id: string, value: unknown): void {
  const el = document.getElementById(id)
  if (el && value !== undefined && value !== null) el.textContent = String(value)
}

export async function refreshVisitorCounts(): Promise<void> {
  try {
    const isNewUv = !hasUvCookie()
    if (isNewUv) {
      document.cookie = `${uvCookieName()}=1; path=/; max-age=31536000; samesite=lax`
    }
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 5000)
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: window.location.href, isNewUv }),
      signal: ctrl.signal,
    })
    clearTimeout(timer)
    if (!res.ok) return
    const json = await res.json()
    const d = json.data || json
    setText('v_site_uv', d.site_uv)
    setText('v_site_pv', d.site_pv)
    setText('v_page_pv', d.page_pv)
  } catch {
    // 统计失败不影响阅读
  }
}
