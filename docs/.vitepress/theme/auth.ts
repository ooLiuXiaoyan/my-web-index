// 前端密码门禁：防爬虫与路人，不防有心人（静态站无服务端，源码即公开）。
// 改密码：用新盐值重算哈希替换下面两个常量即可——
//   node -e "console.log(require('crypto').createHash('sha256').update('盐:新密码').digest('hex'))"
// 同步把 salt 改成同一个盐。
const CONFIG = {
  enabled: true,
  salt: 'aigo-blog-v1',
  // 口令哈希（2026-12-09 由站长更换；明文不入库）
  passwordHash: 'd5e703ded6e12c9c23ad886fd9e2452cf1fb11ba009a3e3c8d816faf811cad38',
  maxAttempts: 5, // 连续失败上限
  lockMinutes: 10, // 触发后锁定时长（分钟）
  sessionHours: 8, // 登录态有效期（小时）
}

const KEY = 'aigo-auth-v1'

interface AuthState {
  token?: string // 登录成功后的会话令牌（= 哈希本身，仅供门卫比对）
  expires?: number // 令牌过期时间戳
  fails?: number // 连续失败次数
  lockUntil?: number // 锁定截止
}

function read(): AuthState {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}

function write(s: AuthState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {}
}

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function authEnabled(): boolean {
  return CONFIG.enabled
}

export function isAuthed(): boolean {
  if (!CONFIG.enabled) return true
  const s = read()
  return !!s.token && s.token === CONFIG.passwordHash && !!s.expires && s.expires > Date.now()
}

export function lockRemainingMs(): number {
  const s = read()
  return s.lockUntil ? Math.max(0, s.lockUntil - Date.now()) : 0
}

export type LoginResult = 'ok' | 'wrong' | 'locked'

export async function login(password: string): Promise<LoginResult> {
  const s = read()
  if (s.lockUntil && s.lockUntil > Date.now()) return 'locked'
  const h = await sha256Hex(`${CONFIG.salt}:${password}`)
  if (h === CONFIG.passwordHash) {
    write({ token: h, expires: Date.now() + CONFIG.sessionHours * 3600_000, fails: 0 })
    return 'ok'
  }
  const fails = (s.fails || 0) + 1
  const next: AuthState = { fails }
  if (fails >= CONFIG.maxAttempts) {
    next.fails = 0
    next.lockUntil = Date.now() + CONFIG.lockMinutes * 60_000
  }
  write(next)
  return 'wrong'
}

export function failsLeft(): number {
  const s = read()
  return Math.max(0, CONFIG.maxAttempts - (s.fails || 0))
}

export function logout() {
  const s = read()
  write({ fails: s.fails, lockUntil: s.lockUntil })
}
