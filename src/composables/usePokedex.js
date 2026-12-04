import { reactive } from 'vue'
import { getCatalog } from '@/api/pokeApi'

const state = reactive({
  entries: [],
  loading: true,
  loaded: false,
  error: null,
})

let pending

export function loadInitial() {
  if (state.loaded) return
  if (!pending) {
    state.loading = true
    state.error = null
    pending = getCatalog()
      .then(entries => {
        state.entries = entries
        state.loaded = true
      })
      .catch(() => {
        state.error = 'Could not load the catalog from PokéAPI.'
      })
      .finally(() => {
        state.loading = false
        pending = null
      })
  }
  return pending
}

export function usePokedexState() {
  return state
}
