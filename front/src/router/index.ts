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
          meta: { modulo: 'roupas', title: 'Consultar Doações' },
        },
        {
          path: 'roupas/pessoas',
          component: () => import('@/pages/roupas/PessoasListPage.vue'),
          meta: { modulo: 'roupas', title: 'Consultar Pessoas' },
        },
        {
          path: 'roupas/pessoas/:id',
          component: () => import('@/pages/roupas/PessoaDetalhePage.vue'),
          meta: { modulo: 'roupas', title: 'Detalhe da Pessoa' },
        },
        {
          path: 'familias',
          component: () => import('@/pages/familias/FamiliasListPage.vue'),
          meta: { modulo: 'familias', title: 'Consultar Famílias' },
        },
        {
          path: 'familias/nova',
          component: () => import('@/pages/familias/NovaFamiliaPage.vue'),
          meta: { modulo: 'familias', title: 'Nova Família' },
        },
        {
          path: 'familias/:id',
          component: () => import('@/pages/familias/FamiliaDetalhePage.vue'),
          meta: { modulo: 'familias', title: 'Detalhe da Família' },
        },
        {
          path: 'familias-pessoas',
          component: () => import('@/pages/familias/PessoasAcompanhamentoPage.vue'),
          meta: { modulo: 'familias', title: 'Consultar Pessoas' },
        },
        {
          path: 'familias-pessoas/cadastrar',
          component: () => import('@/pages/familias/CadastrarPessoaAcompanhamentoPage.vue'),
          meta: { modulo: 'familias', title: 'Cadastrar Pessoas' },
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
