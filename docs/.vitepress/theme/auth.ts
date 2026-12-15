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
  const data = new TextEncoder().encode(text)
  // 优先用 WebCrypto；部分手机浏览器/老 WebView 没有 crypto.subtle，走纯 JS 兜底
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  return sha256Js(data)
}

// 纯 JS SHA-256（公共领域算法直译，仅在无 WebCrypto 的环境兜底）
function sha256Js(data: Uint8Array): string {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]
  const bitLen = data.length * 8
  const padded = new Uint8Array((((data.length + 8) >> 6) + 1) << 6)
  padded.set(data)
  padded[data.length] = 0x80
  const dv = new DataView(padded.buffer)
  dv.setUint32(padded.length - 8, Math.floor(bitLen / 0x100000000))
  dv.setUint32(padded.length - 4, bitLen >>> 0)
  const w = new Uint32Array(64)
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n))
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const t1 = (h + S1 + ch + K[i] + w[i]) | 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const t2 = (S0 + maj) | 0
      h = g
      g = f
      f = e
      e = (d + t1) | 0
      d = c
      c = b
      b = a
      a = (t1 + t2) | 0
    }
    H[0] = (H[0] + a) | 0
    H[1] = (H[1] + b) | 0
    H[2] = (H[2] + c) | 0
    H[3] = (H[3] + d) | 0
    H[4] = (H[4] + e) | 0
    H[5] = (H[5] + f) | 0
    H[6] = (H[6] + g) | 0
    H[7] = (H[7] + h) | 0
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('')
}

export function authEnabled(): boolean {
  return CONFIG.enabled
}

export function isAuthed(): boolean {
  if (!CONFIG.enabled) return true
  const s = read()
  if (!!s.token && s.token === CONFIG.passwordHash && !!s.expires && s.expires > Date.now()) return true
  // 无痕模式 / localStorage 被禁用时的内存态兜底（仅当前标签页有效）
  return !!mem.token && mem.token === CONFIG.passwordHash && !!mem.expires && mem.expires > Date.now()
}

// 内存会话兜底：localStorage 写入失败时仍能保住当前标签页的登录态
const mem: AuthState = {}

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
    const session = { token: h, expires: Date.now() + CONFIG.sessionHours * 3600_000, fails: 0 }
    write(session)
    mem.token = session.token // 同步内存态，防 localStorage 被禁
    mem.expires = session.expires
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
  mem.token = undefined
  mem.expires = undefined
}
