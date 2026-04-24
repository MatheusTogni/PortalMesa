import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/inicio' },
    {
      path: '/login',
      component: () => import('@/pages/LoginPage.vue'),
      meta: { public: true },
    },
    {
      path: '/inicio',
      component: () => import('@/pages/InicioPage.vue'),
    },
    {
      path: '/roupas',
      component: () => import('@/pages/RoupasPage.vue'),
    },
    {
      path: '/pessoas',
      component: () => import('@/pages/PessoasPage.vue'),
    },
    {
      path: '/pessoas-lista',
      component: () => import('@/pages/PessoasListPage.vue'),
    },
    {
      path: '/pessoas/:id',
      component: () => import('@/pages/PessoaDetalhePage.vue'),
    },
    {
      path: '/relatorios',
      component: () => import('@/pages/DashboardPage.vue'),
    },
  ],
})

router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  if (!to.meta.public && !token) return '/login'
  if (to.path === '/login' && token) return '/inicio'
})

export default router
