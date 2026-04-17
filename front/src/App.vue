<template>
  <v-app theme="dark">
    <!-- App Bar -->
    <v-app-bar
      v-if="auth.isAuthenticated"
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
          <v-icon color="white">mdi-hand-heart</v-icon>
          <span class="font-weight-bold text-white">Redime</span>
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
      <router-view />
    </v-main>

    <!-- Bottom Navigation -->
    <v-bottom-navigation
      v-if="auth.isAuthenticated && !isSubPage"
      v-model="activeTab"
      color="primary"
      grow
      elevation="8"
    >
      <v-btn value="dashboard" @click="router.push('/dashboard')">
        <v-icon>mdi-home</v-icon>
        <span>Início</span>
      </v-btn>
      <v-btn value="roupas" @click="router.push('/roupas')">
        <v-icon>mdi-hanger</v-icon>
        <span>Roupas</span>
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
import { useAuthStore } from '@/stores/auth.store'
import { useSnackbarStore } from '@/stores/snackbar.store'

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const route = useRoute()
const router = useRouter()

const isDetailPage = computed(
  () => route.path.startsWith('/pessoas/') && !!route.params.id,
)

const isSubPage = computed(
  () => isDetailPage.value || route.path === '/pessoas',
)

const activeTab = ref('dashboard')
watch(
  () => route.path,
  (path) => {
    activeTab.value = path.startsWith('/roupas') ? 'roupas' : 'dashboard'
  },
  { immediate: true },
)

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>
