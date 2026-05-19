import { createRouter, createWebHistory } from 'vue-router'

function isTokenValid(token: string | null): boolean {
  if (!token) return false
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

function clearSession() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: () => {
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        const modulo = user.modulo ?? 'roupas'
        if (modulo === 'esportes') return '/esportes-chamadas'
        if (modulo === 'artes') return '/artes-chamadas'
        return `/${modulo}`
      },
    },
    {
      path: '/login',
      component: () => import('@/pages/LoginPage.vue'),
      meta: { public: true },
    },
    {
      path: '/roupas',
      component: () => import('@/pages/roupas/RoupasPage.vue'),
    },
    {
      path: '/pessoas',
      component: () => import('@/pages/roupas/PessoasPage.vue'),
    },
    {
      path: '/pessoas-lista',
      component: () => import('@/pages/roupas/PessoasListPage.vue'),
    },
    {
      path: '/pessoas/:id',
      component: () => import('@/pages/roupas/PessoaDetalhePage.vue'),
    },
    {
      path: '/relatorios',
      component: () => import('@/pages/roupas/DashboardPage.vue'),
    },
    {
      path: '/esportes',
      component: () => import('@/pages/esportes/EsportesPage.vue'),
    },
    {
      path: '/esportes-lista',
      component: () => import('@/pages/esportes/EsportesListPage.vue'),
    },
    {
      path: '/esportes-alunos',
      component: () => import('@/pages/esportes/EsportesAlunosPage.vue'),
    },
    {
      path: '/esportes-alunos-lista',
      component: () => import('@/pages/esportes/EsportesAlunosListPage.vue'),
    },
    {
      path: '/esportes-chamadas',
      component: () => import('@/pages/esportes/EsportesChamadasPage.vue'),
    },
    {
      path: '/artes',
      component: () => import('@/pages/artes/ArtesPage.vue'),
    },
    {
      path: '/artes-lista',
      component: () => import('@/pages/artes/ArtesListPage.vue'),
    },
    {
      path: '/artes-alunos',
      component: () => import('@/pages/artes/ArtesAlunosPage.vue'),
    },
    {
      path: '/artes-alunos-lista',
      component: () => import('@/pages/artes/ArtesAlunosListPage.vue'),
    },
    {
      path: '/artes-chamadas',
      component: () => import('@/pages/artes/ArtesChamadasPage.vue'),
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  const valid = isTokenValid(token)

  if (!valid && token) clearSession()

  if (!to.meta.public && !valid) return '/login'
  if (to.path === '/login' && valid) {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const modulo = user.modulo ?? 'roupas'
    if (modulo === 'esportes') return '/esportes-chamadas'
    if (modulo === 'artes') return '/artes-chamadas'
    return `/${modulo}`
  }
})

export default router
