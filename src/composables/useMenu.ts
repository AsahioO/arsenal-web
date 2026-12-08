import { readonly, ref } from 'vue'
import { useLenis } from './useLenis'

/**
 * Estado global mínimo del menú: un ref de módulo, sin Pinia (ARCHITECTURE §1).
 * El scroll se bloquea en dos capas: Lenis parado y `overflow: hidden` por CSS
 * (`:root:has(dialog.menu[open])`), que cubre el scroll nativo con reduced-motion.
 */
const isOpen = ref(false)

export function useMenu() {
  const { stop, start } = useLenis()
  const open = () => {
    if (isOpen.value) return
    isOpen.value = true
    stop()
  }
  const close = () => {
    if (!isOpen.value) return
    isOpen.value = false
    start()
  }
  return {
    isOpen: readonly(isOpen),
    open,
    close,
    toggle: () => (isOpen.value ? close() : open()),
  }
}
