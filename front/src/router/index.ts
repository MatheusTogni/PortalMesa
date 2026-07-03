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
      meta: { tab: 'roupas' },
    },
    {
      path: '/pessoas',
      component: () => import('@/pages/roupas/PessoasPage.vue'),
      meta: { tab: 'pessoas' },
    },
    {
      path: '/pessoas-lista',
      component: () => import('@/pages/roupas/PessoasListPage.vue'),
      meta: { tab: 'pessoas', subPage: true, title: 'Pessoas' },
    },
    {
      path: '/pessoas/:id',
      component: () => import('@/pages/roupas/PessoaDetalhePage.vue'),
      meta: { tab: 'pessoas', subPage: true, title: 'Detalhes', isDetail: true },
    },
    {
      path: '/relatorios',
      component: () => import('@/pages/roupas/DashboardPage.vue'),
      meta: { tab: 'relatorios' },
    },
    {
      path: '/admin',
      component: () => import('@/pages/admin/AdminPage.vue'),
      meta: { tab: 'admin' },
    },
    {
      path: '/familias',
      component: () => import('@/pages/familias/FamiliasPage.vue'),
      meta: { tab: 'familias' },
    },
    {
      path: '/familias-lista',
      component: () => import('@/pages/familias/FamiliasListPage.vue'),
      meta: { tab: 'familias-lista', subPage: true, title: 'Famílias' },
    },
    {
      path: '/familias-pessoas',
      component: () => import('@/pages/familias/PessoasAcompanhamentoPage.vue'),
      meta: { tab: 'familias-pessoas' },
    },
    {
      path: '/familias/:id',
      component: () => import('@/pages/familias/FamiliaDetalhePage.vue'),
      meta: { tab: 'familias', subPage: true, title: 'Detalhes da Família', isDetail: true },
    },
    {
      path: '/esportes',
      component: () => import('@/pages/atividades/AtividadesPage.vue'),
      meta: { tab: 'esportes' },
    },
    {
      path: '/esportes-lista',
      component: () => import('@/pages/atividades/AtividadesListPage.vue'),
      meta: { tab: 'esportes', subPage: true, title: 'Modalidades' },
    },
    {
      path: '/esportes-alunos',
      component: () => import('@/pages/atividades/AtividadesAlunosPage.vue'),
      meta: { tab: 'esportes-alunos' },
    },
    {
      path: '/esportes-alunos-lista',
      component: () => import('@/pages/atividades/AtividadesAlunosListPage.vue'),
      meta: { tab: 'esportes-alunos', subPage: true, title: 'Lista de Alunos' },
    },
    {
      path: '/esportes-chamadas',
      component: () => import('@/pages/atividades/AtividadesChamadasPage.vue'),
      meta: { tab: 'esportes-chamadas' },
    },
    {
      path: '/artes',
      component: () => import('@/pages/atividades/AtividadesPage.vue'),
      meta: { tab: 'artes' },
    },
    {
      path: '/artes-lista',
      component: () => import('@/pages/atividades/AtividadesListPage.vue'),
      meta: { tab: 'artes', subPage: true, title: 'Técnicas' },
    },
    {
      path: '/artes-alunos',
      component: () => import('@/pages/atividades/AtividadesAlunosPage.vue'),
      meta: { tab: 'artes-alunos' },
    },
    {
      path: '/artes-alunos-lista',
      component: () => import('@/pages/atividades/AtividadesAlunosListPage.vue'),
      meta: { tab: 'artes-alunos', subPage: true, title: 'Lista de Alunos' },
    },
    {
      path: '/artes-chamadas',
      component: () => import('@/pages/atividades/AtividadesChamadasPage.vue'),
      meta: { tab: 'artes-chamadas' },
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
