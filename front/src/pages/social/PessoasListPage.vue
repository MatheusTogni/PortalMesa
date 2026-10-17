<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Message from 'primevue/message'
import { pessoasApi } from '@/api/pessoas.api'
import { roupasApi } from '@/api/roupas.api'
import { useNotify } from '@/composables/useNotify'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import IconButton from '@/components/IconButton.vue'
import { formatDate, formatDateTime } from '@/utils/date'

const route = useRoute()
const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
const pessoas = ref([])
const search = ref(typeof route.query.q === 'string' ? route.query.q : '')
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
watch(search, (valor) => {
  const termo = valor.trim()
  router.replace({ query: termo ? { q: termo } : {} })
  clearTimeout(buscaTimer)
  buscaTimer = setTimeout(loadPessoas, 300)
})

const pessoaSelecionadaId = ref(null)
const situacoesBrecho = ref({})

async function selecionarPessoa({ data: pessoa }) {
  if (pessoaSelecionadaId.value === pessoa.id) {
    pessoaSelecionadaId.value = null
    return
  }
  pessoaSelecionadaId.value = pessoa.id
  try {
    const { data } = await roupasApi.elegibilidade(pessoa.id)
    situacoesBrecho.value[pessoa.id] = data
  } catch {
    notify('Erro ao consultar situação no brechó', 'error')
  }
}

function textoUltimaRetirada(situacao) {
  const ultima = situacao.ultima_retirada
  if (!ultima) return 'Nunca retirou no brechó.'
  return `Última retirada no brechó: ${formatDate(ultima.data)} (${ultima.tipo === 'venda' ? 'venda' : 'doação'}).`
}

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

function onPessoaSalva(_, editado) {
  notify(editado ? 'Pessoa atualizada com sucesso!' : 'Pessoa cadastrada com sucesso!')
  if (editado) loadPessoas()
  else loadUltimas()
}

onMounted(loadPessoas)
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

    <DataTable v-else :value="pessoas" dataKey="id" class="pessoas-table" @row-click="selecionarPessoa">
      <Column header="Nome">
        <template #body="{ data }">
          {{ data.nome }}
          <Message
            v-if="pessoaSelecionadaId === data.id && situacoesBrecho[data.id]"
            :severity="situacoesBrecho[data.id].pode ? 'success' : 'error'"
            class="situacao-brecho"
          >
            <div>{{ textoUltimaRetirada(situacoesBrecho[data.id]) }}</div>
            <div v-if="situacoesBrecho[data.id].pode">Apta para retirar no brechó este mês.</div>
            <div v-for="motivo in situacoesBrecho[data.id].motivos" v-else :key="motivo">{{ motivo }}</div>
          </Message>
        </template>
      </Column>
      <Column field="telefone" header="Telefone" />
      <Column field="bairro" header="Bairro" />
      <Column header="Cadastrado em">
        <template #body="{ data }">{{ formatDateTime(data.created_at) }}</template>
      </Column>
      <Column header="Última retirada no brechó">
        <template #body="{ data }">{{ data.ultima_movimentacao ? formatDate(data.ultima_movimentacao) : '—' }}</template>
      </Column>
      <Column header="Ações">
        <template #body="{ data }">
          <div class="pessoa-acoes" @click.stop>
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

.pessoas-table :deep(tbody tr) {
  cursor: pointer;
}

.situacao-brecho {
  margin-top: 0.5rem;
}
</style>
