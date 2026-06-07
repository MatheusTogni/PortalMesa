<template>
  <div class="page-wrap">
    <div class="search-bar">
      <v-text-field
        v-model="search"
        placeholder="Buscar família..."
        prepend-inner-icon="mdi-magnify"
        clearable
        variant="outlined"
        rounded="xl"
        density="comfortable"
        hide-details
        bg-color="#1A2535"
        @update:model-value="debouncedSearch"
        @click:clear="onClear"
      />
    </div>

    <div v-if="loading" class="state-center">
      <v-progress-circular indeterminate color="#4DB6AC" size="40" />
    </div>

    <div v-else-if="familias.length === 0" class="state-center">
      <v-icon size="48" color="rgba(255,255,255,0.15)">mdi-home-off-outline</v-icon>
      <p class="text-body-2 text-medium-emphasis">Nenhuma família encontrada</p>
    </div>

    <template v-else>
      <v-card
        v-for="f in familias"
        :key="f.id"
        class="familia-card mb-3"
        rounded="xl"
        @click="router.push(`/familias/${f.id}`)"
      >
        <div class="card-row">
          <div class="familia-avatar">
            <v-icon size="22" color="#4DB6AC">mdi-home-heart</v-icon>
          </div>
          <div class="familia-info">
            <span class="familia-nome">{{ f.nome }}</span>
            <span class="familia-data">Desde {{ formatDate(f.created_at) }}</span>
          </div>
          <v-icon size="18" color="rgba(255,255,255,0.2)">mdi-chevron-right</v-icon>
        </div>
      </v-card>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { familiasApi } from '@/api/familias.api'

const router = useRouter()
const familias = ref([])
const loading = ref(false)
const search = ref('')
let timer = null

function formatDate(str) {
  if (!str) return ''
  return new Date(str).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function debouncedSearch() {
  clearTimeout(timer)
  timer = setTimeout(load, 400)
}

function onClear() {
  search.value = ''
  load()
}

async function load() {
  loading.value = true
  try {
    const { data } = await familiasApi.list(search.value || undefined)
    familias.value = data
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.page-wrap { padding: 16px 16px 96px; }
.search-bar { margin-bottom: 16px; }
.state-center { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 60px 0; }
.familia-card { background-color: #1A2535 !important; border: 1px solid rgba(77,182,172,0.15) !important; cursor: pointer; }
.card-row { display: flex; align-items: center; gap: 12px; padding: 14px 16px; }
.familia-avatar { width: 44px; height: 44px; border-radius: 12px; background: rgba(77,182,172,0.12); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.familia-info { flex: 1; min-width: 0; }
.familia-nome { display: block; font-size: 14px; font-weight: 600; color: white; }
.familia-data { display: block; font-size: 11px; color: rgba(255,255,255,0.35); margin-top: 2px; }
</style>
