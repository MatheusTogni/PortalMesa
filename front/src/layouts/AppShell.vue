<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Drawer from 'primevue/drawer'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { useAuthStore } from '@/stores/auth.store'
import { modulosConfig } from '@/config/modulos.js'
import { useFavoritos } from '@/composables/useFavoritos'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const { isFavorito, toggleFavorito } = useFavoritos()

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

function toggleFavoritoSub(item, sub) {
  toggleFavorito({ to: sub.to, label: sub.label, icon: sub.icon, modulo: item.modulo })
}

const activeModulo = computed(() => route.meta.modulo)
const moduloExpandido = ref(route.meta.modulo ?? null)

function isSubmenuOpen(item) {
  return !!item.submenus && moduloExpandido.value === item.modulo
}

function isSubmenuActive(to) {
  return route.path === to
}

function toggleModulo(item) {
  if (!item.submenus) {
    navigate(item.to)
    return
  }
  moduloExpandido.value = moduloExpandido.value === item.modulo ? null : item.modulo
}

function navigate(to) {
  router.push(to)
  drawerOpen.value = false
}

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="shell">
    <header class="topbar">
      <IconButton icon="pi pi-bars" aria-label="Abrir menu" class="btn-brand-outline" @click="drawerOpen = true" />
      <span class="topbar-title">Oficinas Mesa</span>
    </header>

    <aside class="sidebar">
      <div class="sidebar-brand">
        <img src="@/assets/logo.png" alt="Mesa" class="brand-logo" />
        <span class="brand-name">Oficinas Mesa</span>
      </div>
      <nav class="nav-list">
        <template v-for="item in navItems" :key="item.modulo">
          <button
            class="nav-item"
            :class="{ active: activeModulo === item.modulo }"
            :style="activeModulo === item.modulo ? { '--modulo-cor': modulosConfig[item.modulo].cor } : {}"
            @click="toggleModulo(item)"
          >
            <i :class="item.icon" />
            <span>{{ item.label }}</span>
            <i v-if="item.submenus" class="pi pi-chevron-down submenu-caret" :class="{ open: isSubmenuOpen(item) }" />
          </button>
          <Transition name="submenu">
            <div v-if="isSubmenuOpen(item)" class="submenu-list" :style="{ '--modulo-cor': modulosConfig[item.modulo].cor }">
              <div
                v-for="sub in item.submenus"
                :key="sub.to"
                class="submenu-item"
                :class="{ active: isSubmenuActive(sub.to) }"
              >
                <button class="submenu-item-btn" @click="navigate(sub.to)">
                  <span>{{ sub.label }}</span>
                </button>
                <button
                  class="favorito-btn"
                  :class="{ active: isFavorito(sub.to) }"
                  :aria-label="isFavorito(sub.to) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'"
                  @click.stop="toggleFavoritoSub(item, sub)"
                >
                  <i :class="isFavorito(sub.to) ? 'pi pi-star-fill' : 'pi pi-star'" />
                </button>
              </div>
            </div>
          </Transition>
        </template>
      </nav>
      <div class="sidebar-footer">
        <Button label="Sair" icon="pi pi-sign-out" severity="danger" fluid @click="handleLogout" />
      </div>
    </aside>

    <Drawer v-model:visible="drawerOpen" header="Oficinas Mesa">
      <nav class="nav-list">
        <template v-for="item in navItems" :key="item.modulo">
          <button
            class="nav-item"
            :class="{ active: activeModulo === item.modulo }"
            :style="activeModulo === item.modulo ? { '--modulo-cor': modulosConfig[item.modulo].cor } : {}"
            @click="toggleModulo(item)"
          >
            <i :class="item.icon" />
            <span>{{ item.label }}</span>
            <i v-if="item.submenus" class="pi pi-chevron-down submenu-caret" :class="{ open: isSubmenuOpen(item) }" />
          </button>
          <Transition name="submenu">
            <div v-if="isSubmenuOpen(item)" class="submenu-list" :style="{ '--modulo-cor': modulosConfig[item.modulo].cor }">
              <div
                v-for="sub in item.submenus"
                :key="sub.to"
                class="submenu-item"
                :class="{ active: isSubmenuActive(sub.to) }"
              >
                <button class="submenu-item-btn" @click="navigate(sub.to)">
                  <span>{{ sub.label }}</span>
                </button>
                <button
                  class="favorito-btn"
                  :class="{ active: isFavorito(sub.to) }"
                  :aria-label="isFavorito(sub.to) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'"
                  @click.stop="toggleFavoritoSub(item, sub)"
                >
                  <i :class="isFavorito(sub.to) ? 'pi pi-star-fill' : 'pi pi-star'" />
                </button>
              </div>
            </div>
          </Transition>
        </template>
      </nav>
      <template #footer>
        <Button label="Sair" icon="pi pi-sign-out" severity="danger" fluid @click="handleLogout" />
      </template>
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
}

