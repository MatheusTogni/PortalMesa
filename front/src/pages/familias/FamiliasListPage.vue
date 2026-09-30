<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { familiasApi } from '@/api/familias.api'
import { useDebounce } from '@/composables/useDebounce'
import { useNotify } from '@/composables/useNotify'
import { formatDate } from '@/utils/date'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'

const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
const familias = ref([])
const search = ref('')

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

function abrirDetalhe(event) {
  router.push(`/familias/${event.data.id}`)
}

onMounted(loadFamilias)
</script>

<template>
  <div class="familias-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar família..." @update:search="onSearchInput">
      <template #actions>
        <Button label="Nova Família" severity="success" icon="pi pi-plus" @click="router.push('/familias/nova')" />
      </template>
    </ListToolbar>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="familias.length === 0" icon="pi pi-home" message="Nenhuma família cadastrada">
      <template #action>
        <Button label="Cadastrar família" severity="success" @click="router.push('/familias/nova')" />
      </template>
    </EmptyState>

    <DataTable v-else :value="familias" dataKey="id" class="familias-table" @row-click="abrirDetalhe">
      <Column field="nome" header="Nome" />
      <Column header="Cadastrada em">
        <template #body="{ data }">{{ formatDate(data.created_at) }}</template>
      </Column>
    </DataTable>
  </div>
</template>

<style scoped>
.familias-page {
  display: flex;
  flex-direction: column;
}

.familias-table :deep(.p-datatable-tbody > tr) {
  cursor: pointer;
}
</style>
