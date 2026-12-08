<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import { criancasApi } from '@/api/criancas.api'
import { useNotify } from '@/composables/useNotify'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import IconButton from '@/components/IconButton.vue'
import CriancaFormDialog from '@/components/CriancaFormDialog.vue'
import { idade } from '@/utils/date'

const route = useRoute()
const router = useRouter()
const { notify } = useNotify()
const confirm = useConfirm()

const loading = ref(false)
const criancas = ref([])
const search = ref('')
const formOpen = ref(false)
const editando = ref(null)

const normalizar = (s) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

const filtradas = computed(() => {
  const termo = normalizar(search.value)
  if (!termo) return criancas.value
  return criancas.value.filter((c) =>
    normalizar(c.nome).includes(termo) || c.responsaveis.some((r) => normalizar(r.nome).includes(termo)),
  )
})

function responsavelDe(c) {
  if (c.responsaveis.length) return c.responsaveis.map((r) => r.nome).join(', ')
  return c.responsavel_nome ?? '—'
}

async function load() {
  loading.value = true
  try {
    const { data } = await criancasApi.list()
    criancas.value = data
  } catch {
    notify('Erro ao carregar crianças', 'error')
  } finally {
    loading.value = false
  }
}

function abrirNova() {
  editando.value = null
  formOpen.value = true
}

function abrirEditar(crianca) {
  editando.value = crianca
  formOpen.value = true
}

function onSalva(_, editado) {
  notify(editado ? 'Cadastro atualizado!' : 'Criança cadastrada!')
  load()
}

function confirmarExclusao(crianca) {
  confirm.require({
    message: `Excluir o cadastro de "${crianca.nome}"? O histórico de presença nas oficinas também será apagado.`,
    header: 'Excluir Criança',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await criancasApi.remove(crianca.id)
        notify('Cadastro excluído')
        load()
      } catch {
        notify('Erro ao excluir', 'error')
      }
    },
  })
}

// Vindo da ficha do responsável (?editar=<id>), abre direto o cadastro da criança.
async function abrirPorQuery() {
  const id = route.query.editar
  if (typeof id !== 'string') return
  router.replace({ query: {} })
  const crianca = criancas.value.find((c) => c.id === id)
  if (crianca) abrirEditar(crianca)
}

onMounted(async () => {
  await load()
  abrirPorQuery()
})
</script>

<template>
  <div class="criancas-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar por criança ou responsável...">
      <template #actions>
        <Button label="Nova Criança" icon="pi pi-plus" severity="success" @click="abrirNova" />
      </template>
    </ListToolbar>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="filtradas.length === 0" icon="pi pi-face-smile" message="Nenhuma criança encontrada" />

    <DataTable v-else :value="filtradas" :paginator="filtradas.length > 20" :rows="20" dataKey="id" class="criancas-table" @row-click="abrirEditar($event.data)">
      <Column field="nome" header="Nome" />
      <Column header="Idade">
        <template #body="{ data }">{{ data.data_nascimento ? `${idade(data.data_nascimento)} anos` : '—' }}</template>
      </Column>
      <Column header="Escola">
        <template #body="{ data }">{{ data.escola_nome || '—' }}</template>
      </Column>
      <Column header="Responsável">
        <template #body="{ data }">
          {{ responsavelDe(data) }}
          <Tag v-if="!data.responsaveis.length" value="sem ficha" severity="secondary" class="tag-sem-ficha" />
        </template>
      </Column>
      <Column header="Oficinas">
        <template #body="{ data }">{{ data.oficinas.map((o) => o.nome).join(', ') || '—' }}</template>
      </Column>
      <Column header="Ações">
        <template #body="{ data }">
          <div class="acoes" @click.stop>
            <IconButton tipo="grava" icon="pi pi-pencil" aria-label="Editar" @click="abrirEditar(data)" />
            <IconButton tipo="exclui" icon="pi pi-trash" aria-label="Excluir" @click="confirmarExclusao(data)" />
          </div>
        </template>
      </Column>
    </DataTable>

    <CriancaFormDialog v-model="formOpen" :crianca="editando" @saved="onSalva" />
  </div>
</template>

<style scoped>
.criancas-page {
  display: flex;
  flex-direction: column;
}

.criancas-table :deep(tbody tr) {
  cursor: pointer;
}

.tag-sem-ficha {
  margin-left: 6px;
}

.acoes {
  display: flex;
}
</style>
