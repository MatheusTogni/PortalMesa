import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/dashboard' },
    {
      path: '/login',
      component: () => import('@/pages/LoginPage.vue'),
      meta: { public: true },
    },
    {
      path: '/dashboard',
      component: () => import('@/pages/DashboardPage.vue'),
    },
    {
      path: '/pessoas',
      component: () => import('@/pages/PessoasListPage.vue'),
    },
    {
      path: '/roupas',
      component: () => import('@/pages/RoupasPage.vue'),
    },
    {
      path: '/pessoas/:id',
      component: () => import('@/pages/PessoaDetalhePage.vue'),
    },
  ],
})

router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  if (!to.meta.public && !token) return '/login'
  if (to.path === '/login' && token) return '/dashboard'
})

export default router
