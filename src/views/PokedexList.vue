<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import PokemonCard from '@/components/PokemonCard.vue'
import { loadInitial, getAllEntries, usePokedexState, crawlPokemon } from '@/composables/usePokedex'

const state = usePokedexState()
const router = useRouter()

const searchQuery = ref('')
const showFilterModal = ref(false)

const filterStatus = ref('all') // 'all', 'crawled', 'uncrawled'
const filterCategory = ref('all')
const filterType = ref('all')

const showAddModal = ref(false)
const newPokemonName = ref('')
const isAdding = ref(false)
const addError = ref('')

async function handleAddPokemon() {
  const name = newPokemonName.value.trim()
  if (!name) return

  isAdding.value = true
  addError.value = ''

  try {
    const result = await crawlPokemon(name)
    if (result) {
      showAddModal.value = false
      newPokemonName.value = ''
      router.push({ name: 'pokemon-detail', params: { name: result.name } })
    } else {
      addError.value = `Could not find or crawl "${name}".`
    }
  } catch (err) {
    console.error('Crawl failed:', err)
    addError.value = err.message || 'Failed to fetch Pokémon'
  } finally {
    isAdding.value = false
  }
}

onMounted(() => {
  loadInitial(true)
})

const entries = computed(() => {
  return getAllEntries()
})

const availableCategories = computed(() => {
  const cats = new Set()
  entries.value.forEach(e => {
    if (e.isCrawled && e.data?.category) cats.add(e.data.category)
  })
  return Array.from(cats).sort()
})

const availableTypes = computed(() => {
  const types = new Set()
  entries.value.forEach(e => {
    if (e.isCrawled && e.data?.types) {
      e.data.types.forEach(t => types.add(t))
    }
  })
  return Array.from(types).sort()
})

const filteredEntries = computed(() => {
  let result = entries.value

  // Status Filter
  if (filterStatus.value === 'crawled') {
    result = result.filter(e => e.isCrawled)
  } else if (filterStatus.value === 'uncrawled') {
    result = result.filter(e => !e.isCrawled)
  }

  // Category Filter
  if (filterCategory.value !== 'all') {
    result = result.filter(e => e.isCrawled && e.data?.category === filterCategory.value)
  }

  // Type Filter
  if (filterType.value !== 'all') {
    result = result.filter(e => e.isCrawled && e.data?.types?.includes(filterType.value))
  }

  // Text Search
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim()
    result = result.filter(e => {
      const matchName = e.name.toLowerCase().includes(q)
      const matchNumber = e.data?.national_number && String(e.data.national_number).includes(q)
      return matchName || matchNumber
    })
  }

  return result
})

const crawledCount = computed(() => entries.value.filter(e => e.isCrawled).length)
const totalCount = computed(() => entries.value.length)
</script>

