import DefaultTheme from 'vitepress/theme'
import './custom.css'
import { setupImageLightbox } from './lightbox'

export default {
  extends: DefaultTheme,
  enhanceApp() {
    if (!import.meta.env.SSR) setupImageLightbox()
  },
}
