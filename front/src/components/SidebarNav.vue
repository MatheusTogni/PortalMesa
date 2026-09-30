<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import { useAuthStore } from '@/stores/auth.store'
import { useFavoritos } from '@/composables/useFavoritos'

const props = defineProps({
  navItems: { type: Array, required: true },
})

const emit = defineEmits(['navigate'])

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const { isFavorito, toggleFavorito } = useFavoritos()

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
    <nav class="nav-list">
      <template v-for="item in navItems" :key="item.modulo">
        <button
          class="nav-item"
          :class="{ active: activeModulo === item.modulo, expanded: isSubmenuOpen(item) }"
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
      </template>
    </nav>

    <div class="sidebar-footer">
      <Button label="Sair" icon="pi pi-sign-out" severity="danger" size="small" fluid @click="handleLogout" />
    </div>
  </div>
</template>

<style scoped>
.sidebar-nav {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
  padding: 4px 0 8px;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0.5rem 0.75rem;
  border: none;
  background: transparent;
  border-radius: 10px;
  cursor: pointer;
  font-size: 0.875rem;
  line-height: 1.4;
  color: var(--text);
  text-align: left;
  transition: background 0.15s ease, color 0.15s ease;
}

.nav-item-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 8px;
  background: color-mix(in srgb, var(--brand) 10%, transparent);
  color: var(--brand);
  transition: background 0.15s ease, color 0.15s ease;
}

.nav-item-icon i {
  font-size: 13px;
}

.nav-item-label {
  flex: 1;
  font-weight: 600;
  color: var(--text-h);
}

.submenu-caret {
  font-size: 11px !important;
  color: var(--p-text-muted-color);
  transition: transform 0.2s ease;
}

.submenu-caret.open {
  transform: rotate(180deg);
}

.nav-item:hover {
  background: var(--bg);
}

.nav-item.active,
.nav-item.expanded {
  background: color-mix(in srgb, var(--brand) 8%, transparent);
}

.nav-item.active .nav-item-icon,
.nav-item.expanded .nav-item-icon {
  background: var(--brand);
  color: #ffffff;
}

.submenu-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px 0 6px 20px;
  margin-left: 14px;
  border-left: 2px solid var(--border);
  overflow: hidden;
}

.submenu-item {
  display: flex;
  align-items: center;
  gap: 2px;
  border-radius: 8px;
  background: transparent;
  color: var(--text);
}

.submenu-item:hover {
  background: var(--bg);
}

.submenu-item.active {
  background: color-mix(in srgb, var(--brand) 8%, transparent);
  color: var(--brand-dark);
  font-weight: 700;
}

.submenu-item-btn {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 4px 7px 10px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 13px;
  color: inherit;
  text-align: left;
}

.submenu-item-icon {
  font-size: 12px;
  color: var(--p-text-muted-color);
  flex-shrink: 0;
}

.submenu-item.active .submenu-item-icon {
  color: var(--brand);
}

.favorito-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 7px 10px 7px 4px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--p-text-muted-color);
  opacity: 0.4;
}

.favorito-btn:hover {
  opacity: 1;
}

.favorito-btn i {
  font-size: 12px;
}

.favorito-btn.active {
  opacity: 1;
  color: #f59e0b;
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
  padding-top: 12px;
  border-top: 1px solid var(--border);
}
</style>
