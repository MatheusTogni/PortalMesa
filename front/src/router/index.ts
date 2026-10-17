import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

declare module 'vue-router' {
  interface RouteMeta {
    public?: boolean
    modulo?: string
    title?: string
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      component: () => import('@/pages/LoginPage.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      component: () => import('@/layouts/AppShell.vue'),
      children: [
        { path: '', component: () => import('@/pages/FavoritosPage.vue'), meta: { title: 'Meus Favoritos' } },
        {
          path: 'roupas',
          component: () => import('@/pages/roupas/RoupasDashboardPage.vue'),
          meta: { modulo: 'roupas', title: 'Dashboard' },
        },
        {
          path: 'roupas/movimentacoes',
          component: () => import('@/pages/roupas/MovimentacoesListPage.vue'),
          meta: { modulo: 'roupas', title: 'Movimentações' },
        },
        { path: 'roupas/doacoes', redirect: '/roupas/movimentacoes' },
        { path: 'roupas/pessoas', redirect: '/social/pessoas' },
        { path: 'roupas/pessoas/:id', redirect: (to) => `/social/pessoas/${to.params.id}` },
        { path: 'social', redirect: '/social/pessoas' },
        {
          path: 'social/pessoas',
          component: () => import('@/pages/social/PessoasListPage.vue'),
          meta: { modulo: 'social', title: 'Pessoas' },
        },
        {
          path: 'social/pessoas/:id',
          component: () => import('@/pages/social/PessoaDetalhePage.vue'),
          meta: { modulo: 'social', title: 'Ficha da Pessoa' },
        },
        {
          path: 'social/visitas',
          component: () => import('@/pages/social/VisitasPage.vue'),
          meta: { modulo: 'social', title: 'Visitas' },
        },
        {
          path: 'social/oficinas',
          component: () => import('@/pages/social/OficinasPage.vue'),
          meta: { modulo: 'social', title: 'Oficinas' },
        },
        {
          path: 'admin',
          component: () => import('@/pages/admin/AdminDashboardPage.vue'),
          meta: { modulo: 'admin', title: 'Administração' },
        },
        {
          path: 'financeiro',
          component: () => import('@/pages/financeiro/ConsultarPage.vue'),
          meta: { modulo: 'financeiro', title: 'Consultar' },
        },
        {
          path: 'financeiro/lancar',
          component: () => import('@/pages/financeiro/LancarPage.vue'),
          meta: { modulo: 'financeiro', title: 'Novo Lançamento' },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (!to.meta.public && !auth.isAuthenticated) return '/login'
  if (to.path === '/login' && auth.isAuthenticated) return '/'
  if (to.meta.modulo && !auth.hasModulo(to.meta.modulo)) return '/'
})

export default router
