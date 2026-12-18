import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

declare module 'vue-router' {
  interface RouteMeta {
    public?: boolean
    modulo?: string
    modulos?: string[] // basta ter um deles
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
        { path: '', component: () => import('@/pages/InicioPage.vue'), meta: { title: 'Início' } },
        {
          path: 'roupas',
          component: () => import('@/pages/roupas/MovimentacoesListPage.vue'),
          meta: { modulo: 'roupas', title: 'Movimentações' },
        },
        {
          path: 'roupas/indicadores',
          component: () => import('@/pages/roupas/RoupasDashboardPage.vue'),
          meta: { modulo: 'roupas', title: 'Indicadores do Brechó' },
        },
        { path: 'roupas/movimentacoes', redirect: '/roupas' },
        { path: 'roupas/doacoes', redirect: '/roupas' },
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
          path: 'social/criancas',
          component: () => import('@/pages/social/CriancasListPage.vue'),
          meta: { modulo: 'social', title: 'Crianças' },
        },
        { path: 'social/oficinas', redirect: '/oficinas' },
        {
          path: 'oficinas',
          component: () => import('@/pages/oficinas/OficinasPage.vue'),
          meta: { modulo: 'social', title: 'Oficinas' },
        },
        {
          path: 'oficinas/chamada',
          component: () => import('@/pages/oficinas/ChamadaPage.vue'),
          meta: { modulos: ['social', 'oficinas'], title: 'Chamada' },
        },
        {
          path: 'oficinas/frequencia',
          component: () => import('@/pages/oficinas/FrequenciaPage.vue'),
          meta: { modulos: ['social', 'oficinas'], title: 'Frequência' },
        },
        {
          path: 'oficinas/:id',
          component: () => import('@/pages/oficinas/OficinaDetalhePage.vue'),
          meta: { modulo: 'social', title: 'Oficina' },
        },
        {
          path: 'financeiro',
          component: () => import('@/pages/financeiro/LancamentosPage.vue'),
          meta: { modulos: ['admin', 'financeiro_leitura'], title: 'Lançamentos' },
        },
        {
          path: 'financeiro/importar',
          component: () => import('@/pages/financeiro/ImportarOfxPage.vue'),
          meta: { modulo: 'admin', title: 'Importar e Lançar' },
        },
        { path: 'admin', redirect: '/admin/usuarios' },
        {
          path: 'admin/usuarios',
          component: () => import('@/pages/admin/UsuariosPage.vue'),
          meta: { modulo: 'admin', title: 'Usuários' },
        },
        {
          path: 'admin/cadastros',
          component: () => import('@/pages/admin/CadastrosPage.vue'),
          meta: { modulo: 'admin', title: 'Cadastros Auxiliares' },
        },
        {
          path: 'admin/eventos',
          component: () => import('@/pages/admin/EventosAdminPage.vue'),
          meta: { modulo: 'admin', title: 'Eventos e Produtos' },
        },
        {
          path: 'eventos',
          component: () => import('@/pages/eventos/EventosAbertosPage.vue'),
          meta: { modulos: ['eventos', 'admin'], title: 'Eventos' },
        },
        {
          path: 'eventos/:id',
          component: () => import('@/pages/eventos/EventoVendaPage.vue'),
          meta: { modulos: ['eventos', 'admin'], title: 'Venda no Evento' },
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
  // Vendedor de evento (só esse módulo) vai direto para a tela de venda.
  if (to.path === '/' && auth.user?.modulos?.length === 1 && auth.hasModulo('eventos')) return '/eventos'
  // Consulta do financeiro (só esse módulo): o Início não teria nada para ele.
  if (to.path === '/' && auth.user?.modulos?.length === 1 && auth.hasModulo('financeiro_leitura')) return '/financeiro'
  if (to.meta.modulo && !auth.hasModulo(to.meta.modulo)) return '/'
  if (to.meta.modulos && !to.meta.modulos.some((m) => auth.hasModulo(m))) return '/'
})

export default router
