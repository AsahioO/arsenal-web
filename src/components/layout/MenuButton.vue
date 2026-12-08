<script setup lang="ts">
/**
 * Botón Menú/Cerrar. Mismo componente en el header (abre) y dentro del menú (cierra), en la misma posición.
 * Las dos barras se cruzan con una transición CSS; el texto cambia para lectores de pantalla y vista.
 */
defineProps<{ expanded: boolean; controls: string }>()
</script>

<template>
  <button type="button" class="menu-btn" data-magnetic :aria-expanded="expanded" :aria-controls="controls" aria-haspopup="dialog">
    <span class="menu-btn__label">{{ expanded ? 'Cerrar' : 'Menú' }}</span>
    <span class="menu-btn__icon" :class="{ 'is-open': expanded }" aria-hidden="true"><span /><span /></span>
  </button>
</template>

<style scoped>
.menu-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-3);
  min-width: 44px;
  min-height: 44px;
  padding: 0 0 0 var(--sp-2);
  border: 0;
  background: none;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.menu-btn__icon {
  display: grid;
  gap: 6px;
  width: 24px;
}

.menu-btn__icon > span {
  height: 2px;
  background: currentColor;
  transition: transform var(--dur-xs) var(--ease-ui);
}

.menu-btn__icon.is-open > span:first-child {
  transform: translateY(4px) rotate(45deg);
}

.menu-btn__icon.is-open > span:last-child {
  transform: translateY(-4px) rotate(-45deg);
}
</style>
