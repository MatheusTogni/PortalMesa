<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import { useAuthStore } from '@/stores/auth.store'
import { useFavoritos } from '@/composables/useFavoritos'
import TemaToggle from '@/components/TemaToggle.vue'

const props = defineProps({
  navItems: { type: Array, required: true },
})

const emit = defineEmits(['navigate'])

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const { isFavorito, toggleFavorito } = useFavoritos()

const moduloExpandido = ref(null)

const versao = __APP_VERSION__

function isSubmenuOpen(item) {
  return !!item.submenus && moduloExpandido.value === item.modulo
}

function isLeafActive(item) {
  return !item.submenus && route.path === item.to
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
  emit('navigate')
}

function toggleFavoritoSub(item, sub) {
  toggleFavorito({ to: sub.to, label: sub.label, icon: sub.icon, modulo: item.modulo })
}

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="sidebar-nav">
    <div class="sidebar-brand">
      <span class="brand-logo"><i class="pi pi-heart-fill" /></span>
      <span class="brand-name">Portal Mesa</span>
    </div>

    <nav class="nav-list">
      <div
        v-for="item in navItems"
        :key="item.modulo"
        class="nav-group"
        :class="{ expanded: isSubmenuOpen(item) || isLeafActive(item) }"
      >
        <button
          class="nav-item"
          :class="{ expanded: isSubmenuOpen(item) }"
          @click="toggleModulo(item)"
        >
          <span class="nav-item-icon"><i :class="item.icon" /></span>
          <span class="nav-item-label">{{ item.label }}</span>
          <i v-if="item.submenus" class="pi pi-chevron-down submenu-caret" :class="{ open: isSubmenuOpen(item) }" />
        </button>
        <Transition name="submenu">
          <div v-if="isSubmenuOpen(item)" class="submenu-list">
            <div
              v-for="sub in item.submenus"
              :key="sub.to"
              class="submenu-item"
              :class="{ active: isSubmenuActive(sub.to) }"
            >
              <button class="submenu-item-btn" @click="navigate(sub.to)">
                <i :class="sub.icon" class="submenu-item-icon" />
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
      </div>
    </nav>

    <div class="sidebar-footer">
      <div class="system-info">
        <span class="brand-logo system-logo"><i class="pi pi-heart-fill" /></span>
        <div class="system-text">
          <span class="system-nome">Portal Mesa</span>
          <span class="system-versao">Versão {{ versao }}</span>
        </div>
        <TemaToggle class="btn-tema" />
      </div>
      <Button label="Sair" icon="pi pi-sign-out" severity="secondary" size="small" fluid class="btn-logout" @click="handleLogout" />
    </div>
  </div>
</template>

<style scoped>
.sidebar-nav {
  display: flex;
  flex-direction: column;
  height: 100%;
  color: #ffffff;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.brand-logo {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #ffffff;
  color: var(--brand);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.brand-logo i {
  font-size: 16px;
}

.brand-name {
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.2px;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
  padding: 16px 12px;
  overflow-y: auto;
}

.nav-section {
  padding: 0 12px 8px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.45);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border: none;
  background: transparent;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.85);
  text-align: left;
  transition: background 0.15s ease, color 0.15s ease;
}

.nav-item-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  transition: background 0.15s ease, color 0.15s ease;
}

.nav-item-icon i {
  font-size: 14px;
}

.nav-item-label {
  flex: 1;
  font-weight: 600;
}

.submenu-caret {
  font-size: 11px !important;
  opacity: 0.6;
  transition: transform 0.2s ease;
}

.submenu-caret.open {
  transform: rotate(180deg);
}

.nav-group {
  display: flex;
  flex-direction: column;
  border: 1px solid transparent;
  border-radius: 14px;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.nav-group.expanded {
  background: rgba(255, 255, 255, 0.07);
  border-color: rgba(255, 255, 255, 0.1);
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #ffffff;
}

.nav-group.expanded .nav-item {
  background: transparent;
  color: #ffffff;
}

.nav-group.expanded .nav-item-icon {
  background: #ffffff;
  color: var(--brand);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.submenu-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  position: relative;
  margin: 0 8px 10px 21px;
  padding-left: 18px;
  overflow: hidden;
}

.submenu-list::before {
  content: '';
  position: absolute;
  left: 6px;
  top: 0;
  bottom: 0;
  width: 1px;
  background: rgba(255, 255, 255, 0.15);
}

.submenu-item {
  position: relative;
  display: flex;
  align-items: center;
  border-radius: 9px;
  color: rgba(255, 255, 255, 0.72);
  transition: background 0.15s ease, color 0.15s ease;
}

.submenu-item::before {
  content: '';
  position: absolute;
  left: -15px;
  top: 50%;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: transparent;
  transform: translateY(-50%);
  transition: background 0.15s ease;
}

.submenu-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.submenu-item.active {
  background: #ffffff;
  color: var(--brand-dark);
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
}

.submenu-item.active::before {
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.2);
}

.submenu-item-btn {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 4px 8px 12px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14.5px;
  color: inherit;
  font-weight: inherit;
  text-align: left;
}

.submenu-item-icon {
  font-size: 13px;
  opacity: 0.8;
  flex-shrink: 0;
}

.submenu-item.active .submenu-item-icon {
  color: var(--brand);
  opacity: 1;
}

.favorito-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 10px 8px 4px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: inherit;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.submenu-item:hover .favorito-btn,
.favorito-btn:focus-visible {
  opacity: 0.6;
}

.favorito-btn:hover {
  opacity: 1 !important;
}

.favorito-btn i {
  font-size: 12px;
}

.favorito-btn.active {
  opacity: 1;
  color: #fbbf24;
}

.submenu-item.active .favorito-btn.active {
  color: #f59e0b;
}

@media (hover: none) {
  .favorito-btn {
    opacity: 0.5;
  }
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
  max-height: 320px;
  opacity: 1;
}

.sidebar-footer {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 12px;
  padding: 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.system-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.system-logo {
  flex-shrink: 0;
}

.sidebar-footer :deep(.btn-tema) {
  margin-left: auto;
  --p-button-text-secondary-color: rgba(255, 255, 255, 0.8);
  --p-button-text-secondary-hover-color: #ffffff;
  --p-button-text-secondary-hover-background: rgba(255, 255, 255, 0.12);
  --p-button-text-secondary-active-background: rgba(255, 255, 255, 0.2);
}

.system-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.system-nome {
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 700;
  line-height: 1.25;
}

.system-versao {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.sidebar-footer :deep(.p-button.p-button-secondary.btn-logout) {
  color: rgba(255, 255, 255, 0.7);
}

.sidebar-footer :deep(.p-button.p-button-secondary.btn-logout:hover) {
  color: #ffffff;
}

.sidebar-footer :deep(.btn-logout) {
  font-size: 13px;
  --p-button-secondary-background: transparent;
  --p-button-secondary-border-color: rgba(255, 255, 255, 0.12);
  --p-button-secondary-hover-background: rgba(239, 68, 68, 0.25);
  --p-button-secondary-hover-border-color: rgba(239, 68, 68, 0.35);
  --p-button-secondary-active-background: rgba(239, 68, 68, 0.35);
  --p-button-secondary-active-border-color: rgba(239, 68, 68, 0.45);
}
</style>
