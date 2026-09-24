<script setup>
import { ref, computed } from 'vue'
import Drawer from 'primevue/drawer'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'
import IconButton from '@/components/IconButton.vue'
import SidebarNav from '@/components/SidebarNav.vue'
import { useAuthStore } from '@/stores/auth.store'
import { modulosConfig } from '@/config/modulos.js'

const auth = useAuthStore()

const drawerOpen = ref(false)

const navItems = computed(() => [
  auth.hasModulo('roupas') && {
    modulo: 'roupas',
    label: modulosConfig.roupas.label,
    icon: modulosConfig.roupas.icone,
    to: '/roupas',
    submenus: [
      { label: 'Nova Doação', icon: 'pi pi-plus', to: '/roupas/nova-doacao' },
      { label: 'Consultar Doações', icon: 'pi pi-chart-bar', to: '/roupas' },
      { label: 'Cadastrar Pessoas', icon: 'pi pi-user-plus', to: '/roupas/cadastrar-pessoa' },
      { label: 'Consultar Pessoas', icon: 'pi pi-users', to: '/roupas/pessoas' },
    ],
  },
  auth.hasModulo('familias') && {
    modulo: 'familias',
    label: modulosConfig.familias.label,
    icon: modulosConfig.familias.icone,
    to: '/familias',
    submenus: [
      { label: 'Nova Família', icon: 'pi pi-plus', to: '/familias/nova' },
      { label: 'Consultar Famílias', icon: 'pi pi-home', to: '/familias' },
      { label: 'Cadastrar Pessoas', icon: 'pi pi-user-plus', to: '/familias-pessoas/cadastrar' },
      { label: 'Consultar Pessoas', icon: 'pi pi-users', to: '/familias-pessoas' },
    ],
  },
  auth.hasModulo('admin') && { modulo: 'admin', label: modulosConfig.admin.label, icon: modulosConfig.admin.icone, to: '/admin' },
  auth.hasModulo('financeiro') && {
    modulo: 'financeiro',
    label: modulosConfig.financeiro.label,
    icon: modulosConfig.financeiro.icone,
    to: '/financeiro',
    submenus: [
      { label: 'Lançar', icon: 'pi pi-plus', to: '/financeiro/lancar' },
      { label: 'Consultar', icon: 'pi pi-wallet', to: '/financeiro' },
    ],
  },
].filter(Boolean))
</script>

<template>
  <div class="shell">
    <header class="topbar">
      <IconButton icon="pi pi-bars" aria-label="Abrir menu" class="btn-brand-text" @click="drawerOpen = true" />
      <span class="topbar-title">Oficinas Mesa</span>
    </header>

    <Drawer v-model:visible="drawerOpen" :show-close-icon="false" class="app-drawer">
      <SidebarNav :nav-items="navItems" @navigate="drawerOpen = false" @close="drawerOpen = false" />
    </Drawer>

    <main class="main-content">
      <router-view />
    </main>

    <Toast />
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
  background: var(--p-content-background);
  border-bottom: 1px solid var(--p-content-border-color);
}

.topbar-title {
  font-family: var(--font-heading);
  font-size: 19px;
  font-weight: 700;
  color: var(--text-h);
}

.topbar :deep(.btn-brand-text) {
  --p-button-text-secondary-color: var(--text-h);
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
.app-drawer .p-drawer-header {
  display: none;
}
</style>
