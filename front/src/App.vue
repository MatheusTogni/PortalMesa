<template>
  <v-app theme="dark">

    <!-- App Bar (mobile ou detalhe no desktop) -->
    <v-app-bar
      v-if="auth.isAuthenticated && (!lgAndUp || isDetailPage || isFamiliaDetalhePage)"
      :color="moduloBarColor"
      flat
      density="comfortable"
    >
      <v-btn
        v-if="isDetailPage"
        icon="mdi-arrow-left"
        @click="router.back()"
        variant="text"
        color="white"
      />
      <v-app-bar-title>
        <div v-if="!isSubPage" class="d-flex align-center" style="gap: 8px">
          <v-icon class="mr-2 mb-1" color="white">{{ moduloIcon }}</v-icon>
          <span class="font-weight-bold text-white">{{ moduloTitle }}</span>
        </div>
        <span v-else class="font-weight-semibold text-white">{{ subPageTitle }}</span>
      </v-app-bar-title>
      <template #append>
        <v-btn
          icon="mdi-logout"
          variant="text"
          color="white"
          @click="handleLogout"
        />
      </template>
    </v-app-bar>

    <!-- Main -->
    <v-main>
      <template v-if="auth.isAuthenticated && lgAndUp && !isDetailPage">
        <DesktopPage v-if="modulo === 'roupas'" />
        <DesktopFamiliasPage v-else-if="modulo === 'familias'" />
        <DesktopAdminPage v-else-if="modulo === 'admin'" />
        <DesktopAtividadesPage v-else />
      </template>
      <router-view v-else />
    </v-main>

    <!-- Bottom Navigation (mobile only) -->
    <v-bottom-navigation
      v-if="auth.isAuthenticated && !isDetailPage && !lgAndUp"
      v-model="activeTab"
      :color="moduloNavColor"
      grow
      elevation="8"
    >
      <template v-if="modulo === 'esportes'">
        <v-btn value="esportes-chamadas" @click="router.push('/esportes-chamadas')">
          <v-icon>mdi-clipboard-check-outline</v-icon>
          <span>Chamadas</span>
        </v-btn>
        <v-btn value="esportes-alunos" @click="router.push('/esportes-alunos')">
          <v-icon>mdi-account-group</v-icon>
          <span>Alunos</span>
        </v-btn>
        <v-btn value="esportes" @click="router.push('/esportes')">
          <v-icon>mdi-trophy-outline</v-icon>
          <span>Esportes</span>
        </v-btn>
      </template>
      <template v-else-if="modulo === 'artes'">
        <v-btn value="artes-chamadas" @click="router.push('/artes-chamadas')">
          <v-icon>mdi-clipboard-check-outline</v-icon>
          <span>Chamadas</span>
        </v-btn>
        <v-btn value="artes-alunos" @click="router.push('/artes-alunos')">
          <v-icon>mdi-account-group</v-icon>
          <span>Alunos</span>
        </v-btn>
        <v-btn value="artes" @click="router.push('/artes')">
          <v-icon>mdi-palette-outline</v-icon>
          <span>Técnicas</span>
        </v-btn>
      </template>
      <template v-else-if="modulo === 'familias'">
        <v-btn value="familias" @click="router.push('/familias')">
          <v-icon>mdi-home-heart</v-icon>
          <span>Famílias</span>
        </v-btn>
        <v-btn value="familias-lista" @click="router.push('/familias-lista')">
          <v-icon>mdi-home-group</v-icon>
          <span>Ver Todas</span>
        </v-btn>
      </template>
      <template v-else-if="modulo === 'admin'">
        <v-btn value="admin" @click="router.push('/admin')">
          <v-icon>mdi-shield-crown-outline</v-icon>
          <span>Painel</span>
        </v-btn>
      </template>
      <template v-else>
        <v-btn value="roupas" @click="router.push('/roupas')">
          <v-icon>mdi-hanger</v-icon>
          <span>Roupas</span>
        </v-btn>
        <v-btn value="pessoas" @click="router.push('/pessoas')">
          <v-icon>mdi-account-group</v-icon>
          <span>Pessoas</span>
        </v-btn>
        <v-btn value="relatorios" @click="router.push('/relatorios')">
          <v-icon>mdi-swap-horizontal</v-icon>
          <span>Movimentações</span>
        </v-btn>
      </template>
    </v-bottom-navigation>

    <!-- Global Snackbar -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="3000"
      location="top"
      rounded="lg"
    >
      {{ snackbar.message }}
      <template #actions>
        <v-btn icon="mdi-close" size="small" variant="text" @click="snackbar.show = false" />
      </template>
    </v-snackbar>

  </v-app>
</template>

<script setup>
import { ref, computed, watch, defineAsyncComponent } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '@/stores/auth.store'
import { useSnackbarStore } from '@/stores/snackbar.store'

