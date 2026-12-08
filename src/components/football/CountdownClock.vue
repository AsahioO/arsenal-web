<script setup lang="ts">
import { computed } from 'vue'
import DisplayNumber from '../ui/DisplayNumber.vue'
import { useCountdown } from '../../composables/useCountdown'

/**
 * Reloj del Clock End (DESIGN.md §2): cuenta regresiva hasta `target`. Lógica en useCountdown
 * (un intervalo de 1s que recalcula desde Date.now() y se limpia al llegar a cero y al desmontar).
 * Accesibilidad: role="timer" (aria-live off implícito); los dígitos van ocultos y el texto
 * para lectores solo cambia cada minuto. Con reduced-motion se actualiza igual: los dígitos no se animan nunca aquí.
 * `.clock__mask` > `.clock__in` es el gancho del revelado por máscara que orquesta Día de partido (MOTION.md §3C):
 * GSAP mueve el contenedor y Vue solo cambia el texto de los dígitos.
 */
const props = withDefaults(
  defineProps<{ target: Date | string; size?: 'mega' | 'compact'; label?: string }>(),
  { size: 'mega', label: 'Cuenta regresiva' },
)
const emit = defineEmits<{ complete: [] }>()

const { left } = useCountdown(() => props.target, () => emit('complete'))

const units = computed(() => [
  { key: 'd', value: left.value.days, label: 'días' },
  { key: 'h', value: left.value.hours, label: 'h' },
  { key: 'm', value: left.value.minutes, label: 'min' },
  { key: 's', value: left.value.seconds, label: 's' },
])
const spoken = computed(() => {
  const { days, hours, minutes, total } = left.value
  return total === 0 ? 'Tiempo cumplido' : `Faltan ${days} días, ${hours} horas y ${minutes} minutos`
})
</script>

<template>
  <div class="clock" :class="`clock--${size}`" role="timer" :aria-label="label">
    <p class="visually-hidden">{{ spoken }}</p>
    <div class="clock__units" aria-hidden="true">
      <template v-for="(unit, i) in units" :key="unit.key">
        <span v-if="i > 0" class="clock__mask"><span class="display clock__sep clock__in">:</span></span>
        <span class="clock__unit">
          <span class="clock__mask"><DisplayNumber :value="unit.value" :pad="2" size="inherit" class="clock__in" /></span>
          <span class="clock__label">{{ unit.label }}</span>
        </span>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* El número del reloj es el único texto centrado del sitio (DESIGN.md §5). */
.clock__units {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 0.08em;
}

.clock--mega .clock__units {
  font-size: min(var(--fs-mega), 15.5vw);
}

.clock--compact .clock__units {
  justify-content: flex-start;
  font-size: var(--fs-h2);
}

.clock__unit {
  display: grid;
  justify-items: center;
  gap: var(--sp-2);
}

.clock__sep {
  display: block;
  color: var(--c-red);
}

/* Máscara del revelado: recorta solo en vertical (las cifras no se cortan por los lados). */
.clock__mask {
  display: block;
  clip-path: inset(0 -0.2em);
}

.clock__in {
  display: block;
}

.clock__label {
  color: var(--muted);
  font-size: var(--fs-small);
  font-weight: 600;
  line-height: var(--lh-small);
}
</style>
