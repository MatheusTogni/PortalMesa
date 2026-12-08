<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import { pessoasApi } from '@/api/pessoas.api'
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

// Sem busca, mostra só os 10 cadastros mais recentes.
async function loadPessoas() {
  const termo = search.value.trim()
  loading.value = true
  try {
    const { data } = await pessoasApi.list(termo || undefined, termo ? undefined : 10)
    pessoas.value = data
  } catch {
    notify('Erro ao carregar pessoas', 'error')
  } finally {
    loading.value = false
  }
}

function atualizarUrl() {
  const termo = search.value.trim()
  router.replace({ query: termo ? { q: termo } : {} })
}

let buscaTimer = null
watch(search, () => {
  atualizarUrl()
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

function onPessoaSalva(_, editado) {
  notify(editado ? 'Pessoa atualizada com sucesso!' : 'Pessoa cadastrada com sucesso!')
  loadPessoas()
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

    <DataTable
      v-else
      :value="pessoas"
      dataKey="id"
      :paginator="pessoas.length > 20"
      :rows="20"
    >
      <Column field="nome" header="Nome" />
      <Column field="telefone" header="Telefone" />
      <Column field="bairro" header="Bairro" />
      <Column header="Cadastrado em">
        <template #body="{ data }">{{ formatDateTime(data.created_at) }}</template>
      </Column>
      <Column header="Brechó este mês">
        <template #body="{ data }">
          <div class="brecho-mes">
            <Tag
              :value="data.retirou_no_mes ? 'Já retirou' : 'Pode retirar'"
              :severity="data.retirou_no_mes ? 'danger' : 'success'"
              :icon="data.retirou_no_mes ? 'pi pi-times' : 'pi pi-check'"
            />
            <span class="ultima-retirada">
              {{ data.ultima_movimentacao ? `Última: ${formatDate(data.ultima_movimentacao)}` : 'Nunca retirou' }}
            </span>
          </div>
        </template>
      </Column>
      <Column header="Ações">
        <template #body="{ data }">
          <div class="pessoa-acoes">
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

.brecho-mes {
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.ultima-retirada {
  font-size: 0.8rem;
  color: var(--p-text-muted-color);
}
</style>
