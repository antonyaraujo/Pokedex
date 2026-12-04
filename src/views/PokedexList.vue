<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import PokemonCard from '@/components/PokemonCard.vue'
import { loadInitial, usePokedexState } from '@/composables/usePokedex'
import { getGenerations, getGenerationSpecies, getTypeMembers, normalizePokemonName } from '@/api/pokeApi'
import { typeColors } from '@/data/pokemons'
import { typeLabels } from '@/data/ptBr'

const router = useRouter()
const state = usePokedexState()
const searchQuery = ref('')
const showFilterModal = ref(false)
const filterType = ref('all')
const filterGeneration = ref('all')
const generations = ref([])
const generationsError = ref(false)
const members = ref([])
const filtering = ref(false)
const filterError = ref(false)
const filterAttempt = ref(0)
const page = ref(1)
const pageSize = 48

onMounted(loadInitial)

async function openFilters() {
  showFilterModal.value = true
  generationsError.value = false
  try {
    generations.value = await getGenerations()
  } catch {
    generationsError.value = true
  }
}

watch([filterType, filterGeneration, filterAttempt], async ([type, generation], _, onCleanup) => {
  let current = true
  onCleanup(() => { current = false })
  filtering.value = true
  filterError.value = false
  try {
    const selected = await Promise.all([
      type === 'all' ? null : getTypeMembers(type),
      generation === 'all' ? null : getGenerationSpecies(generation),
    ])
    if (current) members.value = selected.filter(Boolean)
  } catch {
    if (current) filterError.value = true
  } finally {
    if (current) filtering.value = false
  }
})

watch([searchQuery, filterType, filterGeneration], () => { page.value = 1 })

const filteredEntries = computed(() => {
  const query = normalizePokemonName(searchQuery.value)
  const number = /^#?\d+$/.test(query) ? Number(query.replace(/^#/, '')) : null
  return state.entries.filter(entry => {
    if (!members.value.every(ids => ids.has(entry.id))) return false
    if (number !== null) return entry.id === number
    return entry.name.includes(query) || normalizePokemonName(entry.label).includes(query)
  })
})

const pageCount = computed(() => Math.ceil(filteredEntries.value.length / pageSize))
const visibleEntries = computed(() => filteredEntries.value.slice((page.value - 1) * pageSize, page.value * pageSize))

function changePage(next) {
  page.value = next
  document.getElementById('search-input')?.scrollIntoView({ block: 'start' })
}
</script>