<template>
  <div class="pokedex-list">
    <!-- Header section -->
    <div class="header">
      <div class="title-row">
        <h1 class="title">Pokédex</h1>
        <div class="header-actions">
          <button @click="showAddModal = true" class="add-btn" title="Add Pokémon">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path d="M12 4v16m8-8H4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <button @click="router.push('/about')" class="info-btn" title="About the Project">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
      <p class="subtitle">
        Search for a Pokémon by name or using its National Pokédex number.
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
            placeholder="Name or number"
            id="search-input"
          />
        </div>
        <button @click="showFilterModal = true" class="filter-btn" id="filter-button" title="Filters">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path d="M4 6h16M7 12h10M10 18h4" stroke-linecap="round"/>
          </svg>
        </button>
      </div>

      <!-- Counter badge -->
      <div v-if="state.initialLoaded" class="counter">
        <span class="counter-crawled">{{ crawledCount }}</span>
        <span class="counter-sep">/</span>
        <span class="counter-total">{{ totalCount }}</span>
        <span class="counter-label">discovered</span>
      </div>
    </div>

    <!-- Loading state -->
    <div v-if="state.initialLoading" class="loading-state">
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
      <p>Loading Pokédex...</p>
    </div>

    <!-- Error state -->
    <div v-else-if="state.error" class="error-state">
      <p class="error-text">{{ state.error }}</p>
      <button @click="loadInitial()" class="retry-btn">Retry</button>
    </div>

    <!-- Pokemon grid -->
    <div v-else class="grid-area">
      <div
        v-if="filteredEntries.length > 0"
        class="pokemon-grid"
      >
        <PokemonCard
          v-for="entry in filteredEntries"
          :key="entry.name"
          :name="entry.name"
          :is-crawled="entry.isCrawled"
          :data="entry.data"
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
        <p>No Pokémon found</p>
      </div>
      </div>
    
    <!-- Filter Modal -->
    <div v-if="showFilterModal" class="modal-overlay" @click.self="showFilterModal = false">
      <div class="modal-content animate-pop">
        <div class="modal-header">
          <h3 class="modal-title">Filters</h3>
          <button @click="showFilterModal = false" class="close-btn">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div class="filter-group">
          <label>Status</label>
          <div class="status-options">
            <button :class="{ active: filterStatus === 'all' }" @click="filterStatus = 'all'">All</button>
            <button :class="{ active: filterStatus === 'crawled' }" @click="filterStatus = 'crawled'">Discovered</button>
            <button :class="{ active: filterStatus === 'uncrawled' }" @click="filterStatus = 'uncrawled'">Unknown</button>
          </div>
        </div>

        <div class="filter-group">
          <label>Type (Discovered Only)</label>
          <select v-model="filterType" class="filter-select">
            <option value="all">All Types</option>
            <option v-for="type in availableTypes" :key="type" :value="type">{{ type }}</option>
          </select>
        </div>

        <div class="filter-group">
          <label>Category (Discovered Only)</label>
          <select v-model="filterCategory" class="filter-select">
            <option value="all">All Categories</option>
            <option v-for="cat in availableCategories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
        </div>

        <button @click="showFilterModal = false" class="apply-btn">Apply Filters</button>
      </div>
    </div>

    <!-- Add Pokemon Modal -->
    <div v-if="showAddModal" class="modal-overlay" @click.self="!isAdding && (showAddModal = false)">
      <div class="modal-content animate-pop">
        <div class="modal-header">
          <h3 class="modal-title">Add Pokémon</h3>
          <button v-if="!isAdding" @click="showAddModal = false" class="close-btn">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div v-if="isAdding" class="modal-loading">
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
          <p class="loading-text">Fetching data for <strong>{{ newPokemonName }}</strong>...</p>
          <span class="loading-subtext">This may take a few seconds</span>
        </div>

        <div v-else>
          <div class="filter-group">
            <label for="new-pokemon-name">Pokémon Name</label>
            <input
              v-model="newPokemonName"
              type="text"
              id="new-pokemon-name"
              placeholder="Ex: Mewtwo, Charizard"
              class="modal-input"
              @keyup.enter="handleAddPokemon"
              autofocus
            />
          </div>

          <p v-if="addError" class="modal-error-text">{{ addError }}</p>

          <div class="modal-actions-horizontal">
            <button @click="showAddModal = false" class="modal-btn-cancel">Cancel</button>
            <button @click="handleAddPokemon" class="apply-btn-inline" :disabled="!newPokemonName.trim()">
              Add
            </button>
          </div>
        </div>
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

.add-btn, .info-btn {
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

.add-btn:hover, .info-btn:hover {
  color: #4F5B93;
  background: #F0F2F8;
}

.add-btn svg, .info-btn svg {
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

.counter-crawled {
  font-size: 14px;
  font-weight: 800;
  color: #4F5B93;
}

.counter-sep {
  font-size: 12px;
  color: #CCC;
}

.counter-total {
  font-size: 14px;
  font-weight: 700;
  color: #999;
}

.counter-label {
  font-size: 10px;
  font-weight: 600;
  color: #BBB;
  margin-left: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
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

.status-options {
  display: flex;
  gap: 8px;
  background: #F5F5F5;
  padding: 4px;
  border-radius: 12px;
}

.status-options button {
  flex: 1;
  padding: 10px 0;
  border-radius: 10px;
  border: none;
  background: none;
  font-size: 12px;
  font-weight: 600;
  color: #888;
  cursor: pointer;
  transition: all 0.2s;
}

.status-options button.active {
  background: #FFFFFF;
  color: #333;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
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
.modal-input {
  width: 100%;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #EAEAEA;
  background: #FFFFFF;
  font-size: 13px;
  font-weight: 600;
  color: #444;
  outline: none;
  margin-top: 4px;
  font-family: inherit;
}

.modal-input:focus {
  border-color: #4F5B93;
}

.modal-error-text {
  font-size: 12px;
  color: #FF4444;
  margin-top: 8px;
  margin-bottom: 8px;
  text-align: left;
}

.modal-actions-horizontal {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

.modal-btn-cancel {
  flex: 1;
  padding: 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 700;
  border: none;
  background: #F0F0F0;
  color: #666;
  cursor: pointer;
  transition: opacity 0.2s;
  font-family: inherit;
}

.modal-btn-cancel:hover {
  opacity: 0.85;
}

.apply-btn-inline {
  flex: 1;
  padding: 12px;
  border-radius: 12px;
  background: #4F5B93;
  color: white;
  border: none;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s, opacity 0.2s;
  font-family: inherit;
}

.apply-btn-inline:hover:not(:disabled) {
  background: #3D4A7A;
}

.apply-btn-inline:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.modal-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
  text-align: center;
}

.loading-text {
  font-size: 13px;
  color: #555;
  margin-top: 12px;
}

.loading-subtext {
  font-size: 11px;
  color: #AAA;
  margin-top: 4px;
}
</style>
