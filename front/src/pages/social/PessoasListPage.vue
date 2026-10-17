<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { pessoasApi } from '@/api/pessoas.api'
import { useNotify } from '@/composables/useNotify'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import IconButton from '@/components/IconButton.vue'

const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
const pessoas = ref([])
const search = ref('')
const pessoaFormOpen = ref(false)
const pessoaEditando = ref(null)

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

let buscaTimer = null
watch(search, () => {
  clearTimeout(buscaTimer)
  buscaTimer = setTimeout(loadPessoas, 300)
})

function abrirDetalhe(pessoa) {
  router.push(`/social/pessoas/${pessoa.id}`)
}

function abrirNovaPessoa() {
  pessoaEditando.value = null
  pessoaFormOpen.value = true
}

function abrirEditarPessoa(pessoa) {
  pessoaEditando.value = pessoa
  pessoaFormOpen.value = true
}

function onPessoaSalva() {
  notify(pessoaEditando.value ? 'Pessoa atualizada com sucesso!' : 'Pessoa cadastrada com sucesso!')
  if (pessoaEditando.value) loadPessoas()
  else loadUltimas()
}

onMounted(loadUltimas)
</script>

<template>
  <div class="pessoas-list-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar por nome...">
      <template #actions>
        <Button label="Cadastrar Pessoa" icon="pi pi-plus" severity="success" @click="abrirNovaPessoa" />
      </template>
    </ListToolbar>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="pessoas.length === 0" icon="pi pi-user" message="Nenhuma pessoa encontrada" />

    <DataTable v-else :value="pessoas" dataKey="id" class="pessoas-table">
      <Column field="nome" header="Nome" />
      <Column field="telefone" header="Telefone" />
      <Column field="bairro" header="Bairro" />
      <Column header="Ações">
        <template #body="{ data }">
          <div class="pessoa-acoes">
            <IconButton icon="pi pi-eye" aria-label="Visualizar" @click="abrirDetalhe(data)" />
            <IconButton icon="pi pi-pencil" aria-label="Editar" @click="abrirEditarPessoa(data)" />
          </div>
        </template>
      </Column>
    </DataTable>

    <PessoaFormDialog v-model="pessoaFormOpen" :pessoa="pessoaEditando" @saved="onPessoaSalva" />
  </div>
</template>

<style scoped>
.pessoas-list-page {
  display: flex;
  flex-direction: column;
}

.pessoa-acoes {
  display: flex;
}
</style>
