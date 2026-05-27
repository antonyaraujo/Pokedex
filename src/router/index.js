import { createRouter, createWebHistory } from 'vue-router'
import PokedexList from '@/views/PokedexList.vue'
import PokemonDetail from '@/views/PokemonDetail.vue'
import AboutView from '@/views/AboutView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'pokedex',
      component: PokedexList,
    },
    {
      path: '/about',
      name: 'about',
      component: AboutView,
    },
    {
      path: '/pokemon/:name',
      name: 'pokemon-detail',
      component: PokemonDetail,
      props: true,
    },
  ],
})

export default router