.topbar {
  display: none;
}

.sidebar {
  width: 300px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: var(--p-content-background);
  border-right: 1px solid var(--p-content-border-color);
  padding: 24px 16px;
  position: sticky;
  top: 0;
  height: 100vh;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px 28px;
}

.brand-logo {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  object-fit: cover;
}

.brand-name {
  font-size: 19px;
  font-weight: 700;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 14px;
  border: none;
  background: transparent;
  border-radius: 12px;
  cursor: pointer;
  font-size: 15px;
  color: var(--p-text-color);
  text-align: left;
}

.nav-item span {
  flex: 1;
}

.nav-item i {
  font-size: 17px;
}

.submenu-caret {
  font-size: 12px !important;
  opacity: 0.6;
  transition: transform 0.2s ease;
}

.submenu-caret.open {
  transform: rotate(180deg);
}

.nav-item:hover {
  background: var(--p-content-hover-background);
}

.nav-item.active {
  background: color-mix(in srgb, var(--modulo-cor) 18%, transparent);
  color: var(--modulo-cor);
  font-weight: 700;
}

.submenu-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px 0 8px 18px;
  border-left: 2px solid var(--p-content-border-color);
  margin-left: 20px;
  overflow: hidden;
}

.submenu-item {
  display: flex;
  align-items: center;
  gap: 2px;
  border-radius: 8px;
  color: var(--p-text-muted-color);
}

.submenu-item:hover {
  background: var(--p-content-hover-background);
  color: var(--p-text-color);
}

.submenu-item.active {
  background: color-mix(in srgb, var(--modulo-cor) 14%, transparent);
  color: var(--modulo-cor);
  font-weight: 700;
}

.submenu-item-btn {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 9px 4px 9px 12px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 13px;
  color: inherit;
  text-align: left;
}

.favorito-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 9px 12px 9px 4px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--p-text-muted-color);
  opacity: 0.5;
}

.favorito-btn:hover {
  opacity: 1;
}

.favorito-btn i {
  font-size: 13px;
}

.favorito-btn.active {
  opacity: 1;
  color: #FFC107;
}

.submenu-enter-active,
.submenu-leave-active {
  transition: max-height 0.22s ease, opacity 0.18s ease;
}

.submenu-enter-from,
.submenu-leave-to {
  max-height: 0;
  opacity: 0;
}

.submenu-enter-to,
.submenu-leave-from {
  max-height: 240px;
  opacity: 1;
}

.sidebar-footer {
  padding: 8px 12px 0;
}

.main-content {
  flex: 1;
  min-width: 0;
  max-width: 100%;
  overflow-x: hidden;
  padding: 24px;
}

@media (max-width: 1024px) {
  .shell {
    flex-direction: column;
  }

  .sidebar {
    display: none;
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
    font-size: 19px;
    font-weight: 700;
    color: #7EB8FF;
  }

  .main-content {
    padding: 16px;
  }
}
</style>
