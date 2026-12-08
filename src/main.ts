import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import { initLenis } from './composables/useLenis'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'

initLenis()
// Montar tras la navegación inicial: la vista diferida ya está cargada en el primer pintado
// (si no, el footer se pinta arriba y salta al llegar la vista: CLS 0,55 medido en la Home).
const app = createApp(App).use(router)
router.isReady().then(() => app.mount('#app'))