<template>
  <div class="pokedex-list">
    <!-- Header section -->
    <div class="header">
      <div class="title-row">
        <h1 class="title">Pokédex</h1>
        <div class="header-actions">
          <button @click="router.push('/about')" class="info-btn" title="Sobre o projeto">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
      <p class="subtitle">
        Busque um Pokémon pelo nome ou pelo número na Pokédex Nacional.
      </p>

      <!-- Search bar -->
      <div class="search-row">
        <div class="search-bar">
          <svg class="search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35" stroke-linecap="round"/>
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Nome ou número"
            aria-label="Buscar por nome ou número"
            id="search-input"
          />
        </div>
        <button @click="openFilters" class="filter-btn" id="filter-button" title="Filtros">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path d="M4 6h16M7 12h10M10 18h4" stroke-linecap="round"/>
          </svg>
        </button>
      </div>

      <div v-if="state.loaded && !filtering && !filterError" class="counter" aria-live="polite">
        {{ filteredEntries.length }} Pokémon
      </div>
    </div>

    <!-- Loading state -->
    <div v-if="state.loading || filtering" class="loading-state">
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
      <p>Carregando a Pokédex…</p>
    </div>

    <!-- Error state -->
    <div v-else-if="state.error || filterError" class="error-state">
      <p class="error-text">{{ state.error || 'Não foi possível aplicar os filtros com os dados da PokéAPI.' }}</p>
      <button @click="state.error ? loadInitial() : filterAttempt++" class="retry-btn">Tentar novamente</button>
    </div>

    <!-- Pokemon grid -->
    <div v-else class="grid-area">
      <div
        v-if="filteredEntries.length > 0"
        class="pokemon-grid"
      >
        <PokemonCard
          v-for="entry in visibleEntries"
          :key="entry.name"
          :entry="entry"
          :type="filterType"
          class="animate-card"
        />
      </div>

      <!-- Empty state -->
      <div v-else class="empty-state">
        <div class="empty-pokeball">
          <svg viewBox="0 0 100 100" fill="currentColor">
            <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" stroke-width="3"/>
            <rect x="2" y="48" width="96" height="4" fill="currentColor"/>
            <circle cx="50" cy="50" r="14" fill="none" stroke="currentColor" stroke-width="3"/>
            <circle cx="50" cy="50" r="6" fill="currentColor"/>
          </svg>
        </div>
        <p>Nenhum Pokémon encontrado</p>
      </div>
      <nav v-if="pageCount > 1" class="pagination" aria-label="Páginas da Pokédex">
        <button class="retry-btn" :disabled="page === 1" @click="changePage(page - 1)">Anterior</button>
        <span>Página {{ page }} / {{ pageCount }}</span>
        <button class="retry-btn" :disabled="page === pageCount" @click="changePage(page + 1)">Próxima</button>
      </nav>
    </div>

    <!-- Filter Modal -->
    <div v-if="showFilterModal" class="modal-overlay" @click.self="showFilterModal = false">
      <div class="modal-content animate-pop">
        <div class="modal-header">
          <h3 class="modal-title">Filtros</h3>
          <button @click="showFilterModal = false" class="close-btn" aria-label="Fechar filtros">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div class="filter-group">
          <label for="filter-type">Tipo</label>
          <select id="filter-type" v-model="filterType" class="filter-select">
            <option value="all">Todos os tipos</option>
            <option v-for="(_, type) in typeColors" :key="type" :value="type.toLowerCase()">{{ typeLabels[type] }}</option>
          </select>
        </div>

        <div class="filter-group">
          <label for="filter-generation">Geração</label>
          <select id="filter-generation" v-model="filterGeneration" class="filter-select">
            <option value="all">Todas as gerações</option>
            <option v-for="generation in generations" :key="generation.name" :value="generation.name">
              Geração {{ generation.name.replace('generation-', '').toUpperCase() }}
            </option>
          </select>
          <button v-if="generationsError" class="retry-btn" @click="openFilters">Tentar carregar gerações novamente</button>
        </div>

        <button @click="showFilterModal = false" class="apply-btn">Aplicar filtros</button>
      </div>
    </div>

  </div>
</template>

