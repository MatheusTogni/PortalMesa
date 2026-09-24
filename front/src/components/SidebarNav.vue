<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { useAuthStore } from '@/stores/auth.store'
import { modulosConfig } from '@/config/modulos.js'
import { useFavoritos } from '@/composables/useFavoritos'

const props = defineProps({
  navItems: { type: Array, required: true },
})

const emit = defineEmits(['navigate', 'close'])

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const { isFavorito, toggleFavorito } = useFavoritos()

const search = ref('')

const filteredNavItems = computed(() => {
  const termo = search.value.trim().toLowerCase()
  if (!termo) return props.navItems

  return props.navItems
    .map((item) => {
      const moduloMatch = item.label.toLowerCase().includes(termo)
      const submenus = item.submenus?.filter((sub) => sub.label.toLowerCase().includes(termo))
      if (moduloMatch) return item
      if (submenus?.length) return { ...item, submenus }
      return null
    })
    .filter(Boolean)
})

const activeModulo = computed(() => route.meta.modulo)
const moduloExpandido = ref(route.meta.modulo ?? null)

function isSubmenuOpen(item) {
  return !!item.submenus && (moduloExpandido.value === item.modulo || !!search.value.trim())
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
    <div class="profile-card">
      <img src="@/assets/logo.png" alt="Mesa" class="profile-avatar" />
      <div class="profile-info">
        <span class="profile-nome">{{ auth.user?.nome }}</span>
        <span class="profile-login">{{ auth.user?.login }}</span>
      </div>
      <IconButton icon="pi pi-times" aria-label="Fechar menu" size="small" class="close-btn" @click="emit('close')" />
    </div>
    <div class="profile-bar" />

    <IconField class="search-field">
      <InputIcon class="pi pi-search" />
      <InputText v-model="search" placeholder="Pesquisar menus..." fluid />
    </IconField>

    <nav class="nav-list">
      <template v-for="item in filteredNavItems" :key="item.modulo">
        <button
          class="nav-item"
          :class="{ active: activeModulo === item.modulo, expanded: isSubmenuOpen(item) }"
          :style="{ '--modulo-cor': modulosConfig[item.modulo].cor }"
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
              :style="{ '--modulo-cor': modulosConfig[item.modulo].cor }"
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

      <p v-if="filteredNavItems.length === 0" class="no-results">Nenhum menu encontrado</p>
    </nav>

    <div class="sidebar-footer">
      <Button label="Sair" icon="pi pi-sign-out" severity="danger" fluid @click="handleLogout" />
    </div>
  </div>
</template>

<style scoped>
.sidebar-nav {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 4px 16px;
}

.profile-avatar {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  object-fit: cover;
  flex-shrink: 0;
  background: var(--p-content-hover-background);
}

.profile-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.close-btn {
  flex-shrink: 0;
}

.profile-nome {
  font-size: 16px;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-login {
  font-size: 13px;
  color: var(--p-text-muted-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-bar {
  height: 3px;
  border-radius: 3px;
  background: linear-gradient(90deg, #7EB8FF, color-mix(in srgb, #7EB8FF 30%, transparent));
  margin-bottom: 16px;
}

.search-field {
  margin-bottom: 16px;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
  padding-bottom: 8px;
}

.no-results {
  font-size: 14px;
  color: var(--p-text-muted-color);
  text-align: center;
  padding: 20px 0;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0.75rem 1.125rem;
  border: 1px solid var(--p-content-border-color);
  background: var(--p-content-hover-background);
  border-radius: 12px;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1.5;
  color: var(--p-text-color);
  text-align: left;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.nav-item-icon {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--modulo-cor);
}

.nav-item-icon i {
  font-size: 15px;
}

.nav-item-label {
  flex: 1;
  font-weight: 600;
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
  border-color: color-mix(in srgb, var(--modulo-cor) 40%, var(--p-content-border-color));
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.nav-item.active,
.nav-item.expanded {
  background: color-mix(in srgb, var(--modulo-cor) 16%, transparent);
  border-color: color-mix(in srgb, var(--modulo-cor) 45%, transparent);
  color: var(--modulo-cor);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.nav-item.active .nav-item-icon,
.nav-item.expanded .nav-item-icon {
  color: var(--modulo-cor);
}

.submenu-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 2px 0 2px 10px;
  overflow: hidden;
}

.submenu-item {
  display: flex;
  align-items: center;
  gap: 2px;
  border-radius: 12px;
  border: 1px solid var(--p-content-border-color);
  background: var(--p-content-background);
  color: var(--p-text-color);
}

.submenu-item:hover {
  border-color: color-mix(in srgb, var(--modulo-cor) 40%, var(--p-content-border-color));
}

.submenu-item.active {
  background: color-mix(in srgb, var(--modulo-cor) 14%, transparent);
  border-color: var(--modulo-cor);
  color: var(--modulo-cor);
  font-weight: 700;
}

.submenu-item-btn {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 12px 4px 12px 16px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  color: inherit;
  text-align: left;
}

.favorito-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 14px 12px 4px;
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
  max-height: 320px;
  opacity: 1;
}

.sidebar-footer {
  padding-top: 12px;
}
</style>
