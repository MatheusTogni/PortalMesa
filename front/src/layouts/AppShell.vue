<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import Drawer from 'primevue/drawer'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'
import IconButton from '@/components/IconButton.vue'
import SidebarNav from '@/components/SidebarNav.vue'
import TemaToggle from '@/components/TemaToggle.vue'
import { useAuthStore } from '@/stores/auth.store'
import { modulosConfig } from '@/config/modulos.js'

const auth = useAuthStore()
const route = useRoute()

const drawerOpen = ref(false)
const pageTitle = computed(() => route.meta.title ?? 'Portal Mesa')

const navItems = computed(() => [
  { modulo: 'inicio', label: 'Início', icon: 'pi pi-home', to: '/' },
  auth.hasModulo('roupas') && {
    modulo: 'roupas',
    label: modulosConfig.roupas.label,
    icon: modulosConfig.roupas.icone,
    to: '/roupas',
    submenus: [
      { label: 'Movimentações', icon: 'pi pi-arrow-right-arrow-left', to: '/roupas' },
      { label: 'Indicadores', icon: 'pi pi-chart-bar', to: '/roupas/indicadores' },
    ],
  },
  auth.hasModulo('social') && {
    modulo: 'social',
    label: modulosConfig.social.label,
    icon: modulosConfig.social.icone,
    to: '/social/pessoas',
    submenus: [
      { label: 'Pessoas', icon: 'pi pi-users', to: '/social/pessoas' },
      { label: 'Crianças', icon: 'pi pi-face-smile', to: '/social/criancas' },
      { label: 'Visitas', icon: 'pi pi-home', to: '/social/visitas' },
    ],
  },
  (auth.hasModulo('social') || auth.hasModulo('oficinas')) && {
    modulo: 'oficinas',
    label: modulosConfig.oficinas.label,
    icon: modulosConfig.oficinas.icone,
    to: auth.hasModulo('social') ? '/oficinas' : '/oficinas/chamada',
    submenus: [
      auth.hasModulo('social') && { label: 'Oficinas e Inscritos', icon: 'pi pi-palette', to: '/oficinas' },
      { label: 'Chamada', icon: 'pi pi-check-square', to: '/oficinas/chamada' },
      { label: 'Frequência', icon: 'pi pi-chart-line', to: '/oficinas/frequencia' },
    ].filter(Boolean),
  },
  (auth.hasModulo('eventos') || auth.hasModulo('admin')) && {
    modulo: 'eventos',
    label: modulosConfig.eventos.label,
    icon: modulosConfig.eventos.icone,
    to: '/eventos',
  },
  (auth.hasModulo('admin') || auth.hasModulo('financeiro_leitura')) && {
    modulo: 'financeiro',
    label: modulosConfig.financeiro.label,
    icon: modulosConfig.financeiro.icone,
    to: '/financeiro',
    submenus: [
      { label: 'Lançamentos', icon: 'pi pi-list', to: '/financeiro' },
      auth.hasModulo('admin') && { label: 'Importar e Lançar', icon: 'pi pi-file-import', to: '/financeiro/importar' },
    ].filter(Boolean),
  },
  auth.hasModulo('admin') && {
    modulo: 'admin',
    label: modulosConfig.admin.label,
    icon: modulosConfig.admin.icone,
    to: '/admin/usuarios',
    submenus: [
      { label: 'Usuários', icon: 'pi pi-user-edit', to: '/admin/usuarios' },
      { label: 'Cadastros Auxiliares', icon: 'pi pi-list', to: '/admin/cadastros' },
      { label: 'Eventos e Produtos', icon: 'pi pi-ticket', to: '/admin/eventos' },
    ],
  },
].filter(Boolean))
</script>

<template>
  <div class="shell">
    <header class="topbar">
      <IconButton icon="pi pi-bars" aria-label="Abrir menu" class="btn-topbar" @click="drawerOpen = true" />
      <span class="topbar-title">{{ pageTitle }}</span>
      <TemaToggle class="btn-topbar btn-tema" />
    </header>

    <Drawer v-model:visible="drawerOpen" class="app-drawer" :show-close-icon="false">
      <SidebarNav :nav-items="navItems" @navigate="drawerOpen = false" />
    </Drawer>

    <main class="main-content">
      <router-view />
    </main>

    <Toast position="top-right" />
    <ConfirmDialog :draggable="false" :style="{ width: '420px' }" />
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--brand);
}

.topbar-title {
  font-family: var(--font-heading);
  font-size: 19px;
  font-weight: 700;
  color: #ffffff;
}

.topbar :deep(.btn-tema) {
  margin-left: auto;
}

.topbar :deep(.btn-topbar) {
  --p-button-text-secondary-color: #ffffff;
  --p-button-text-secondary-hover-background: rgba(255, 255, 255, 0.15);
  --p-button-text-secondary-active-background: rgba(255, 255, 255, 0.25);
}

.main-content {
  flex: 1;
  min-width: 0;
  max-width: 100%;
  overflow-x: hidden;
  padding: 24px;
}

@media (max-width: 1024px) {
  .main-content {
    padding: 16px;
  }
}
</style>

<style>
.app-drawer.p-drawer {
  width: 18rem;
  background: linear-gradient(180deg, #1e40af 0%, #172554 100%);
  border: none;
}

.app-drawer .p-drawer-content {
  padding: 0;
}

.app-drawer .p-drawer-header {
  display: none;
}
</style>
