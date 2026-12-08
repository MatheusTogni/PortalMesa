<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import { pessoasApi } from '@/api/pessoas.api'
import { roupasApi } from '@/api/roupas.api'
import { useNotify } from '@/composables/useNotify'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import IconButton from '@/components/IconButton.vue'
import SituacaoBrechoMessage from '@/components/SituacaoBrechoMessage.vue'
import { formatDate, formatDateTime } from '@/utils/date'

const route = useRoute()
const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
const pessoas = ref([])
const search = ref(typeof route.query.q === 'string' ? route.query.q : '')
const pessoaFormOpen = ref(false)
const pessoaEditando = ref(null)

// Regra do brechó: 1 retirada (venda ou doação) por mês do calendário.
const SITUACOES = [
  { value: 'todos', label: 'Todas as pessoas' },
  { value: 'pode', label: 'Podem retirar este mês' },
  { value: 'nao_pode', label: 'Já retiraram este mês' },
]
const situacaoDaUrl = SITUACOES.some((s) => s.value === route.query.situacao) ? route.query.situacao : 'todos'
const situacao = ref(situacaoDaUrl)

// Sem busca nem filtro, mostra só os 10 cadastros mais recentes; com filtro, todas as pessoas que se encaixam.
async function loadPessoas() {
  const termo = search.value.trim()
  const filtro = situacao.value === 'todos' ? undefined : situacao.value
  loading.value = true
  try {
    const { data } = await pessoasApi.list(termo || undefined, !termo && !filtro ? 10 : undefined, filtro)
    pessoas.value = data
  } catch {
    notify('Erro ao carregar pessoas', 'error')
  } finally {
    loading.value = false
  }
}

function atualizarUrl() {
  const termo = search.value.trim()
  router.replace({
    query: {
      ...(termo ? { q: termo } : {}),
      ...(situacao.value !== 'todos' ? { situacao: situacao.value } : {}),
    },
  })
}

let buscaTimer = null
watch(search, () => {
  atualizarUrl()
  clearTimeout(buscaTimer)
  buscaTimer = setTimeout(loadPessoas, 300)
})

watch(situacao, () => {
  atualizarUrl()
  loadPessoas()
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
  loadPessoas()
}

onMounted(loadPessoas)
</script>

<template>
  <div class="pessoas-list-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar por nome...">
      <template #filters>
        <FloatLabel variant="in" class="filtro-situacao">
          <IconField>
            <CampoIcone campo="situacao_brecho" />
            <Select v-model="situacao" inputId="filtro-situacao" :options="SITUACOES" optionLabel="label" optionValue="value" fluid />
          </IconField>
          <label for="filtro-situacao">Retirada no brechó</label>
        </FloatLabel>
      </template>
      <template #actions>
        <Button label="Cadastrar Pessoa" icon="pi pi-plus" severity="success" @click="abrirNovaPessoa" />
      </template>
    </ListToolbar>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="pessoas.length === 0" icon="pi pi-user" message="Nenhuma pessoa encontrada" />

    <DataTable
      v-else
      :value="pessoas"
      dataKey="id"
      class="pessoas-table"
      :paginator="pessoas.length > 20"
      :rows="20"
      @row-click="selecionarPessoa"
    >
      <Column header="Nome">
        <template #body="{ data }">
          {{ data.nome }}
          <SituacaoBrechoMessage
            v-if="pessoaSelecionadaId === data.id && situacoesBrecho[data.id]"
            :situacao="situacoesBrecho[data.id]"
            class="situacao-brecho"
          />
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
      <Column header="Brechó este mês">
        <template #body="{ data }">
          <Tag
            :value="data.retirou_no_mes ? 'Já retirou' : 'Pode retirar'"
            :severity="data.retirou_no_mes ? 'danger' : 'success'"
            :icon="data.retirou_no_mes ? 'pi pi-times' : 'pi pi-check'"
          />
        </template>
      </Column>
      <Column header="Ações">
        <template #body="{ data }">
          <div class="pessoa-acoes" @click.stop>
            <IconButton tipo="consulta" icon="pi pi-eye" aria-label="Visualizar" @click="abrirDetalhe(data)" />
            <IconButton tipo="grava" icon="pi pi-pencil" aria-label="Editar" @click="abrirEditarPessoa(data)" />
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

.filtro-situacao {
  width: 260px;
}

@media (max-width: 640px) {
  .filtro-situacao {
    width: 100%;
  }
}
</style>
