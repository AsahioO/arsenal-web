<script setup lang="ts">
import { ref } from 'vue'
import DisplayTitle from '../ui/DisplayTitle.vue'
import TextBody from '../ui/TextBody.vue'
import BaseLink from '../ui/BaseLink.vue'
import { formatKickoff } from '../../utils/date'
import { useGsap } from '../../composables/useGsap'
import { gsap } from '../../animations/gsap'
import { DUR, EASE, STAGGER } from '../../animations/tokens'
import { afterFonts, revealLines } from '../../animations/reveal'
import { whenRevealed } from '../../animations/curtain'
import type { ImageAsset, Match, VideoAsset } from '../../data/types'

/**
 * Hero (DESIGN.md §7, wireframe 2-3). Foto/vídeo a sangre con el titular display encima (velo negro sólido 50%);
 * entradilla y próximo partido debajo, sobre negro sólido (contraste garantizado para texto pequeño).
 * Foto 4:5 en móvil y tablet; desde 1024 el vídeo ocupa 100svh y la franja inferior queda debajo del pliegue
 * (aparece al hacer scroll). La foto/póster es la LCP: eager + fetchpriority high.
 *
 * Entrada (MOTION.md §3B): una timeline pausada que arranca cuando sale la cortina (preloader o cambio de ruta):
 * foto por clip-path desde abajo con zoom de 1.25 a 1, titular por líneas y, después, entradilla y próximo
 * partido. El eje wdth no se anima: al ensancharse, las líneas se partían de nuevo dentro de su
 * máscara y el hero crecía (CLS de 0,32 medido a 1440). Parallax de salida con scrub: ±12/-20
 * en desktop, la mitad en tablet y nada en móvil. Con reduced-motion no se anima nada.
 *
 * Profundidad (Fase 6, MOTION.md §3D): con puntero fino desde 1024, el titular se desplaza hasta ±12px hacia el puntero
 * y la foto hasta ±5px en sentido contrario. La entradilla y el próximo partido no se mueven (lectura).
 * El listener vive en el hero: solo actúa con el puntero encima. x/y conviven con el yPercent del scroll y la scale de la entrada.
 *
 * Vídeo (DESIGN.md §6): si hay `video`, se reproduce en bucle de fondo solo en desktop y solo sin
 * reduced-motion ni save-data. Se carga después de la cortina y funde encima del póster cuando
 * empieza; si falla, se queda la foto. En móvil no se descarga ni se reproduce.
 */
defineProps<{ image: ImageAsset; video?: VideoAsset; next: Match | null }>()

const root = ref<HTMLElement | null>(null)
const videoEl = ref<HTMLVideoElement | null>(null)
/** Si la puerta de la cortina no se abriera, el hero no se queda oculto: arranca igualmente. */
const SAFETY_MS = 4000
/** Profundidad por puntero en px: el titular (primer plano) más que la foto (fondo, en sentido contrario). */
const DEPTH = { head: 12, photo: 5 }

useGsap(root, ({ reduceMotion, desktop, tablet, mobile, finePointer }, ctx) => {
  const el = root.value
  if (!el) return
  const cleanups: Array<() => void> = []

  // Vídeo: solo desktop, sin reduced-motion ni ahorro de datos. Arranca cuando la cortina ya salió,
  // así no compite con el póster (la LCP); mientras carga, la foto sigue visible debajo.
  const media = videoEl.value
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
  if (media && desktop && !reduceMotion && !saveData) {
    media.muted = true
    Promise.race([whenRevealed(), new Promise((r) => setTimeout(r, SAFETY_MS))]).then(() => {
      if (ctx.isReverted) return
      media.play().then(() => media.classList.add('is-playing')).catch(() => {})
    })
    cleanups.push(() => {
      media.classList.remove('is-playing')
      media.pause()
    })
  }

  if (reduceMotion) return () => cleanups.forEach((fn) => fn())

  const k = mobile ? 0.8 : 1
  const title = el.querySelector('.hero__title')!

  afterFonts(ctx, title, () => {
    const tl = gsap.timeline({ paused: true })
    tl.from('.hero__media', { clipPath: 'inset(100% 0% 0% 0%)', duration: DUR.m * k, ease: EASE.reveal })
      .from('.hero__layer', { scale: 1.25, duration: DUR.xl * k, ease: EASE.reveal }, 0)
      .add(revealLines(title, { duration: DUR.l * k }), 0.15)
    tl.from(
      '.hero__lead, .hero__next > *',
      { autoAlpha: 0, y: 12, duration: DUR.m * k, ease: EASE.ui, stagger: STAGGER.list },
      0.5,
    )
    Promise.race([whenRevealed(), new Promise((r) => setTimeout(r, SAFETY_MS))]).then(() => {
      if (!ctx.isReverted) tl.play()
    })
  })

  if (mobile) return () => cleanups.forEach((fn) => fn())
  const amount = desktop ? 1 : tablet ? 0.5 : 0
  gsap
    .timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero__layer', { yPercent: 12 * amount, ease: EASE.drift }, 0)
    .to('.hero__head', { yPercent: -20 * amount, ease: EASE.drift }, 0)

  if (desktop && finePointer) {
    const depth = (selector: string, max: number) => {
      const vars = { duration: 0.6, ease: EASE.ui }
      return { x: gsap.quickTo(selector, 'x', vars), y: gsap.quickTo(selector, 'y', vars), max }
    }
    const layers = [depth('.hero__head', DEPTH.head), depth('.hero__layer', -DEPTH.photo)]
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1
      for (const l of layers) {
        l.x(nx * l.max)
        l.y(ny * l.max)
      }
    }
    const onLeave = () => layers.forEach((l) => (l.x(0), l.y(0)))
    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave)
    cleanups.push(() => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    })
  }

  return () => cleanups.forEach((fn) => fn())
})
</script>

