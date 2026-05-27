import { reactive, computed } from 'vue'
import * as api from '@/api/pokeApi'

/*
 * Centralized Pokédex state.
 * - allNames: every Pokémon name from lista-txt
 * - crawled: { [name]: pokemonData } for already-crawled entries
 */
const state = reactive({
  allNames: [],
  crawled: {},
  initialLoading: false,
  initialLoaded: false,
  error: null,
})

/* Whether initial data has been loaded */
export function isLoaded() {
  return state.initialLoaded
}

export function isLoading() {
  return state.initialLoading
}

export function getError() {
  return state.error
}

/**
 * Load the name list + all crawled Pokémon in parallel.
 * Safe to call multiple times; will only fetch once.
 */
export async function loadInitial() {
  if (state.initialLoaded || state.initialLoading) return
  state.initialLoading = true
  state.error = null

  try {
    const [names, crawled] = await Promise.all([
      api.getNameList(),
      api.getAllCrawled(),
    ])

    state.allNames = Array.isArray(names) ? names : []

    // Index crawled Pokémon by name
    const crawledArray = Array.isArray(crawled) ? crawled : []
    const map = {}
    crawledArray.forEach(p => {
      if (p && p.name) map[p.name] = p
    })
    state.crawled = map
    state.initialLoaded = true
  } catch (err) {
    console.error('Failed to load initial data:', err)
    state.error = err.message || 'Erro ao carregar dados'
  } finally {
    state.initialLoading = false
  }
}

/**
 * Get the full list of Pokémon entries for display.
 * Each entry: { name, isCrawled, data? }
 */
export function getAllEntries() {
  return state.allNames.map(name => ({
    name,
    isCrawled: !!state.crawled[name],
    data: state.crawled[name] || null,
  }))
}

/**
 * Check if a specific Pokémon has been crawled.
 */
export function isCrawled(name) {
  return !!state.crawled[name]
}

/**
 * Get crawled data for a Pokémon (or null).
 */
export function getCrawledData(name) {
  return state.crawled[name] || null
}

/**
 * Crawl a Pokémon on demand. Returns the crawled data.
 */
export async function crawlPokemon(name) {
  const result = await api.crawlPokemons(name)
  if (result.pokemons && result.pokemons.length > 0) {
    result.pokemons.forEach(p => {
      if (p && p.name) {
        state.crawled[p.name] = p
      }
    })
    // Return the first matching one
    return result.pokemons.find(p => p.name.toLowerCase() === name.toLowerCase()) || result.pokemons[0]
  }
  return null
}

/**
 * Force-refresh all crawled data from the server.
 */
export async function refreshCrawled() {
  try {
    const crawled = await api.getAllCrawled()
    const crawledArray = Array.isArray(crawled) ? crawled : []
    const map = {}
    crawledArray.forEach(p => {
      if (p && p.name) map[p.name] = p
    })
    state.crawled = map
  } catch (err) {
    console.error('Failed to refresh crawled data:', err)
  }
}

/**
 * Remove a Pokémon from the local crawled state (after deletion).
 */
export function removeCrawled(name) {
  if (state.crawled[name]) {
    delete state.crawled[name]
  }
}

/* Expose reactive state for template bindings */
export function usePokedexState() {
  return state
}
