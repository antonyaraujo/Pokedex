const BASE_URL = '/api'

/**
 * GET /pokemons/lista-txt
 * Returns array of all Pokémon names from the server's wish list.
 */
export async function getNameList() {
  const res = await fetch(`${BASE_URL}/listAll`)
  if (!res.ok) throw new Error(`Failed to fetch name list: ${res.status}`)
  return res.json()
}

/**
 * GET /pokemons
 * Returns all crawled Pokémon from the server's pokemons.json.
 */
export async function getAllCrawled() {
  const res = await fetch(`${BASE_URL}/pokemons`)
  if (!res.ok) throw new Error(`Failed to fetch crawled pokemons: ${res.status}`)
  return res.json()
}

/**
 * GET /pokemons/{name}
 * Returns a single Pokémon by name (case-insensitive).
 * Returns null if not found (404).
 */
export async function getPokemonByName(name) {
  const res = await fetch(`${BASE_URL}/pokemons/${encodeURIComponent(name)}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Failed to fetch pokemon ${name}: ${res.status}`)
  return res.json()
}

/**
 * POST /pokemons/crawl?names=Name1,Name2
 * Crawls the given Pokémon names on demand.
 * Returns { status, mensagem, pokemons: [...] }
 */
export async function crawlPokemons(names) {
  const nameStr = Array.isArray(names) ? names.join(',') : names
  const res = await fetch(`${BASE_URL}/pokemons/crawl?names=${encodeURIComponent(nameStr)}`, {
    method: 'POST',
  })
  if (!res.ok) throw new Error(`Failed to crawl: ${res.status}`)
  return res.json()
}

/**
 * DELETE /pokemons/{name}
 * Removes a Pokémon from the server's database.
 */
export async function deletePokemon(name) {
  const res = await fetch(`${BASE_URL}/pokemons/${encodeURIComponent(name)}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error(`Failed to delete ${name}: ${res.status}`)
  return res.json()
}
