<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { pessoasApi } from '@/api/pessoas.api'
import { useNotify } from '@/composables/useNotify'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'

const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
const pessoas = ref([])
const search = ref('')
const pessoaFormOpen = ref(false)

async function loadUltimas() {
  loading.value = true
  try {
    const { data } = await pessoasApi.list(undefined, 10)
    pessoas.value = data
  } catch {
    notify('Erro ao carregar pessoas', 'error')
  } finally {
    loading.value = false
  }
}

async function loadPessoas() {
  const termo = search.value.trim()
  if (!termo) {
    await loadUltimas()
    return
  }
  loading.value = true
  try {
    const { data } = await pessoasApi.list(termo)
    pessoas.value = data
  } catch {
    notify('Erro ao carregar pessoas', 'error')
  } finally {
    loading.value = false
  }
}

function abrirDetalhe(event) {
  router.push(`/roupas/pessoas/${event.data.id}`)
}

function onPessoaCriada() {
  loadUltimas()
}

onMounted(loadUltimas)
</script>

<template>
  <div class="pessoas-list-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar por nome... (Enter para pesquisar)" @search-enter="loadPessoas">
      <template #actions>
        <Button label="Cadastrar Pessoa" icon="pi pi-plus" severity="success" @click="pessoaFormOpen = true" />
      </template>
    </ListToolbar>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="pessoas.length === 0" icon="pi pi-user" message="Nenhuma pessoa encontrada" />

    <DataTable v-else :value="pessoas" dataKey="id" class="pessoas-table" @row-click="abrirDetalhe">
      <Column field="nome" header="Nome" />
      <Column field="telefone" header="Telefone" />
      <Column field="bairro" header="Bairro" />
    </DataTable>

    <PessoaFormDialog v-model="pessoaFormOpen" :pessoa="null" @saved="onPessoaCriada" />
  </div>
</template>

<style scoped>
.pessoas-list-page {
  display: flex;
  flex-direction: column;
}

.pessoas-table :deep(.p-datatable-tbody > tr) {
  cursor: pointer;
}
</style>
