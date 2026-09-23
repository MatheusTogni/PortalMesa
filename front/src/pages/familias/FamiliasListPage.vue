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

    <div v-if="loading" class="state-center">
      <i class="pi pi-spin pi-spinner" style="font-size: 2.5rem" />
    </div>

    <div v-else-if="familias.length === 0" class="state-card">
      <i class="pi pi-home" style="font-size: 3rem; opacity: 0.3" />
      <p class="state-title">Nenhuma família cadastrada</p>
      <Button label="Cadastrar família" @click="router.push('/familias/nova')" />
    </div>

    <div v-else class="familias-grid">
      <div
        v-for="f in familias"
        :key="f.id"
        class="familia-card"
        @click="router.push(`/familias/${f.id}`)"
      >
        <div class="familia-avatar"><i class="pi pi-heart" /></div>
        <div class="familia-body">
          <span class="familia-nome">{{ f.nome }}</span>
          <span class="familia-data">Desde {{ formatDate(f.created_at) }}</span>
        </div>
        <i class="pi pi-chevron-right nav-chevron" />
      </div>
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

.state-center {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

.state-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 16px;
  padding: 48px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.state-title {
  font-size: 18px;
  font-weight: 600;
}

.familias-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
}

.familia-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 22px;
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 14px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.familia-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
}

.familia-avatar {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(77, 182, 172, 0.12);
  color: #4DB6AC;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.familia-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.familia-nome {
  font-size: 19px;
  font-weight: 600;
}

.familia-data {
  font-size: 16px;
  color: var(--p-text-muted-color);
  margin-top: 3px;
}

.nav-chevron {
  font-size: 1.2rem;
  opacity: 0.55;
}
</style>