<style scoped>
.pokedex-list {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

/* ---- Header ---- */
.header {
  padding: 40px 28px 20px;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.title {
  font-size: 28px;
  font-weight: 800;
  color: #333;
  letter-spacing: -0.5px;
}

.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.info-btn {
  background: none;
  border: none;
  color: #B0B0B0;
  cursor: pointer;
  padding: 4px;
  border-radius: 50%;
  transition: color 0.2s, background 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.info-btn:hover {
  color: #4F5B93;
  background: #F0F2F8;
}

.info-btn svg {
  width: 24px;
  height: 24px;
}

.subtitle {
  font-size: 12px;
  color: #999;
  line-height: 1.5;
  margin-bottom: 20px;
  max-width: 260px;
}

/* Search */
.search-row {
  display: flex;
  gap: 10px;
}

.search-bar {
  flex: 1;
  display: flex;
  align-items: center;
  background: #F2F2F2;
  border-radius: 14px;
  padding: 0 14px;
  height: 44px;
  min-width: 0;
}

.search-icon {
  width: 18px;
  height: 18px;
  color: #B0B0B0;
  flex-shrink: 0;
}

.search-bar input {
  flex: 1;
  border: none;
  background: none;
  outline: none;
  font-size: 13px;
  color: #333;
  padding: 0 10px;
  font-family: inherit;
  min-width: 0;
}

.search-bar input::placeholder {
  color: #C0C0C0;
}

.filter-btn {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: #4F5B93;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  flex-shrink: 0;
}

.filter-btn svg {
  width: 20px;
  height: 20px;
  color: white;
}

.filter-btn:hover {
  background: #3D4A7A;
}

/* Counter */
.counter {
  display: flex;
  align-items: baseline;
  gap: 3px;
  margin-top: 14px;
  padding: 6px 14px;
  background: #F5F5F5;
  border-radius: 10px;
  width: fit-content;
}

/* ---- Grid ---- */
.grid-area {
  flex: 1;
  padding: 0 20px 24px;
}

.pokemon-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

/* ---- Loading ---- */
.loading-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 60px 20px;
}

.spinner {
  width: 36px;
  height: 36px;
  border: 3px solid #E8E8E8;
  border-top-color: #4F5B93;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p {
  font-size: 13px;
  color: #BBB;
  font-weight: 500;
}

/* ---- Error ---- */
.error-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px 20px;
  text-align: center;
}

.error-text {
  font-size: 13px;
  color: #CC4444;
  max-width: 240px;
}

.retry-btn {
  padding: 8px 24px;
  border-radius: 12px;
  background: #4F5B93;
  color: white;
  border: none;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.2s;
}

.retry-btn:hover {
  background: #3D4A7A;
}

/* ---- Animations ---- */
@keyframes cardIn {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.animate-card {
  animation: cardIn 0.35s ease-out both;
}
.animate-card:nth-child(1) { animation-delay: 0.02s; }
.animate-card:nth-child(2) { animation-delay: 0.06s; }
.animate-card:nth-child(3) { animation-delay: 0.10s; }
.animate-card:nth-child(4) { animation-delay: 0.14s; }
.animate-card:nth-child(5) { animation-delay: 0.18s; }
.animate-card:nth-child(6) { animation-delay: 0.22s; }
.animate-card:nth-child(7) { animation-delay: 0.26s; }
.animate-card:nth-child(8) { animation-delay: 0.30s; }
.animate-card:nth-child(9) { animation-delay: 0.34s; }
.animate-card:nth-child(10) { animation-delay: 0.38s; }
.animate-card:nth-child(n+11) { animation-delay: 0.42s; }

/* ---- Empty ---- */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-pokeball {
  width: 48px;
  height: 48px;
  color: #DDD;
  margin-bottom: 12px;
}

.empty-state p {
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
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.modal-title {
  font-size: 20px;
  font-weight: 800;
  color: #333;
}

.close-btn {
  background: #F0F0F0;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  cursor: pointer;
  transition: background 0.2s;
}

.close-btn:hover {
  background: #E5E5E5;
}

.close-btn svg {
  width: 18px;
  height: 18px;
}

.filter-group {
  margin-bottom: 20px;
}

.filter-group label {
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 10px;
}

.filter-select {
  width: 100%;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid #EAEAEA;
  background: #FFFFFF;
  font-size: 13px;
  font-weight: 600;
  color: #444;
  outline: none;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 16px center;
  background-size: 16px;
}

.filter-select:focus {
  border-color: #4F5B93;
}

.apply-btn {
  width: 100%;
  padding: 16px;
  border-radius: 16px;
  background: #4F5B93;
  color: white;
  border: none;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  margin-top: 12px;
  transition: background 0.2s;
}

.apply-btn:hover {
  background: #3D4A7A;
}

@keyframes pop {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

.animate-pop {
  animation: pop 0.2s cubic-bezier(0.16, 1, 0.3, 1) both;
}

/* ====== ADD POKEMON MODAL ====== */

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-block: 20px;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>
