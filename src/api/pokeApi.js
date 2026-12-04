import { moveGlossary, typeLabels } from '../data/ptBr.js'

const baseUrl = 'https://pokeapi.co/api/v2/'
const requests = new Map()
let moveTranslations

function translation(entries, language = 'pt-br') {
  return entries?.find(entry => entry.language.name === language)
}

function getMoveTranslations() {
  if (!moveTranslations) {
    moveTranslations = fetch('https://graphql.pokeapi.co/v1beta2', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: '{ movename(where: { language_id: { _eq: 13 } }) { move_id name } }',
      }),
      signal: AbortSignal.timeout(3000),
    })
      .then(async response => {
        if (!response.ok) throw new Error('Traduções indisponíveis')
        const result = await response.json()
        return new Map(result.data.movename.map(({ move_id, name }) => [move_id, name]))
      })
      .catch(() => {
        moveTranslations = undefined
        return new Map()
      })
  }
  return moveTranslations
}

function request(path) {
  const url = new URL(path, baseUrl).href
  if (!requests.has(url)) {
    const pending = fetch(url, { signal: AbortSignal.timeout(15000) })
      .then(response => {
        if (response.status === 404) return null
        if (!response.ok) throw new Error(`PokéAPI returned HTTP ${response.status}`)
        return response.json()
      })
      .then(data => {
        if (data === null) requests.delete(url)
        return data
      })
      .catch(error => {
        requests.delete(url)
        throw error
      })
    requests.set(url, pending)
  }
  return requests.get(url)
}

async function listResources(resource) {
  const results = []
  let next = `${resource}/?limit=2000`
  while (next) {
    const page = await request(next)
    results.push(...page.results)
    next = page.next
  }
  return results
}

export function normalizePokemonName(value) {
  return value.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/♀/g, '-f').replace(/♂/g, '-m').replace(/[.:'’]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^nidoran([fm])$/, 'nidoran-$1')
}

export function formatName(name) {
  const special = {
    'nidoran-f': 'Nidoran♀', 'nidoran-m': 'Nidoran♂', 'mr-mime': 'Mr. Mime',
    'mime-jr': 'Mime Jr.', 'mr-rime': 'Mr. Rime', farfetchd: 'Farfetch’d',
    sirfetchd: 'Sirfetch’d', flabebe: 'Flabébé', 'type-null': 'Type: Null',
  }
  return special[name] ?? name.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

function resourceId({ url }) {
  return Number(url.split('/').filter(Boolean).at(-1))
}

function catalogEntry(resource) {
  return { name: resource.name, label: formatName(resource.name), id: resourceId(resource) }
}

export async function getCatalog() {
  const species = await listResources('pokemon-species')
  return species.map(catalogEntry).sort((a, b) => a.id - b.id)
}

export function getGenerations() {
  return listResources('generation')
}

export async function getGenerationSpecies(name) {
  const generation = await request(`generation/${name}/`)
  return new Set(generation.pokemon_species.map(resourceId))
}

export async function getTypeMembers(name) {
  const type = await request(`type/${name}/`)
  return new Set(type.pokemon.map(({ pokemon }) => resourceId(pokemon)))
}

export async function getMoveGroups(moves) {
  if (!moves.length) return []

  const [typeDetails, translatedMoves] = await Promise.all([
    listResources('type').then(types => Promise.all(types.map(({ name }) => request(`type/${name}/`)))),
    getMoveTranslations(),
  ])
  const movesByName = new Map()
  const labelsByType = new Map()
  for (const type of typeDetails) {
    if (!type) throw new Error('Move type data unavailable')
    const key = formatName(type.name)
    labelsByType.set(key, translation(type.names)?.name ?? typeLabels[key] ?? key)
    for (const move of type.moves) movesByName.set(move.name, { type: key, id: resourceId(move) })
  }

  const groups = new Map()
  for (const name of new Set(moves)) {
    const entry = movesByName.get(name)
    const type = entry?.type ?? null
    const localized = translatedMoves.get(entry?.id) ?? (Object.hasOwn(moveGlossary, name) ? moveGlossary[name] : null)
    if (!groups.has(type)) groups.set(type, [])
    groups.get(type).push({ name, label: localized ?? formatName(name), lang: localized ? 'pt-BR' : 'en' })
  }

  return Array.from(groups, ([type, entries]) => ({
    type,
    label: labelsByType.get(type) ?? 'Sem classificação',
    moves: entries.sort((a, b) => a.label.localeCompare(b.label, 'pt-BR')),
  })).sort((a, b) => a.type === null ? 1 : b.type === null ? -1 : a.label.localeCompare(b.label, 'pt-BR'))
}

const stats = {
  hp: 'hp', attack: 'attack', defense: 'defense',
  'special-attack': 'sp_atk', 'special-defense': 'sp_def', speed: 'speed',
}

export async function getPokemonByName(name) {
  let key = normalizePokemonName(name)
  if (/^#?\d+$/.test(key)) key = String(Number(key.replace(/^#/, '')))
  key = encodeURIComponent(key)

  let pokemon = await request(`pokemon/${key}/`)
  const species = await request(pokemon?.species.url ?? `pokemon-species/${key}/`)
  if (!species && !pokemon) return null
  if (!species) throw new Error('Species data unavailable')

  if (!pokemon) {
    const defaultVariety = species.varieties.find(variety => variety.is_default)
    if (!defaultVariety) throw new Error('Default variety unavailable')
    pokemon = await request(defaultVariety.pokemon.url)
    if (!pokemon) throw new Error('Pokémon data unavailable')
  }

  const description = translation(species.flavor_text_entries) ?? translation(species.flavor_text_entries, 'en')
  const category = translation(species.genera) ?? translation(species.genera, 'en')
  return {
    name: pokemon.is_default ? translation(species.names)?.name ?? formatName(species.name) : formatName(pokemon.name),
    national_number: species.id,
    category: category?.genus,
    categoryLang: category?.language.name,
    description: description?.flavor_text.replace(/\s+/g, ' '),
    descriptionLang: description?.language.name,
    generation: species.generation.name.replace('generation-', '').toUpperCase(),
    height: pokemon.height / 10,
    weight: pokemon.weight / 10,
    types: pokemon.types.map(({ type }) => formatName(type.name)),
    abilities: pokemon.abilities.map(({ ability, is_hidden }) => ({
      name: formatName(ability.name),
      category: is_hidden ? 'Oculta' : null,
    })),
    stats: Object.fromEntries(pokemon.stats.map(({ stat, base_stat }) => [stats[stat.name] ?? stat.name, base_stat])),
    image: pokemon.sprites.other?.['official-artwork']?.front_default ?? pokemon.sprites.front_default,
    varieties: species.varieties.map(({ pokemon: variety }) => catalogEntry(variety)),
    varietyId: pokemon.id,
    moves: pokemon.moves.map(({ move }) => move.name),
    evolutionUrl: species.evolution_chain?.url,
    speciesName: species.name,
  }
}

function findEvolution(node, speciesName, previous = null) {
  const current = catalogEntry(node.species)
  if (current.name === speciesName) {
    return { previous, next: node.evolves_to.map(child => catalogEntry(child.species)) }
  }
  for (const child of node.evolves_to) {
    const match = findEvolution(child, speciesName, current)
    if (match) return match
  }
  return null
}

export async function getEvolution(pokemon) {
  if (!pokemon.evolutionUrl) return null
  const result = await request(pokemon.evolutionUrl)
  if (!result) throw new Error('Evolution chain unavailable')
  return findEvolution(result.chain, pokemon.speciesName)
}
