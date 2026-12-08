import { computed, onBeforeUnmount, onMounted, ref, watch, type MaybeRefOrGetter, toValue } from 'vue'

export interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
  /** Milisegundos restantes; 0 si el objetivo ya pasó. */
  total: number
}

/** Tiempo restante hasta `target`, nunca negativo. Pura para poder probarla. */
export function timeLeft(target: Date | string | number, now: number = Date.now()): TimeLeft {
  const ms = new Date(target).getTime() - now
  const total = Number.isFinite(ms) ? Math.max(0, ms) : 0
  const s = Math.floor(total / 1000)
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    total,
  }
}

/**
 * Cuenta regresiva reactiva. Recalcula desde Date.now() en cada tick, así que no acumula deriva
 * aunque el navegador retrase el intervalo (pestaña oculta). El intervalo se limpia al llegar a cero
 * y al desmontar el componente.
 */
export function useCountdown(target: MaybeRefOrGetter<Date | string | number>, onComplete?: () => void) {
  const now = ref(Date.now())
  const left = computed(() => timeLeft(toValue(target), now.value))
  let timer: ReturnType<typeof setInterval> | undefined

  const stop = () => {
    clearInterval(timer)
    timer = undefined
  }
  const tick = () => {
    now.value = Date.now()
    if (left.value.total === 0) {
      stop()
      onComplete?.()
    }
  }
  const startTimer = () => {
    stop()
    tick()
    if (left.value.total > 0) timer = setInterval(tick, 1000)
  }

  onMounted(startTimer)
  onBeforeUnmount(stop)
  watch(() => toValue(target), startTimer)

  return { left, isRunning: () => timer !== undefined }
}
