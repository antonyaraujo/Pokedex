<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { deletePokemon } from '@/api/pokeApi'
import { typeColors, typeBgColors, getPokemonImageById } from '@/data/pokemons'
import { getCrawledData, crawlPokemon, isCrawled, loadInitial, usePokedexState, removeCrawled } from '@/composables/usePokedex'

const route = useRoute()
const router = useRouter()
const pokedexState = usePokedexState()

const pokemon = ref(null)
const loading = ref(false)
const crawling = ref(false)
const deleting = ref(false)
const error = ref(null)
const showDeleteModal = ref(false)

const activeTab = ref('stats')

const pokemonName = computed(() => decodeURIComponent(route.params.name || ''))

async function loadPokemon() {
  const name = pokemonName.value
  if (!name) return

  // Make sure initial data is loaded
  if (!pokedexState.initialLoaded) {
    loading.value = true
    await loadInitial()
    loading.value = false
  }

  // Check if already crawled
  const data = getCrawledData(name)
  if (data) {
    pokemon.value = data
    return
  }

  // Not crawled — trigger crawl
  crawling.value = true
  error.value = null
  try {
    const result = await crawlPokemon(name)
    if (result) {
      pokemon.value = result
    } else {
      error.value = `Could not crawl "${name}". Try again.`
    }
  } catch (err) {
    console.error('Crawl failed:', err)
    error.value = err.message || 'Crawl failed'
  } finally {
    crawling.value = false
  }
}

onMounted(loadPokemon)
watch(() => route.params.name, loadPokemon)

// Computed helpers
const formattedNumber = computed(() => {
  if (!pokemon.value?.national_number) return ''
  return `#${String(pokemon.value.national_number).padStart(3, '0')}`
})

const primaryType = computed(() => pokemon.value?.types?.[0] || 'Normal')
const heroColor = computed(() => typeBgColors[primaryType.value] || '#C6C6A7')
const badgeColor = computed(() => typeColors[primaryType.value] || '#A8A77A')

const imageUrl = computed(() => {
  if (!pokemon.value?.national_number) return ''
  return getPokemonImageById(pokemon.value.national_number)
})

const totalStats = computed(() => {
  if (!pokemon.value?.stats) return 0
  const s = pokemon.value.stats
  return (s.hp || 0) + (s.attack || 0) + (s.defense || 0) + (s.sp_atk || 0) + (s.sp_def || 0) + (s.speed || 0)
})

const maxStat = 200

const statLabels = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  sp_atk: 'Sp. Atk',
  sp_def: 'Sp. Def',
  speed: 'Speed',
}

function statBarColor(value) {
  if (value < 50) return typeColors[primaryType.value] + '60'
  return typeColors[primaryType.value]
}

function goBack() {
  router.push({ name: 'pokedex' })
}

function handleDelete() {
  const name = pokemonName.value
  if (!name || deleting.value) return
  showDeleteModal.value = true
}

async function confirmDelete() {
  const name = pokemonName.value
  if (!name) return
  
  showDeleteModal.value = false
  deleting.value = true
  try {
    await deletePokemon(name)
    removeCrawled(name)
    goBack()
  } catch (err) {
    console.error('Error deleting:', err)
    alert(err.message || 'Failed to delete Pokémon')
  } finally {
    deleting.value = false
  }
}

// Evolution lookups
const evolutionPrevious = computed(() => {
  if (!pokemon.value?.evolution?.previous) return null
  const prevData = getCrawledData(pokemon.value.evolution.previous)
  return {
    name: pokemon.value.evolution.previous,
    isCrawled: !!prevData,
    data: prevData,
  }
})

const evolutionNext = computed(() => {
  let nextList = pokemon.value?.evolution?.next
  if (!nextList) return []
  if (!Array.isArray(nextList)) {
    nextList = [nextList]
  }
  return nextList.filter(Boolean).map(name => {
    const nextData = getCrawledData(name)
    return {
      name,
      isCrawled: !!nextData,
      data: nextData,
    }
  })
})

const tabs = [
  { id: 'about', label: 'About' },
  { id: 'stats', label: 'Base Stats' },
  { id: 'evolution', label: 'Evolution' },
]
</script>