const DesktopPage = defineAsyncComponent(() => import('@/pages/roupas/DesktopPage.vue'))
const DesktopAtividadesPage = defineAsyncComponent(() => import('@/pages/atividades/DesktopAtividadesPage.vue'))
const DesktopFamiliasPage = defineAsyncComponent(() => import('@/pages/familias/DesktopFamiliasPage.vue'))
const DesktopAdminPage = defineAsyncComponent(() => import('@/pages/admin/DesktopAdminPage.vue'))

const { lgAndUp } = useDisplay()

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const route = useRoute()
const router = useRouter()

const modulo = computed(() => auth.user?.modulo ?? 'roupas')

const moduloTitle = computed(() => {
  if (modulo.value === 'esportes') return 'Esportes'
  if (modulo.value === 'artes') return 'Técnicas de Artes'
  if (modulo.value === 'familias') return 'Famílias'
  if (modulo.value === 'admin') return 'Administração'
  return 'Doação de Roupas'
})

const moduloBarColor = computed(() => {
  if (modulo.value === 'esportes') return '#FF9800'
  if (modulo.value === 'artes') return '#9C27B0'
  if (modulo.value === 'familias') return '#00897B'
  if (modulo.value === 'admin') return '#F44336'
  return 'primary'
})

const moduloNavColor = computed(() => {
  if (modulo.value === 'esportes') return '#FF9800'
  if (modulo.value === 'artes') return '#9C27B0'
  if (modulo.value === 'familias') return '#4DB6AC'
  if (modulo.value === 'admin') return '#F44336'
  return '#7EB8FF'
})

const moduloIcon = computed(() => {
  if (modulo.value === 'esportes') return 'mdi-trophy-outline'
  if (modulo.value === 'artes') return 'mdi-palette-outline'
  if (modulo.value === 'familias') return 'mdi-home-heart'
  if (modulo.value === 'admin') return 'mdi-shield-crown-outline'
  return 'mdi-hand-heart'
})

const isDetailPage = computed(
  () => route.path.startsWith('/pessoas/') && !!route.params.id,
)

const isFamiliaDetalhePage = computed(
  () => route.path.startsWith('/familias/') && !!route.params.id,
)

const isSubPage = computed(
  () => isDetailPage.value
    || isFamiliaDetalhePage.value
    || route.path === '/pessoas-lista'
    || route.path === '/esportes-lista'
    || route.path === '/esportes-alunos-lista'
    || route.path === '/artes-lista'
    || route.path === '/artes-alunos-lista'
    || route.path === '/familias-lista',
)

const subPageTitle = computed(() => {
  if (isDetailPage.value) return 'Detalhes'
  if (isFamiliaDetalhePage.value) return 'Detalhes da Família'
  if (route.path === '/pessoas-lista') return 'Pessoas'
  if (route.path === '/esportes-lista') return 'Modalidades'
  if (route.path === '/esportes-alunos-lista') return 'Lista de Alunos'
  if (route.path === '/artes-lista') return 'Técnicas'
  if (route.path === '/artes-alunos-lista') return 'Lista de Alunos'
  if (route.path === '/familias-lista') return 'Famílias'
  return ''
})

const activeTab = ref('roupas')
watch(
  () => route.path,
  (path) => {
    if (path === '/esportes-alunos-lista') activeTab.value = 'esportes-alunos'
    else if (path === '/esportes-alunos') activeTab.value = 'esportes-alunos'
    else if (path === '/esportes-chamadas') activeTab.value = 'esportes-chamadas'
    else if (path.startsWith('/esportes-lista')) activeTab.value = 'esportes'
    else if (path.startsWith('/esportes')) activeTab.value = 'esportes'
    else if (path === '/artes-alunos-lista') activeTab.value = 'artes-alunos'
    else if (path === '/artes-alunos') activeTab.value = 'artes-alunos'
    else if (path === '/artes-chamadas') activeTab.value = 'artes-chamadas'
    else if (path.startsWith('/artes-lista')) activeTab.value = 'artes'
    else if (path.startsWith('/artes')) activeTab.value = 'artes'
    else if (path.startsWith('/pessoas')) activeTab.value = 'pessoas'
    else if (path === '/relatorios') activeTab.value = 'relatorios'
    else if (path === '/familias-lista') activeTab.value = 'familias-lista'
    else if (path.startsWith('/familias')) activeTab.value = 'familias'
    else if (path === '/admin') activeTab.value = 'admin'
    else activeTab.value = modulo.value === 'esportes' ? 'esportes' : modulo.value === 'artes' ? 'artes' : modulo.value === 'familias' ? 'familias' : modulo.value === 'admin' ? 'admin' : 'roupas'
  },
  { immediate: true },
)

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>
