// 轻量图片灯箱：文章内 Markdown 图片、手绘 SVG（role="img"）、mermaid 图点击放大
// 事件委托 + 路由无关，SPA 切换无需重绑
// 说明：vitepress-plugin-mermaid 渲染为 <div class="mermaid"><svg …></div>，
// 其 svg 的 role 是 "graphics-document document"，需单独覆盖
export function setupImageLightbox(): void {
  let overlay: HTMLElement | null = null

  function close(): void {
    if (overlay) {
      overlay.remove()
      overlay = null
      document.body.style.overflow = ''
    }
  }

  function open(node: Element): void {
    close()
    overlay = document.createElement('div')
    overlay.className = 'img-lightbox'
    overlay.setAttribute('role', 'dialog')
    overlay.setAttribute('aria-label', '图片放大查看，点击任意处关闭')

    const clone = node.cloneNode(true) as HTMLElement
    if (clone.tagName.toLowerCase() === 'svg') {
      clone.removeAttribute('width')
      clone.removeAttribute('style')
    }
    overlay.appendChild(clone)
    overlay.addEventListener('click', close)
    document.body.appendChild(overlay)
    document.body.style.overflow = 'hidden'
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
