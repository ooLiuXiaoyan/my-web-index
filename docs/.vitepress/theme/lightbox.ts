// 图片灯箱 v2：文章内 Markdown 图片、手绘 SVG（role="img"）、mermaid 图点击放大
// 支持滚轮缩放、点击图片切换「适应屏幕 / 原始大小」、超高图可滚动查看
// 事件委托 + 路由无关，SPA 切换无需重绑
// 说明：vitepress-plugin-mermaid 渲染为 <div class="mermaid"><svg …></div>，
// 其 svg 的 role 是 "graphics-document document"，需单独覆盖
export function setupImageLightbox(): void {
  let overlay: HTMLElement | null = null
  let inner: HTMLElement | SVGElement | null = null
  let hint: HTMLElement | null = null
  let baseW = 0
  let baseH = 0
  let scale = 1
  let fitScale = 1
  let naturalScale = 1

  function close(): void {
    if (overlay) {
      overlay.remove()
      overlay = null
      inner = null
      hint = null
      document.body.style.overflow = ''
    }
  }

  function applyScale(): void {
    if (!inner) return
    inner.style.width = `${Math.round(baseW * scale)}px`
    if (hint) {
      const pct = Math.round(scale * 100)
      hint.textContent = `${pct}% · 滚轮缩放 · 点击图片切换适应/原始 · 点击空白或 Esc 关闭`
    }
  }

  function open(node: Element): void {
    close()

    // 计算原始尺寸
    if (node instanceof HTMLImageElement) {
      baseW = node.naturalWidth || node.width
      baseH = node.naturalHeight || node.height
    } else {
      // SVG：优先 viewBox，其次 width 属性
      const vb = node.getAttribute('viewBox')
      if (vb) {
        const parts = vb.split(/[\s,]+/).map(Number)
        baseW = parts[2] || 800
        baseH = parts[3] || 600
      } else {
        baseW = parseFloat(node.getAttribute('width') || '') || 800
        baseH = parseFloat(node.getAttribute('height') || '') || 600
      }
    }
    if (!baseW || !baseH) return

    const vw = window.innerWidth
    const vh = window.innerHeight
    fitScale = Math.min((vw * 0.94) / baseW, (vh * 0.9) / baseH)
    // 超高图（如分层架构图）：默认按原始宽度展示，纵向滚动阅读，而非缩到看不清
    naturalScale = Math.min(1, (vw * 0.92) / baseW)
    scale = naturalScale

    overlay = document.createElement('div')
    overlay.className = 'img-lightbox'
    overlay.setAttribute('role', 'dialog')
    overlay.setAttribute('aria-label', '图片放大查看，滚轮缩放，点击空白或 Esc 关闭')

    const wrap = document.createElement('div')
    wrap.className = 'img-lightbox-wrap'

    const clone = node.cloneNode(true) as HTMLElement
    clone.removeAttribute('width')
    clone.removeAttribute('height')
    clone.removeAttribute('style')
    clone.style.display = 'block'
    clone.style.height = 'auto'
    clone.style.cursor = 'zoom-in'
    inner = clone

    clone.addEventListener('click', (e) => {
      e.stopPropagation()
      // 点击图：在「适应屏幕」和「原始大小」之间切换
      scale = Math.abs(scale - fitScale) < 0.01 ? naturalScale : fitScale
      applyScale()
    })

    wrap.appendChild(clone)
    overlay.appendChild(wrap)

    hint = document.createElement('div')
    hint.className = 'img-lightbox-hint'
    overlay.appendChild(hint)

    // 滚轮缩放（以当前滚动位置为中心的自然缩放）
    overlay.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15
        scale = Math.min(5, Math.max(0.05, scale * factor))
        applyScale()
      },
      { passive: false },
    )

    // 点击空白处关闭
    overlay.addEventListener('click', close)

    document.body.appendChild(overlay)
    document.body.style.overflow = 'hidden'
    applyScale()
  }

  document.addEventListener('click', (e) => {
    const target = (e.target as Element).closest(
      '.vp-doc img, .vp-doc svg[role="img"], .vp-doc .mermaid svg',
    )
    if (!target) return
    // 链接包裹的图片不劫持（如导航卡片）
    if (target.closest('a')) return
    e.preventDefault()
    open(target)
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close()
  })
}
