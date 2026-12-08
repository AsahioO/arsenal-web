<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

/**
 * Botón de DESIGN.md §9. Polimórfico: `to` → RouterLink, `href` → <a>, sin ninguno → <button>.
 * Primario: rojo con hover rojo profundo que sube desde abajo. Secundario: contorno que se rellena
 * con el color del texto e invierte el contraste. Sin flechas.
 */
const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary'
    to?: RouteLocationRaw
    href?: string
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
  }>(),
  { variant: 'primary', type: 'button' },
)

const tag = computed(() => (props.to ? RouterLink : props.href ? 'a' : 'button'))
const attrs = computed(() =>
  props.to ? { to: props.to } : props.href ? { href: props.href } : { type: props.type, disabled: props.disabled },
)
</script>

<template>
  <component :is="tag" v-bind="attrs" class="btn" data-magnetic :class="`btn--${variant}`">
    <span class="btn__label"><slot /></span>
  </component>
</template>

<style scoped>
.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: var(--sp-3) var(--sp-5);
  overflow: hidden;
  border: 1px solid transparent;
  background: none;
  font-weight: 600;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  transition: transform var(--dur-xs) var(--ease-ui), color var(--dur-xs) var(--ease-ui);
  -webkit-tap-highlight-color: transparent;
}

.btn::before {
  content: '';
  position: absolute;
  inset: 0;
  transform: scaleY(0);
  transform-origin: bottom;
  transition: transform var(--dur-s) var(--ease-ui);
}

.btn__label {
  position: relative;
}

.btn:active:not(:disabled) {
  transform: scale(0.97);
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.btn--primary {
  background: var(--c-red);
  color: var(--c-ivory);
}

.btn--primary::before {
  background: var(--c-red-deep);
}

.btn--secondary {
  border-color: currentColor;
  color: var(--fg);
}

.btn--secondary::before {
  background: var(--fg);
}

@media (hover: hover) {
  .btn:hover:not(:disabled)::before {
    transform: scaleY(1);
  }

  .btn--secondary:hover:not(:disabled) {
    color: var(--bg);
    border-color: var(--fg);
  }
}
</style>
