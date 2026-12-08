import { onBeforeUnmount, ref } from 'vue'
import { MEDIA } from '../animations/tokens'

/**
 * ¿Lista tipográfica con retrato flotante (puntero fino desde 1024px, Fase 6) o rejilla de tarjetas?
 * Se lee de forma síncrona en el setup, así que el primer pintado ya es el correcto (sin CLS), y escucha `change`.
 * Lo usan la plantilla de la Home y /plantilla.
 */
export function useListMode() {
  const query = window.matchMedia(`${MEDIA.desktop} and ${MEDIA.finePointer}`)
  const listMode = ref(query.matches)
  const onChange = (e: MediaQueryListEvent) => (listMode.value = e.matches)
  query.addEventListener('change', onChange)
  onBeforeUnmount(() => query.removeEventListener('change', onChange))
  return listMode
}