<template>
  <section ref="root" class="hero s-dark" aria-labelledby="hero-title">
    <figure class="hero__media">
      <div class="hero__layer">
        <picture>
          <source type="image/avif" :srcset="image.avifSrcset" :sizes="image.sizes" />
          <img
            class="hero__img"
            :src="image.src"
            :srcset="image.srcset"
            :sizes="image.sizes"
            :alt="image.alt"
            :width="image.width"
            :height="image.height"
            :style="image.focus ? { objectPosition: image.focus } : undefined"
            loading="eager"
            fetchpriority="high"
            decoding="async"
          />
        </picture>
        <video
          v-if="video"
          ref="videoEl"
          class="hero__video"
          :src="video.src"
          muted
          loop
          playsinline
          preload="none"
          disablepictureinpicture
          aria-hidden="true"
          tabindex="-1"
        ></video>
      </div>
    </figure>

    <div class="hero__head grid">
      <DisplayTitle id="hero-title" as="h1" size="mega" accents :reveal="false" class="hero__title">Más allá <br />del fútbol</DisplayTitle>
    </div>

    <div class="hero__foot grid">
      <TextBody size="lead" class="hero__lead">
        Un programa de partido para el Arsenal: la grada, la espera y la historia que se sienta en cada asiento.
      </TextBody>
      <p v-if="next" class="hero__next">
        <span class="hero__next-label">Próximo partido</span>
        <BaseLink href="#partido" class="hero__next-teams">{{ next.homeTeam.name }} – {{ next.awayTeam.name }}</BaseLink>
        <time v-if="next.kickoffTime" :datetime="next.kickoffTime" class="nums">{{ formatKickoff(next.kickoffTime) }}</time>
      </p>
    </div>
  </section>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-rows: auto auto;
}

.hero__media,
.hero__head {
  grid-row: 1;
  grid-column: 1;
}

.hero__media {
  position: relative;
  aspect-ratio: 4 / 5;
  overflow: hidden;
}

.hero__layer {
  position: absolute;
  inset: 0;
}

.hero__img,
.hero__video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* El vídeo funde encima del póster cuando ya está reproduciendo; si falla, la foto sigue visible. */
.hero__video {
  opacity: 0;
  transition: opacity 0.4s ease;
  pointer-events: none;
}

.hero__video.is-playing {
  opacity: 1;
}

/* Velo negro sólido al 50%: ≥3:1 para display marfil sobre cualquier foto (DESIGN.md §3). Sin gradientes. */
.hero__media::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--c-black);
  opacity: 0.5;
}

.hero__head {
  position: relative;
  z-index: 1;
  align-self: end;
  padding-bottom: var(--sp-7);
}

.hero__title {
  /* 20vw limita por ancho; 38svh impide que el titular desborde hacia la cabecera fija en ventanas bajas. */
  font-size: min(var(--fs-mega), 20vw, 38svh);
}

.hero__foot {
  grid-row: 2;
  row-gap: var(--sp-6);
  padding-block: var(--sp-6) var(--sp-8);
}

.hero__next {
  display: grid;
  gap: var(--sp-1);
  align-content: end;
}

.hero__next-label {
  color: var(--muted);
  font-size: var(--fs-small);
  font-weight: 600;
}

.hero__next-teams {
  width: fit-content;
  font-size: var(--fs-lead);
  font-weight: 700;
  line-height: 1.2;
}

@media (min-width: 768px) {
  .hero__lead {
    grid-column: col 1 / col 6;
  }

  .hero__next {
    grid-column: col 6 / content-end;
  }
}

/* Desde 1024: el vídeo llena el viewport; la entradilla y el próximo partido quedan debajo, al hacer scroll. */
@media (min-width: 1024px) {
  .hero {
    grid-template-rows: 100svh auto;
  }

  .hero__media {
    aspect-ratio: auto;
    min-height: 32rem;
  }

  /* 8px de margen por lado: la profundidad desplaza la capa hasta 5px sin descubrir los bordes. */
  .hero__layer {
    inset: -8px;
  }

  .hero__lead {
    grid-column: col 1 / col 7;
  }

  .hero__next {
    grid-column: col 9 / content-end;
  }
}
</style>
