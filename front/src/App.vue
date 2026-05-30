<template>
  <v-app theme="dark">

    <!-- App Bar (mobile ou detalhe no desktop) -->
    <v-app-bar
      v-if="auth.isAuthenticated && (!lgAndUp || isDetailPage)"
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
        <DesktopEsportesPage v-else-if="modulo === 'esportes'" />
        <DesktopArtesPage v-else-if="modulo === 'artes'" />
        <DesktopPage v-else />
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

<script lang="ts" setup>
import { ref, computed, watch, defineAsyncComponent } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '@/stores/auth.store'
import { useSnackbarStore } from '@/stores/snackbar.store'

const DesktopPage = defineAsyncComponent(() => import('@/pages/roupas/DesktopPage.vue'))
const DesktopEsportesPage = defineAsyncComponent(() => import('@/pages/esportes/DesktopEsportesPage.vue'))
const DesktopArtesPage = defineAsyncComponent(() => import('@/pages/artes/DesktopArtesPage.vue'))

const { lgAndUp } = useDisplay()

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const route = useRoute()
const router = useRouter()

const modulo = computed(() => auth.user?.modulo ?? 'roupas')

const moduloTitle = computed(() => {
  if (modulo.value === 'esportes') return 'Esportes'
  if (modulo.value === 'artes') return 'Técnicas de Artes'
  return 'Doação de Roupas'
})

const moduloBarColor = computed(() => {
  if (modulo.value === 'esportes') return '#FF9800'
  if (modulo.value === 'artes') return '#9C27B0'
  return 'primary'
})

const moduloNavColor = computed(() => {
  if (modulo.value === 'esportes') return '#FF9800'
  if (modulo.value === 'artes') return '#CE93D8'
  return '#7EB8FF'
})

const moduloIcon = computed(() => {
  if (modulo.value === 'esportes') return 'mdi-trophy-outline'
  if (modulo.value === 'artes') return 'mdi-palette-outline'
  return 'mdi-hand-heart'
})

const isDetailPage = computed(
  () => route.path.startsWith('/pessoas/') && !!route.params.id,
)

const isSubPage = computed(
  () => isDetailPage.value
    || route.path === '/pessoas-lista'
    || route.path === '/esportes-lista'
    || route.path === '/esportes-alunos-lista'
    || route.path === '/artes-lista'
    || route.path === '/artes-alunos-lista',
)

const subPageTitle = computed(() => {
  if (isDetailPage.value) return 'Detalhes'
  if (route.path === '/pessoas-lista') return 'Pessoas'
  if (route.path === '/esportes-lista') return 'Modalidades'
  if (route.path === '/esportes-alunos-lista') return 'Lista de Alunos'
  if (route.path === '/artes-lista') return 'Técnicas'
  if (route.path === '/artes-alunos-lista') return 'Lista de Alunos'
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
    else activeTab.value = modulo.value === 'esportes' ? 'esportes' : modulo.value === 'artes' ? 'artes' : 'roupas'
  },
  { immediate: true },
)

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>
