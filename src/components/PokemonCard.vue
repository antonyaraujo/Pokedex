<script setup>
import { computed } from 'vue'
import { getPokemonImageById, typeBgColors } from '@/data/pokemons'

const props = defineProps({
  name: { type: String, required: true },
  isCrawled: { type: Boolean, default: false },
  data: { type: Object, default: null },
})

const formattedNumber = computed(() => {
  if (!props.data?.national_number) return ''
  return String(props.data.national_number).padStart(3, '0')
})

const bgColor = computed(() => {
  if (!props.isCrawled || !props.data?.types?.[0]) return '#D5D8DC'
  return typeBgColors[props.data.types[0]] || '#C6C6A7'
})

const imageUrl = computed(() => {
  if (!props.data?.national_number) return ''
  return getPokemonImageById(props.data.national_number)
})
</script>

<template>
  <router-link
    :to="{ name: 'pokemon-detail', params: { name: name } }"
    class="pokemon-card"
    :class="{ 'is-shadow': !isCrawled }"
    :id="`pokemon-card-${name}`"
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

    <!-- Crawled: real image -->
    <div v-if="isCrawled && imageUrl" class="card-image">
      <img :src="imageUrl" :alt="name" loading="lazy" />
    </div>

    <!-- Uncrawled: silhouette with question mark -->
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
      <span class="card-name">{{ name }}</span>
      <span v-if="isCrawled && formattedNumber" class="card-number">{{ formattedNumber }}</span>
      <span v-else class="card-discover">Tap to discover</span>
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

/* Shadow / uncrawled state */
.is-shadow {
  background: #D5D8DC !important;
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

.is-shadow .card-name {
  color: rgba(0,0,0,0.45);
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

.card-discover {
  display: block;
  font-size: 9px;
  font-weight: 600;
  color: rgba(0,0,0,0.25);
  margin-top: 2px;
  font-style: italic;
}
</style>
