<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import SectionWrapper from '../components/ui/SectionWrapper.vue'
import SectionLabel from '../components/ui/SectionLabel.vue'
import DisplayTitle from '../components/ui/DisplayTitle.vue'
import DisplayNumber from '../components/ui/DisplayNumber.vue'
import TextBody from '../components/ui/TextBody.vue'
import DataNote from '../components/ui/DataNote.vue'
import BaseButton from '../components/ui/BaseButton.vue'
import PlayerCard from '../components/football/PlayerCard.vue'
import { FPL_SOURCES, useFpl } from '../composables/useFpl'
import { asOf as profilesAsOf, sources as profileSources } from '../data/playerProfiles'

/**
 * /plantilla/:slug. Ficha con tres bloques de procedencia distinta, cada uno con su DataNote:
 * - FPL: posición, disponibilidad (la nota de FPL va tal cual, en inglés) y estadísticas de liga de la temporada;
 * - complementario: dorsal, nacionalidad y procedencia (playerProfiles.ts);
 * - foto: crédito en el pie.
 * Un slug que no está en la plantilla actual (incluidos los que han dejado el club) muestra «Jugador no encontrado».
 */
const route = useRoute()
const fpl = useFpl()
const player = computed(() => fpl.players.value.find((p) => p.slug === route.params.slug))

watchEffect(() => {
  if (player.value) document.title = `${player.value.name} | THE GUNNERS`
})

const AVAILABILITY = { a: 'Disponible', d: 'Duda', i: 'Lesionado', s: 'Sancionado', n: 'No disponible' } as const

const stats = computed(() => {
  const s = player.value?.statistics
  if (!s) return []
  const goalkeeper = player.value?.position === 'Portero'
  return [
    { label: 'Minutos', value: s.minutes },
    { label: 'Titularidades', value: s.starts },
    { label: 'Goles', value: s.goals },
    { label: 'Asistencias', value: s.assists },
    { label: 'Porterías a cero', value: s.cleanSheets },
    ...(goalkeeper ? [{ label: 'Paradas', value: s.saves }] : []),
    { label: 'Amarillas', value: s.yellowCards },
    { label: 'Rojas', value: s.redCards },
  ]
})
</script>

<template>
  <main>
    <template v-if="player">
      <SectionWrapper as="header" surface="dark" :pad="false" class="page-head">
        <SectionLabel>{{ player.position }}</SectionLabel>
        <DisplayTitle as="h1" size="display" accents>{{ player.name }}</DisplayTitle>
      </SectionWrapper>

      <SectionWrapper surface="dark" class="profile">
        <PlayerCard :player="player" bare class="profile__card" />

        <div class="profile__body">
          <section aria-labelledby="estado" class="profile__block">
            <h2 id="estado" class="profile__subtitle">Estado</h2>
            <p class="profile__status" :data-availability="player.availability">{{ AVAILABILITY[player.availability] }}</p>
            <TextBody v-if="player.news" size="small" muted>
              Nota de FPL (en inglés): <span lang="en">{{ player.news }}</span>
            </TextBody>
          </section>

          <section aria-labelledby="temporada" class="profile__block">
            <h2 id="temporada" class="profile__subtitle">Temporada {{ fpl.season.value }} en la Premier League</h2>
            <dl v-if="stats.length" class="profile__stats">
              <div v-for="s in stats" :key="s.label">
                <dt>{{ s.label }}</dt>
                <dd><DisplayNumber :value="s.value" size="h3" /></dd>
              </div>
            </dl>
            <TextBody v-else muted>Sin estadísticas disponibles.</TextBody>
            <DataNote :as-of="fpl.fetchedAt.value" :sources="FPL_SOURCES" provenance="fpl" :stale="fpl.stale.value" />
          </section>

          <section aria-labelledby="perfil" class="profile__block">
            <h2 id="perfil" class="profile__subtitle">Perfil</h2>
            <dl v-if="player.shirtNumber !== undefined || player.nationality" class="profile__facts">
              <div v-if="player.shirtNumber !== undefined">
                <dt>Dorsal</dt>
                <dd class="nums">{{ player.shirtNumber }}</dd>
              </div>
              <div v-if="player.nationality">
                <dt>Nacionalidad</dt>
                <dd>{{ player.nationality }}</dd>
              </div>
            </dl>
            <TextBody v-if="player.biography">{{ player.biography }}</TextBody>
            <TextBody v-else muted>Sin datos complementarios verificados para este jugador.</TextBody>
            <DataNote v-if="player.biography" :as-of="profilesAsOf" :sources="profileSources" provenance="complementario" />
          </section>

          <BaseButton variant="secondary" to="/plantilla">Toda la plantilla</BaseButton>
        </div>
      </SectionWrapper>
    </template>

    <SectionWrapper v-else surface="dark" class="page-head missing">
      <SectionLabel>La plantilla</SectionLabel>
      <DisplayTitle as="h1" size="display" accents>Jugador no encontrado</DisplayTitle>
      <TextBody size="lead" class="page-head__lead">No está en la plantilla actual: puede haber dejado el club o el enlace no es correcto.</TextBody>
      <div><BaseButton variant="secondary" to="/plantilla">Ver la plantilla</BaseButton></div>
    </SectionWrapper>
  </main>
</template>

<style scoped>
.profile.profile {
  row-gap: var(--sp-8);
  padding-top: 0;
}

.profile__body {
  display: grid;
  gap: var(--sp-8);
  align-content: start;
}

.profile__block {
  display: grid;
  gap: var(--sp-4);
}

.profile__subtitle {
  padding-top: var(--sp-4);
  border-top: 1px solid var(--line);
  font-size: var(--fs-lead);
  font-weight: 700;
}

.profile__status {
  font-size: var(--fs-h3);
  font-weight: 700;
}

.profile__status:not([data-availability='a']) {
  padding-left: var(--sp-3);
  border-left: 3px solid var(--c-red);
}

.profile__stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-5) var(--gutter);
}

.profile__facts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2) var(--sp-7);
}

.profile__facts dt,
.profile__stats dt {
  color: var(--muted);
  font-size: var(--fs-small);
}

.profile__facts dd {
  margin: 0;
  font-weight: 700;
}

.profile__stats dd {
  margin: 0;
}

.missing {
  min-height: 80svh;
}

@media (min-width: 768px) {
  .profile__stats {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .profile__card {
    grid-column: col 1 / col 5;
    align-self: start;
    position: sticky;
    top: var(--sp-9);
  }

  .profile__body {
    grid-column: col 6 / content-end;
  }
}
</style>
