<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPokemonByName, getEvolution, getMoveGroups } from '@/api/pokeApi'
import { typeColors, typeBgColors, getPokemonImageById } from '@/data/pokemons'
import { typeLabels } from '@/data/ptBr'

const route = useRoute()
const router = useRouter()
const pokemon = ref(null)
const loading = ref(true)
const error = ref(false)
const attempt = ref(0)
const activeTab = ref('stats')
const evolution = ref(null)
const evolutionLoading = ref(false)
const evolutionError = ref(false)
const evolutionAttempt = ref(0)
const moveGroups = ref([])
const movesLoading = ref(false)
const movesError = ref(false)
const movesAttempt = ref(0)

watch([() => route.params.name, attempt], async ([name], _, onCleanup) => {
  let current = true
  onCleanup(() => { current = false })
  pokemon.value = null
  activeTab.value = 'stats'
  loading.value = true
  error.value = false
  try {
    if (!name) return
    const result = await getPokemonByName(name)
    if (current) pokemon.value = result
  } catch {
    if (current) error.value = true
  } finally {
    if (current) loading.value = false
  }
}, { immediate: true })

watch([pokemon, activeTab, evolutionAttempt], async ([entry, tab], _, onCleanup) => {
  evolution.value = null
  evolutionError.value = false
  evolutionLoading.value = false
  if (!entry || tab !== 'evolution') return

  let current = true
  onCleanup(() => { current = false })
  evolutionLoading.value = true
  try {
    const result = await getEvolution(entry)
    if (current) evolution.value = result
  } catch {
    if (current) evolutionError.value = true
  } finally {
    if (current) evolutionLoading.value = false
  }
})

watch([pokemon, activeTab, movesAttempt], async ([entry, tab], _, onCleanup) => {
  if (!entry || tab !== 'moves') return

  let current = true
  onCleanup(() => { current = false })
  movesLoading.value = true
  movesError.value = false
  try {
    const groups = await getMoveGroups(entry.moves)
    if (current) moveGroups.value = groups
  } catch {
    if (current) movesError.value = true
  } finally {
    if (current) movesLoading.value = false
  }
})

const formattedNumber = computed(() => `#${String(pokemon.value.national_number).padStart(3, '0')}`)
const primaryType = computed(() => pokemon.value?.types[0])
const heroColor = computed(() => typeBgColors[primaryType.value] ?? '#C6C6A7')
const badgeColor = computed(() => typeColors[primaryType.value] ?? '#A8A77A')
const totalStats = computed(() => Object.values(pokemon.value.stats).reduce((total, value) => total + value, 0))
const evolutionPrevious = computed(() => evolution.value?.previous)
const evolutionNext = computed(() => evolution.value?.next ?? [])
const maxStat = 255

const statLabels = {
  hp: 'PS',
  attack: 'Ataque',
  defense: 'Defesa',
  sp_atk: 'Atq. Esp.',
  sp_def: 'Def. Esp.',
  speed: 'Velocidade',
}

function statBarColor(value) {
  return value < 50 ? badgeColor.value + '60' : badgeColor.value
}

function goBack() {
  router.push({ name: 'pokedex' })
}

const tabs = [
  { id: 'about', label: 'Sobre' },
  { id: 'stats', label: 'Atributos' },
  { id: 'evolution', label: 'Evolução' },
  { id: 'moves', label: 'Movimentos' },
]
</script>

