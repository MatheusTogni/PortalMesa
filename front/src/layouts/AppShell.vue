<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import Drawer from 'primevue/drawer'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'
import IconButton from '@/components/IconButton.vue'
import SidebarNav from '@/components/SidebarNav.vue'
import { useAuthStore } from '@/stores/auth.store'
import { modulosConfig } from '@/config/modulos.js'

const auth = useAuthStore()
const route = useRoute()

const drawerOpen = ref(false)
const pageTitle = computed(() => route.meta.title ?? 'Oficinas Mesa')

const navItems = computed(() => [
  auth.hasModulo('roupas') && {
    modulo: 'roupas',
    label: modulosConfig.roupas.label,
    icon: modulosConfig.roupas.icone,
    to: '/roupas',
    submenus: [
      { label: 'Dashboard', icon: 'pi pi-chart-bar', to: '/roupas' },
      { label: 'Movimentações', icon: 'pi pi-arrow-right-arrow-left', to: '/roupas/movimentacoes' },
    ],
  },
  auth.hasModulo('social') && {
    modulo: 'social',
    label: modulosConfig.social.label,
    icon: modulosConfig.social.icone,
    to: '/social/pessoas',
    submenus: [
      { label: 'Pessoas', icon: 'pi pi-users', to: '/social/pessoas' },
      { label: 'Visitas', icon: 'pi pi-home', to: '/social/visitas' },
      { label: 'Oficinas', icon: 'pi pi-palette', to: '/social/oficinas' },
    ],
  },
  auth.hasModulo('admin') && { modulo: 'admin', label: modulosConfig.admin.label, icon: modulosConfig.admin.icone, to: '/admin' },
  auth.hasModulo('financeiro') && {
    modulo: 'financeiro',
    label: modulosConfig.financeiro.label,
    icon: modulosConfig.financeiro.icone,
    to: '/financeiro',
    submenus: [
      { label: 'Consultar', icon: 'pi pi-wallet', to: '/financeiro' },
    ],
  },
].filter(Boolean))
</script>

<template>
  <div class="shell">
    <header class="topbar">
      <IconButton icon="pi pi-bars" aria-label="Abrir menu" class="btn-topbar" @click="drawerOpen = true" />
      <span class="topbar-title">{{ pageTitle }}</span>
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
