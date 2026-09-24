<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import { familiasApi } from '@/api/familias.api'
import { useDebounce } from '@/composables/useDebounce'
import { useNotify } from '@/composables/useNotify'
import ListItemCard from '@/components/ListItemCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import { modulosConfig } from '@/config/modulos.js'

const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
const familias = ref([])
const search = ref('')

function formatDate(str) {
  if (!str) return ''
  return new Date(str).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

async function loadFamilias() {
  loading.value = true
  try {
    const { data } = await familiasApi.list(search.value || undefined)
    familias.value = data
  } catch {
    notify('Erro ao carregar famílias', 'error')
  } finally {
    loading.value = false
  }
}

const debouncedSearch = useDebounce(() => loadFamilias())

function onSearchInput() {
  debouncedSearch()
}

function onSearchClear() {
  search.value = ''
  loadFamilias()
}

onMounted(loadFamilias)
</script>

<template>
  <div class="familias-page">
    <div class="topbar">
      <h1 class="page-title">Consultar Famílias</h1>
    </div>

    <IconField class="mb-4">
      <InputIcon class="pi pi-search" />
      <InputText v-model="search" placeholder="Buscar família..." fluid @input="onSearchInput" />
    </IconField>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="familias.length === 0" icon="pi pi-home" message="Nenhuma família cadastrada">
      <template #action>
        <Button label="Cadastrar família" @click="router.push('/familias/nova')" />
      </template>
    </EmptyState>

    <div v-else class="familias-grid">
      <ListItemCard
        v-for="f in familias"
        :key="f.id"
        clickable
        icon="pi pi-heart"
        :accent-color="modulosConfig.familias.cor"
        @click="router.push(`/familias/${f.id}`)"
      >
        <template #title>{{ f.nome }}</template>
        <template #subtitle>Desde {{ formatDate(f.created_at) }}</template>
      </ListItemCard>
    </div>
  </div>
</template>

<style scoped>
.familias-page {
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

.page-title {
  font-size: 26px;
  font-weight: 800;
  text-align: center;
}

.familias-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
}
</style>
