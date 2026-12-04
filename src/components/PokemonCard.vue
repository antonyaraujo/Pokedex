<script setup>
import { computed, ref } from 'vue'
import { formatName } from '@/api/pokeApi'
import { getPokemonImageById, typeBgColors } from '@/data/pokemons'

const props = defineProps({
  entry: { type: Object, required: true },
  type: { type: String, default: 'all' },
})

const imageFailed = ref(false)
const number = computed(() => String(props.entry.id).padStart(3, '0'))
const bgColor = computed(() => typeBgColors[formatName(props.type)] ?? '#E5E7EB')
</script>

<template>
  <router-link
    :to="{ name: 'pokemon-detail', params: { name: entry.name } }"
    class="pokemon-card"
    :id="`pokemon-card-${entry.name}`"
    :style="{ backgroundColor: bgColor }"
  >
    <!-- Pokeball watermark -->
    <div class="pokeball-wm">
      <svg viewBox="0 0 100 100" fill="currentColor">
        <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" stroke-width="3"/>
        <rect x="2" y="48" width="96" height="4" fill="currentColor"/>
        <circle cx="50" cy="50" r="14" fill="none" stroke="currentColor" stroke-width="3"/>
        <circle cx="50" cy="50" r="6" fill="currentColor"/>
      </svg>
    </div>

    <div v-if="!imageFailed" class="card-image">
      <img :src="getPokemonImageById(entry.id)" alt="" loading="lazy" decoding="async" @error="imageFailed = true" />
    </div>

    <div v-else class="card-silhouette">
      <svg viewBox="0 0 100 100" class="silhouette-icon">
        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-width="3" opacity="0.3"/>
        <rect x="6" y="48" width="88" height="4" fill="currentColor" opacity="0.3"/>
        <circle cx="50" cy="50" r="12" fill="none" stroke="currentColor" stroke-width="3" opacity="0.3"/>
        <circle cx="50" cy="50" r="5" fill="currentColor" opacity="0.3"/>
        <text x="50" y="58" text-anchor="middle" font-size="32" font-weight="800" fill="currentColor" opacity="0.25">?</text>
      </svg>
    </div>

    <!-- Info -->
    <div class="card-info">
      <span class="card-name">{{ entry.label }}</span>
      <span class="card-number">#{{ number }}</span>
    </div>
  </router-link>
</template>

<style scoped>
.pokemon-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  border-radius: 16px;
  padding: 12px 8px 10px;
  cursor: pointer;
  transition: all 0.25s ease;
  position: relative;
  overflow: hidden;
  text-decoration: none;
  min-width: 0;
}

.pokemon-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
}

.pokemon-card:active {
  transform: translateY(-1px) scale(0.98);
}

.pokeball-wm {
  position: absolute;
  bottom: -12px;
  right: -12px;
  width: 64px;
  height: 64px;
  opacity: 0.12;
  color: white;
  pointer-events: none;
}

/* Crawled image */
.card-image {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 1;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.3s ease;
  filter: drop-shadow(0 3px 6px rgba(0,0,0,0.15));
}

.pokemon-card:hover .card-image img {
  transform: scale(1.08);
}

/* Silhouette icon */
.card-silhouette {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 1;
}

.silhouette-icon {
  width: 60px;
  height: 60px;
  color: rgba(0,0,0,0.35);
}

/* Info */
.card-info {
  text-align: center;
  position: relative;
  z-index: 1;
  margin-top: 4px;
}

.card-name {
  display: block;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.2;
}

.pokemon-card:not(.is-shadow) .card-name {
  color: rgba(0,0,0,0.7);
}

.card-number {
  display: block;
  font-size: 10px;
  font-weight: 600;
  color: rgba(0,0,0,0.35);
  margin-top: 1px;
}

</style>
