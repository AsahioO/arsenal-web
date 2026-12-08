<script setup lang="ts">
import { computed, ref } from 'vue'
import ImageCaption from './ImageCaption.vue'
import { useGsap } from '../../composables/useGsap'
import { gsap } from '../../animations/gsap'
import { DUR, EASE } from '../../animations/tokens'
import type { Attribution, Ratio } from '../../data/types'

/**
 * Imagen con proporción fija y revelado de cortina (MOTION.md §3C, versión básica de la Fase 3):
 * una franja roja cruza (scaleX 0→1→0) y descubre la foto por clip-path mientras esta baja de scale 1.15 a 1.
 * Un único ScrollTrigger `once` por instancia, dentro de useGsap (se limpia al desmontar).
 * Sin movimiento con reduced-motion; duraciones ×0.8 en móvil. Si GSAP no se ejecuta, la imagen se ve igual.
 * Con `avifSrcset` se sirve <picture>: AVIF y, de fallback, el `srcset` WebP del <img>. `focus` = object-position.
 * Slot `overlay`: contenido sobre la foto con un velo negro sólido al 50% (garantiza ≥3:1 para display marfil).
 * Créditos (Fase 7): `attribution` (Commons) o `credit` + `publishable` en el pie; `hideCredit` lo omite en rejillas.
 */
const props = withDefaults(
  defineProps<{
    src: string
    alt: string
    width: number
    height: number
    ratio?: Ratio
    reveal?: boolean
    attribution?: Attribution
    credit?: string
    publishable?: boolean
    /** Oculta el crédito en el pie (rejillas con un crédito común para todas las fotos). */
    hideCredit?: boolean
    loading?: 'lazy' | 'eager'
    srcset?: string
    avifSrcset?: string
    sizes?: string
    focus?: string
    fetchpriority?: 'high' | 'low' | 'auto'
  }>(),
  { ratio: '3:2', reveal: true, loading: 'lazy', publishable: undefined },
)

const root = ref<HTMLElement | null>(null)
/** Vue marca el final del revelado: solo entonces la foto admite el zoom de hover por CSS (no compite con GSAP). */
const revealed = ref(!props.reveal)
const aspect = computed(() => props.ratio.replace(':', ' / '))

useGsap(root, ({ reduceMotion, mobile }) => {
  if (!props.reveal || reduceMotion) return void (revealed.value = true)
  revealed.value = false
  const k = mobile ? 0.8 : 1
  gsap
    .timeline({
      scrollTrigger: { trigger: root.value, start: 'top 85%', once: true },
      onComplete: () => void (revealed.value = true),
    })
    .fromTo('.reveal__stripe', { scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: DUR.s * k, ease: EASE.curtain })
    .fromTo('.reveal__frame', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: DUR.m * k, ease: EASE.reveal })
    .to('.reveal__stripe', { scaleX: 0, transformOrigin: 'right', duration: DUR.s * k, ease: EASE.curtain }, '<')
    .fromTo('.reveal__img', { scale: 1.15 }, { scale: 1, duration: DUR.l * k, ease: EASE.reveal, clearProps: 'transform' }, '<')
})
</script>

<template>
  <figure ref="root" class="reveal" :class="{ 'is-revealed': revealed }">
    <div class="reveal__box" :style="{ aspectRatio: aspect }">
      <div class="reveal__frame">
        <picture>
          <source v-if="avifSrcset" type="image/avif" :srcset="avifSrcset" :sizes="sizes" />
          <img
            class="reveal__img"
            :src="src"
            :srcset="srcset"
            :sizes="sizes"
            :alt="alt"
            :width="width"
            :height="height"
            :loading="loading"
            :fetchpriority="fetchpriority"
            :style="focus ? { objectPosition: focus } : undefined"
            decoding="async"
          />
        </picture>
        <div v-if="$slots.overlay" class="reveal__overlay"><slot name="overlay" /></div>
      </div>
      <span class="reveal__stripe" aria-hidden="true" />
    </div>
    <ImageCaption
      v-if="$slots.default || attribution || (credit && !hideCredit)"
      :attribution="attribution"
      :credit="hideCredit ? undefined : credit"
      :publishable="publishable"
      ><slot
    /></ImageCaption>
  </figure>
</template>

<style scoped>
.reveal__box {
  position: relative;
}

.reveal__frame,
.reveal__stripe {
  position: absolute;
  inset: 0;
}

.reveal__frame {
  overflow: hidden;
  background: var(--line);
}

picture {
  display: contents;
}

.reveal__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Zoom de respuesta (hover o foco de la tarjeta que la contiene): lo activa el contenedor con --reveal-zoom. */
.is-revealed .reveal__img {
  transform: scale(var(--reveal-zoom, 1));
  transition: transform var(--dur-s) var(--ease-ui);
}

.reveal__stripe {
  background: var(--c-red);
  transform: scaleX(0);
  pointer-events: none;
}

.reveal__overlay {
  position: absolute;
  inset: 0;
  display: grid;
  align-content: end;
  padding: var(--sp-5);
  color: var(--c-ivory);
  --focus: var(--c-ivory);
}

.reveal__overlay::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--c-black);
  opacity: 0.5;
}

.reveal__overlay > :deep(*) {
  position: relative;
}
</style>
