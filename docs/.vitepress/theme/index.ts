import DefaultTheme from 'vitepress/theme'
import MyLayout from './MyLayout.vue'
import './custom.css'
import { setupImageLightbox } from './lightbox'

export default {
  extends: DefaultTheme,
  Layout: MyLayout,
  enhanceApp() {
    if (!import.meta.env.SSR) setupImageLightbox()
  },
}
