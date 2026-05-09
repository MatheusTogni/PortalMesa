<template>
  <v-app theme="dark">

    <!-- App Bar (mobile ou detalhe no desktop) -->
    <v-app-bar
      v-if="auth.isAuthenticated && (!lgAndUp || isDetailPage)"
      color="primary"
      flat
      density="comfortable"
    >
      <v-btn
        v-if="isSubPage"
        icon="mdi-arrow-left"
        @click="router.back()"
        variant="text"
        color="white"
      />
      <v-app-bar-title>
        <div v-if="!isSubPage" class="d-flex align-center" style="gap: 8px">
          <v-icon class="mr-2 mb-1" color="white">mdi-hand-heart</v-icon>
          <span class="font-weight-bold text-white">Doação de Roupas</span>
        </div>
        <span v-else class="font-weight-semibold text-white">{{ isDetailPage ? 'Detalhes' : 'Pessoas' }}</span>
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
      <DesktopPage v-if="auth.isAuthenticated && lgAndUp && !isDetailPage" />
      <router-view v-else />
    </v-main>

    <!-- Bottom Navigation (mobile only) -->
    <v-bottom-navigation
      v-if="auth.isAuthenticated && !isSubPage && !lgAndUp"
      v-model="activeTab"
      color="#7EB8FF"
      grow
      elevation="8"
    >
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
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '@/stores/auth.store'
import { useSnackbarStore } from '@/stores/snackbar.store'
import DesktopPage from '@/pages/DesktopPage.vue'

const { lgAndUp } = useDisplay()

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const route = useRoute()
const router = useRouter()

const isDetailPage = computed(
  () => route.path.startsWith('/pessoas/') && !!route.params.id,
)

const isSubPage = computed(
  () => isDetailPage.value || route.path === '/pessoas-lista',
)

const activeTab = ref('roupas')
watch(
  () => route.path,
  (path) => {
    if (path.startsWith('/pessoas')) activeTab.value = 'pessoas'
    else if (path === '/relatorios') activeTab.value = 'relatorios'
    else activeTab.value = 'roupas'
  },
  { immediate: true },
)

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>
