/**
 * Get PokeAPI official artwork URL by national number.
 */
export function getPokemonImageById(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
}

/* Badge colors for type pills */
export const typeColors = {
  Normal: '#A8A77A',
  Fire: '#EE8130',
  Water: '#6390F0',
  Electric: '#F7D02C',
  Grass: '#7AC74C',
  Ice: '#96D9D6',
  Fighting: '#C22E28',
  Poison: '#A33EA1',
  Ground: '#E2BF65',
  Flying: '#A98FF3',
  Psychic: '#F95587',
  Bug: '#A6B91A',
  Rock: '#B6A136',
  Ghost: '#735797',
  Dragon: '#6F35FC',
  Dark: '#705746',
  Steel: '#B7B7CE',
  Fairy: '#D685AD',
}

/* Softer background colors for cards and hero sections */
export const typeBgColors = {
  Normal: '#C6C6A7',
  Fire: '#F5AC78',
  Water: '#9DB7F5',
  Electric: '#FAE078',
  Grass: '#A7DB8D',
  Ice: '#BCE6E6',
  Fighting: '#D67873',
  Poison: '#C183C1',
  Ground: '#EBD69D',
  Flying: '#C6B7F5',
  Psychic: '#FA92B2',
  Bug: '#C6D16E',
  Rock: '#D1C17D',
  Ghost: '#A292BC',
  Dragon: '#A27DFA',
  Dark: '#A29288',
  Steel: '#D1D1E0',
  Fairy: '#F4BDC9',
}
