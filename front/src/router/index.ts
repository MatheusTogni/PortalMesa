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
        const modulosComChamadas = ['esportes', 'artes']
        if (modulosComChamadas.includes(modulo)) return `/${modulo}-chamadas`
        if (modulo === 'familias') return '/familias'
        if (modulo === 'admin') return '/admin'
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
      path: '/admin',
      component: () => import('@/pages/admin/AdminPage.vue'),
    },
    {
      path: '/familias',
      component: () => import('@/pages/familias/FamiliasPage.vue'),
    },
    {
      path: '/familias-lista',
      component: () => import('@/pages/familias/FamiliasListPage.vue'),
    },
    {
      path: '/familias/:id',
      component: () => import('@/pages/familias/FamiliaDetalhePage.vue'),
    },
    {
      path: '/esportes',
      component: () => import('@/pages/atividades/AtividadesPage.vue'),
    },
    {
      path: '/esportes-lista',
      component: () => import('@/pages/atividades/AtividadesListPage.vue'),
    },
    {
      path: '/esportes-alunos',
      component: () => import('@/pages/atividades/AtividadesAlunosPage.vue'),
    },
    {
      path: '/esportes-alunos-lista',
      component: () => import('@/pages/atividades/AtividadesAlunosListPage.vue'),
    },
    {
      path: '/esportes-chamadas',
      component: () => import('@/pages/atividades/AtividadesChamadasPage.vue'),
    },
    {
      path: '/artes',
      component: () => import('@/pages/atividades/AtividadesPage.vue'),
    },
    {
      path: '/artes-lista',
      component: () => import('@/pages/atividades/AtividadesListPage.vue'),
    },
    {
      path: '/artes-alunos',
      component: () => import('@/pages/atividades/AtividadesAlunosPage.vue'),
    },
    {
      path: '/artes-alunos-lista',
      component: () => import('@/pages/atividades/AtividadesAlunosListPage.vue'),
    },
    {
      path: '/artes-chamadas',
      component: () => import('@/pages/atividades/AtividadesChamadasPage.vue'),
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
    const modulosComChamadas = ['esportes', 'artes']
    if (modulosComChamadas.includes(modulo)) return `/${modulo}-chamadas`
    if (modulo === 'familias') return '/familias'
    if (modulo === 'admin') return '/admin'
    return `/${modulo}`
  }
})

export default router