<template>
  <div class="pokemon-detail-wrapper">
    <!-- Loading / Crawling state -->
    <div v-if="loading || crawling" class="state-screen">
      <div class="pokeball-spinner">
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 5,50 A 45,45 0 0,1 95,50 Z" fill="#FF4B4B" />
          <path d="M 5,50 A 45,45 0 0,0 95,50 Z" fill="#FFFFFF" />
          <line x1="5" y1="50" x2="95" y2="50" stroke="#333333" stroke-width="8" />
          <circle cx="50" cy="50" r="45" stroke="#333333" stroke-width="8" fill="none" />
          <circle cx="50" cy="50" r="14" fill="#FFFFFF" stroke="#333333" stroke-width="8" />
          <circle cx="50" cy="50" r="5" fill="#FFFFFF" stroke="#BBBBBB" stroke-width="2" />
        </svg>
      </div>
      <p v-if="crawling" class="state-text">
        Discovering <strong>{{ pokemonName }}</strong>...
      </p>
      <p v-else class="state-text">Loading...</p>
      <p v-if="crawling" class="state-sub">Crawling data from Bulbapedia</p>
    </div>

  <!-- Error state -->
  <div v-else-if="error" class="state-screen">
    <p class="error-text">{{ error }}</p>
    <div class="state-btns">
      <button @click="loadPokemon" class="action-btn">Retry</button>
      <button @click="goBack" class="back-link">Back to Pokédex</button>
    </div>
  </div>

  <!-- Detail view -->
  <div class="detail-view" v-else-if="pokemon">
    <!-- Hero header -->
    <div class="hero" :style="{ backgroundColor: heroColor }">
      <div class="hero-pokeball">
        <svg viewBox="0 0 100 100" fill="currentColor">
          <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" stroke-width="2.5"/>
          <rect x="2" y="48" width="96" height="4" fill="currentColor"/>
          <circle cx="50" cy="50" r="14" fill="none" stroke="currentColor" stroke-width="2.5"/>
          <circle cx="50" cy="50" r="6" fill="currentColor"/>
        </svg>
      </div>

      <div class="hero-top">
        <button @click="goBack" class="back-btn" id="back-button">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button @click="handleDelete" class="delete-btn" :disabled="deleting" title="Delete Pokémon">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>

      <div class="hero-title">
        <h1>{{ pokemon.name }}</h1>
        <span class="hero-number">{{ formattedNumber }}</span>
      </div>

      <div class="hero-types">
        <span
          v-for="type in pokemon.types"
          :key="type"
          class="type-badge"
          :style="{ backgroundColor: typeColors[type] + 'AA' }"
        >
          {{ type }}
        </span>
      </div>

      <div class="hero-image">
        <img :src="imageUrl" :alt="pokemon.name" />
      </div>
    </div>

    <!-- Content area -->
    <div class="content-area">
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab"
          :class="{ active: activeTab === tab.id }"
          :style="activeTab === tab.id ? { color: badgeColor, borderColor: badgeColor } : {}"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="tab-content">
        <!-- About -->
        <div v-if="activeTab === 'about'" class="about-section">
          <div class="info-row">
            <span class="info-label">Species</span>
            <span class="info-value">{{ pokemon.category }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">National №</span>
            <span class="info-value">{{ pokemon.national_number }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Abilities</span>
            <span class="info-value">
              {{ pokemon.abilities?.map(a => a.name).join(', ') }}
            </span>
          </div>
          <div v-for="(ability, i) in pokemon.abilities" :key="i" class="info-row">
            <span class="info-label">{{ ability.name }}</span>
            <span class="info-value info-tag" v-if="ability.category || ability.type">
              {{ ability.category || ability.type }}
            </span>
          </div>
        </div>

        <!-- Stats -->
        <div v-if="activeTab === 'stats'" class="stats-section">
          <div v-for="(value, key) in pokemon.stats" :key="key" class="stat-row">
            <span class="stat-label">{{ statLabels[key] || key }}</span>
            <span class="stat-value">{{ value }}</span>
            <div class="stat-bar-bg">
              <div
                class="stat-bar-fill"
                :style="{
                  width: `${Math.min((value / maxStat) * 100, 100)}%`,
                  backgroundColor: statBarColor(value),
                }"
              ></div>
            </div>
          </div>

          <div class="stat-row stat-total">
            <span class="stat-label">Total</span>
            <span class="stat-value total-val">{{ totalStats }}</span>
            <div class="stat-bar-bg">
              <div
                class="stat-bar-fill"
                :style="{
                  width: `${Math.min((totalStats / (maxStat * 6)) * 100, 100)}%`,
                  backgroundColor: badgeColor,
                }"
              ></div>
            </div>
          </div>
        </div>

        <!-- Evolution -->
        <div v-if="activeTab === 'evolution'" class="evolution-section">
          <div v-if="pokemon.evolution?.previous || evolutionNext.length > 0" class="evolution-flow">
            <!-- Row 1: Previous -> Current -->
            <div class="evo-row">
              <div v-if="evolutionPrevious" class="evo-step">
                <router-link
                  :to="{ name: 'pokemon-detail', params: { name: evolutionPrevious.name } }"
                  class="evo-card"
                >
                  <div class="evo-img">
                    <img
                      v-if="evolutionPrevious.isCrawled && evolutionPrevious.data?.national_number"
                      :src="getPokemonImageById(evolutionPrevious.data.national_number)"
                      :alt="evolutionPrevious.name"
                    />
                    <div v-else class="evo-placeholder">?</div>
                  </div>
                  <span class="evo-name">{{ evolutionPrevious.name }}</span>
                </router-link>
                <div class="evo-arrow">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path d="M9 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
              </div>

              <!-- Current -->
              <div class="evo-step">
                <div class="evo-card evo-current" :style="{ borderColor: badgeColor + '40' }">
                  <div class="evo-img">
                    <img :src="imageUrl" :alt="pokemon.name" />
                  </div>
                  <span class="evo-name evo-name-current">{{ pokemon.name }}</span>
                </div>
              </div>
            </div>

            <!-- Row 2: Next Evolutions (vertical branching) -->
            <div v-if="evolutionNext.length > 0" class="evo-next-section">
              <div class="evo-down-arrow">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path d="M19 9l-7 7-7-7" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <h4 class="evo-next-title" :style="{ color: badgeColor }">Evolves Into</h4>
              <div class="evo-next-grid">
                <router-link
                  v-for="next in evolutionNext"
                  :key="next.name"
                  :to="{ name: 'pokemon-detail', params: { name: next.name } }"
                  class="evo-card"
                >
                  <div class="evo-img">
                    <img
                      v-if="next.isCrawled && next.data?.national_number"
                      :src="getPokemonImageById(next.data.national_number)"
                      :alt="next.name"
                    />
                    <div v-else class="evo-placeholder">?</div>
                  </div>
                  <span class="evo-name">{{ next.name }}</span>
                </router-link>
              </div>
            </div>
          </div>
          <div v-else class="no-evo">
            <p>This Pokémon does not evolve.</p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Fallback -->
  <div v-else class="state-screen">
    <p class="state-text">Pokémon not found</p>
    <button @click="goBack" class="action-btn">Back to Pokédex</button>
  </div>
  <!-- Custom Delete Modal -->
  <div v-if="showDeleteModal" class="modal-overlay">
    <div class="modal-content animate-pop">
      <h3 class="modal-title">Delete Pokémon</h3>
      <p class="modal-text">Are you sure you want to delete <strong>{{ pokemonName }}</strong> from your Pokédex? This action cannot be undone.</p>
      <div class="modal-actions">
        <button @click="showDeleteModal = false" class="modal-btn-cancel">Cancel</button>
        <button @click="confirmDelete" class="modal-btn-confirm">Delete</button>
      </div>
    </div>
  </div>
  </div>