<template>
  <div class="pokemon-detail-wrapper">
    <!-- Loading state -->
    <div v-if="loading" class="state-screen">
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
      <p class="state-text">Carregando Pokémon…</p>
    </div>

  <!-- Error state -->
  <div v-else-if="error" class="state-screen">
    <p class="error-text">Não foi possível carregar este Pokémon pela PokéAPI.</p>
    <div class="state-btns">
      <button @click="attempt++" class="action-btn">Tentar novamente</button>
      <button @click="goBack" class="back-link">Voltar à Pokédex</button>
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
        <button @click="goBack" class="back-btn" id="back-button" aria-label="Voltar à Pokédex">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/>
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
          :style="{ backgroundColor: (typeColors[type] ?? badgeColor) + 'AA' }"
        >
          {{ typeLabels[type] ?? type }}
        </span>
      </div>

      <div class="hero-image">
        <img v-if="pokemon.image" :src="pokemon.image" :alt="pokemon.name" />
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
          <p v-if="pokemon.description" :lang="pokemon.descriptionLang">{{ pokemon.description }}</p>
          <div class="info-row">
            <span class="info-label">Categoria</span>
            <span class="info-value" :lang="pokemon.categoryLang">{{ pokemon.category }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Nº nacional</span>
            <span class="info-value">{{ pokemon.national_number }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Geração</span>
            <span class="info-value">{{ pokemon.generation }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Altura</span>
            <span class="info-value">{{ pokemon.height.toLocaleString('pt-BR') }} m</span>
          </div>
          <div class="info-row">
            <span class="info-label">Peso</span>
            <span class="info-value">{{ pokemon.weight.toLocaleString('pt-BR') }} kg</span>
          </div>
          <h3 v-if="pokemon.abilities.length">Habilidades</h3>
          <div v-for="(ability, i) in pokemon.abilities" :key="i" class="info-row">
            <span class="info-label">{{ ability.name }}</span>
            <span class="info-value info-tag" v-if="ability.category || ability.type">
              {{ ability.category || ability.type }}
            </span>
          </div>
          <template v-if="pokemon.varieties.length > 1">
            <h3>Formas</h3>
            <ul class="resource-list">
              <li v-for="variety in pokemon.varieties" :key="variety.id">
                <span v-if="variety.id === pokemon.varietyId">{{ variety.label }}</span>
                <router-link v-else :to="{ name: 'pokemon-detail', params: { name: variety.name } }">
                  {{ variety.label }}
                </router-link>
              </li>
            </ul>
          </template>
        </div>

        <div v-if="activeTab === 'moves'" class="moves-section">
          <p v-if="movesLoading" role="status">Carregando os tipos dos movimentos…</p>
          <div v-else-if="movesError">
            <p role="alert">Não foi possível carregar os tipos dos movimentos pela PokéAPI.</p>
            <button class="action-btn" @click="movesAttempt++">Tentar novamente</button>
          </div>
          <template v-else-if="moveGroups.length">
            <section
              v-for="group in moveGroups"
              :key="group.type ?? 'unclassified'"
              class="move-group"
              :style="{
                '--move-accent': typeColors[group.type] ?? '#A8A7A0',
                '--move-tint': typeBgColors[group.type] ?? '#E5E7EB',
              }"
            >
              <h3 class="move-type">{{ group.label }}</h3>
              <ul class="move-list">
                <li v-for="move in group.moves" :key="move.name" :lang="move.lang">{{ move.label }}</li>
              </ul>
            </section>
          </template>
          <p v-else>Nenhum movimento listado na PokéAPI.</p>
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
          <p v-if="evolutionLoading" role="status">Carregando evoluções…</p>
          <div v-else-if="evolutionError">
            <p>Não foi possível carregar as evoluções pela PokéAPI.</p>
            <button class="action-btn" @click="evolutionAttempt++">Tentar novamente</button>
          </div>
          <div v-else-if="evolutionPrevious || evolutionNext.length" class="evolution-flow">
            <!-- Row 1: Previous -> Current -->
            <div class="evo-row">
              <div v-if="evolutionPrevious" class="evo-step">
                <router-link
                  :to="{ name: 'pokemon-detail', params: { name: evolutionPrevious.name } }"
                  class="evo-card"
                >
                  <div class="evo-img">
                    <img
                      :src="getPokemonImageById(evolutionPrevious.id)"
                      :alt="evolutionPrevious.name"
                    />
                  </div>
                  <span class="evo-name">{{ evolutionPrevious.label }}</span>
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
                    <img v-if="pokemon.image" :src="pokemon.image" :alt="pokemon.name" />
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
              <h4 class="evo-next-title" :style="{ color: badgeColor }">Evolui para</h4>
              <div class="evo-next-grid">
                <router-link
                  v-for="next in evolutionNext"
                  :key="next.name"
                  :to="{ name: 'pokemon-detail', params: { name: next.name } }"
                  class="evo-card"
                >
                  <div class="evo-img">
                    <img
                      :src="getPokemonImageById(next.id)"
                      :alt="next.name"
                    />
                  </div>
                  <span class="evo-name">{{ next.label }}</span>
                </router-link>
              </div>
            </div>
          </div>
          <div v-else class="no-evo">
            <p>Nenhuma evolução listada na PokéAPI.</p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Fallback -->
  <div v-else class="state-screen">
    <p class="state-text">Pokémon não encontrado</p>
    <button @click="goBack" class="action-btn">Voltar à Pokédex</button>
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

.resource-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  padding-left: 20px;
}

.moves-section {
  display: grid;
  gap: 12px;
}

.move-group {
  padding: 12px;
  border-inline-start: 3px solid var(--move-accent);
  border-radius: 12px;
  background: color-mix(in srgb, var(--move-tint) 28%, white);
}

.move-type {
  display: inline-block;
  margin: 0 0 8px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--move-tint);
  color: #262626;
  font-size: 12px;
  font-weight: 800;
}

.move-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.move-list li {
  padding: 4px 9px;
  border: 1px solid var(--move-tint);
  border-radius: 999px;
  background: color-mix(in srgb, var(--move-tint) 45%, white);
  color: #333;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.about-section h3 {
  margin-top: 12px;
}
</style>
