import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

declare module 'vue-router' {
  interface RouteMeta {
    public?: boolean
    modulo?: string
  }
}

const MODULE_PRIORITY = ['roupas', 'familias', 'admin']

function firstAllowedModulePath() {
  const auth = useAuthStore()
  const modulos = auth.user?.modulos ?? []
  const primeiro = MODULE_PRIORITY.find((m) => modulos.includes(m))
  return primeiro ? `/${primeiro}` : '/login'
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
        { path: '', redirect: () => firstAllowedModulePath() },
        {
          path: 'roupas',
          component: () => import('@/pages/roupas/RoupasDashboardPage.vue'),
          meta: { modulo: 'roupas' },
        },
        {
          path: 'roupas/nova-doacao',
          component: () => import('@/pages/roupas/NovaDoacaoPage.vue'),
          meta: { modulo: 'roupas' },
        },
        {
          path: 'roupas/cadastrar-pessoa',
          component: () => import('@/pages/roupas/CadastrarPessoaPage.vue'),
          meta: { modulo: 'roupas' },
        },
        {
          path: 'roupas/pessoas',
          component: () => import('@/pages/roupas/PessoasListPage.vue'),
          meta: { modulo: 'roupas' },
        },
        {
          path: 'roupas/pessoas/:id',
          component: () => import('@/pages/roupas/PessoaDetalhePage.vue'),
          meta: { modulo: 'roupas' },
        },
        {
          path: 'familias',
          component: () => import('@/pages/familias/FamiliasListPage.vue'),
          meta: { modulo: 'familias' },
        },
        {
          path: 'familias/nova',
          component: () => import('@/pages/familias/NovaFamiliaPage.vue'),
          meta: { modulo: 'familias' },
        },
        {
          path: 'familias/:id',
          component: () => import('@/pages/familias/FamiliaDetalhePage.vue'),
          meta: { modulo: 'familias' },
        },
        {
          path: 'familias-pessoas',
          component: () => import('@/pages/familias/PessoasAcompanhamentoPage.vue'),
          meta: { modulo: 'familias' },
        },
        {
          path: 'familias-pessoas/cadastrar',
          component: () => import('@/pages/familias/CadastrarPessoaAcompanhamentoPage.vue'),
          meta: { modulo: 'familias' },
        },
        {
          path: 'admin',
          component: () => import('@/pages/admin/AdminDashboardPage.vue'),
          meta: { modulo: 'admin' },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (!to.meta.public && !auth.isAuthenticated) return '/login'
  if (to.path === '/login' && auth.isAuthenticated) return firstAllowedModulePath()
  if (to.meta.modulo && !auth.hasModulo(to.meta.modulo)) return firstAllowedModulePath()
})

export default router