</template>

<style scoped>
.pokemon-detail-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  height: 100%;
}

.detail-view {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

/* ====== STATE SCREENS ====== */
.state-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  padding: 40px 28px;
  text-align: center;
  gap: 12px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #E8E8E8;
  border-top-color: #4F5B93;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 8px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.state-text {
  font-size: 14px;
  color: #777;
  font-weight: 500;
}

.state-text strong {
  color: #333;
}

.state-sub {
  font-size: 11px;
  color: #BBB;
}

.error-text {
  font-size: 13px;
  color: #CC4444;
  max-width: 240px;
}

.state-btns {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.action-btn {
  padding: 10px 28px;
  border-radius: 14px;
  background: #4F5B93;
  color: white;
  border: none;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.2s;
}

.action-btn:hover {
  background: #3D4A7A;
}

.back-link {
  background: none;
  border: none;
  font-size: 12px;
  color: #999;
  cursor: pointer;
  font-family: inherit;
  text-decoration: underline;
}

/* ====== HERO ====== */
.hero {
  position: relative;
  padding: 16px 24px 60px;
  overflow: hidden;
  flex-shrink: 0;
}

.hero-pokeball {
  position: absolute;
  top: -20px;
  right: -20px;
  width: 160px;
  height: 160px;
  opacity: 0.1;
  color: white;
  pointer-events: none;
}

.hero-top {
  position: relative;
  z-index: 2;
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.back-btn, .delete-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  color: rgba(255,255,255,0.85);
  border-radius: 10px;
  transition: background 0.2s, color 0.2s;
  margin-left: -8px;
}

.delete-btn {
  margin-left: 0;
  margin-right: -8px;
}

.back-btn:hover, .delete-btn:hover {
  background: rgba(255,255,255,0.15);
}

.delete-btn:hover {
  color: #FF5252;
  background: rgba(255, 82, 82, 0.15);
}

.delete-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.back-btn svg, .delete-btn svg {
  width: 20px;
  height: 20px;
}

.hero-title {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  position: relative;
  z-index: 2;
}

.hero-title h1 {
  font-size: 26px;
  font-weight: 800;
  color: white;
  letter-spacing: -0.3px;
}

.hero-number {
  font-size: 14px;
  font-weight: 800;
  color: rgba(255,255,255,0.6);
}

.hero-types {
  display: flex;
  gap: 6px;
  margin-top: 6px;
  position: relative;
  z-index: 2;
}

.type-badge {
  padding: 3px 14px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  color: white;
  text-transform: capitalize;
}

.hero-image {
  display: flex;
  justify-content: center;
  position: relative;
  z-index: 3;
  margin-top: 8px;
  margin-bottom: -48px;
}

.hero-image img {
  width: 160px;
  height: 160px;
  object-fit: contain;
  filter: drop-shadow(0 6px 16px rgba(0,0,0,0.18));
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

/* ====== CONTENT ====== */
.content-area {
  flex: 1;
  background: white;
  border-radius: 28px 28px 0 0;
  margin-top: -16px;
  position: relative;
  z-index: 4;
  padding: 48px 24px 24px;
}

/* Tabs */
.tabs {
  display: flex;
  border-bottom: 1px solid #F0F0F0;
  margin-bottom: 20px;
}

.tab {
  flex: 1;
  padding: 0 0 10px;
  font-size: 12px;
  font-weight: 600;
  color: #B0B0B0;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
  text-align: center;
  font-family: inherit;
}

.tab:hover { color: #666; }
.tab.active { border-bottom-style: solid; }

/* About */
.about-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.info-row {
  display: flex;
  align-items: baseline;
  gap: 16px;
}

.info-label {
  width: 90px;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  color: #B0B0B0;
}

.info-value {
  font-size: 13px;
  font-weight: 500;
  color: #555;
  flex: 1;
}

.info-tag {
  font-size: 10px;
  color: #999;
  font-weight: 600;
}

/* Stats */
.stats-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-label {
  width: 65px;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 500;
  color: #B0B0B0;
  text-align: right;
}

.stat-value {
  width: 32px;
  font-size: 13px;
  font-weight: 700;
  color: #444;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.stat-bar-bg {
  flex: 1;
  height: 5px;
  background: #F0F0F0;
  border-radius: 3px;
  overflow: hidden;
}

.stat-bar-fill {
  height: 100%;
  border-radius: 3px;
  animation: growBar 0.7s ease-out;
}

@keyframes growBar {
  from { width: 0%; }
}

.stat-total {
  padding-top: 10px;
  border-top: 1px solid #F0F0F0;
}

.total-val {
  font-weight: 800;
}

/* Evolution */
.evolution-section {
  padding: 8px 0;
}

.evolution-flow {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.evo-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.evo-step {
  display: flex;
  align-items: center;
  gap: 4px;
}

.evo-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px;
  border-radius: 16px;
  text-decoration: none;
  transition: background 0.2s;
}

.evo-card:hover { background: #F5F5F5; }

.evo-current {
  background: #F5F5F5;
  border: 2px solid transparent;
}

.evo-img {
  width: 56px;
  height: 56px;
}

.evo-img img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.evo-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #EFEFEF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #CCC;
  font-weight: 700;
}

.evo-name {
  font-size: 10px;
  font-weight: 600;
  color: #999;
  margin-top: 4px;
}

.evo-name-current {
  color: #444;
  font-weight: 700;
}

.evo-arrow {
  width: 16px;
  height: 16px;
  color: #CCC;
  flex-shrink: 0;
}

.evo-arrow svg {
  width: 100%;
  height: 100%;
}

.evo-next-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.evo-down-arrow {
  width: 20px;
  height: 20px;
  color: #CCC;
  margin-bottom: 8px;
  animation: bounceDown 1.5s infinite;
  flex-shrink: 0;
}

@keyframes bounceDown {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(3px); }
}

.evo-next-title {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
}

.evo-next-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  width: 100%;
}

.no-evo {
  text-align: center;
  padding: 32px 0;
}

.no-evo p {
  font-size: 13px;
  color: #BBB;
}

/* ====== MODAL ====== */
.modal-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(2px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.modal-content {
  background: #FFFFFF;
  border-radius: 20px;
  padding: 24px;
  width: 100%;
  max-width: 300px;
  box-shadow: 0 12px 40px rgba(0,0,0,0.2);
  text-align: center;
}

.modal-title {
  font-size: 16px;
  font-weight: 800;
  color: #333;
  margin-bottom: 8px;
}

.modal-text {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  margin-bottom: 24px;
}

.modal-actions {
  display: flex;
  gap: 12px;
}

.modal-btn-cancel, .modal-btn-confirm {
  flex: 1;
  padding: 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s;
  font-family: inherit;
}

.modal-btn-cancel {
  background: #F0F0F0;
  color: #666;
}

.modal-btn-confirm {
  background: #FF4444;
  color: white;
}

.modal-btn-cancel:hover, .modal-btn-confirm:hover {
  opacity: 0.85;
}

@keyframes pop {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

.animate-pop {
  animation: pop 0.2s ease-out both;
}
</style>
