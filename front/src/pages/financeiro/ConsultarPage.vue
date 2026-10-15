<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import { financeiroApi } from '@/api/financeiro.api'
import { parseLocalDate, formatDate } from '@/utils/date'
import { formatCurrency } from '@/utils/currency'
import { getTipoTagProps } from '@/utils/tipoMovimento'
import { useNotify } from '@/composables/useNotify'
import IconButton from '@/components/IconButton.vue'
import ListToolbar from '@/components/ListToolbar.vue'
import FiltroDataDialog from '@/components/FiltroDataDialog.vue'
import EmptyState from '@/components/EmptyState.vue'

const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
const lancamentos = ref([])
const dateFilter = ref('all')
const search = ref('')

const filtrosOpen = ref(false)
const customDateStart = ref(null)
const customDateEnd = ref(null)

const filters = [
  { label: 'Tudo', value: 'all' },
  { label: 'Este mês', value: 'month' },
  { label: 'Esta semana', value: 'week' },
  { label: 'Hoje', value: 'today' },
  { label: 'Personalizado', value: 'custom' },
]

const filtroAtualLabel = computed(() => filters.find((f) => f.value === dateFilter.value)?.label ?? 'Filtros')

function aplicarFiltro({ filtro, customStart, customEnd }) {
  dateFilter.value = filtro
  if (filtro === 'custom') {
    customDateStart.value = customStart
    customDateEnd.value = customEnd
  }
}

function startOf(unit) {
  const d = new Date()
  if (unit === 'today') return new Date(d.getFullYear(), d.getMonth(), d.getDate())
  if (unit === 'month') return new Date(d.getFullYear(), d.getMonth(), 1)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  return new Date(d.getFullYear(), d.getMonth(), diff)
}

function filterUnit() {
  if (dateFilter.value === 'month') return 'month'
  if (dateFilter.value === 'week') return 'week'
  return 'today'
}

const filteredLancamentos = computed(() => {
  let list
  if (dateFilter.value === 'all') {
    list = lancamentos.value
  } else if (dateFilter.value === 'custom') {
    const start = customDateStart.value
    const end = customDateEnd.value
    list = lancamentos.value.filter((l) => {
      const d = parseLocalDate(l.data)
      return start && end && d >= start && d <= end
    })
  } else {
    list = lancamentos.value.filter((l) => parseLocalDate(l.data) >= startOf(filterUnit()))
  }
  const termo = search.value.trim().toLowerCase()
  if (termo) {
    list = list.filter((l) => l.descricao?.toLowerCase().includes(termo) || l.categoria_nome?.toLowerCase().includes(termo))
  }
  return [...list].sort((a, b) => {
    const diff = parseLocalDate(b.data).getTime() - parseLocalDate(a.data).getTime()
    return diff !== 0 ? diff : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })
})

const confirm = useConfirm()

async function loadData() {
  loading.value = true
  try {
    const { data } = await financeiroApi.listLancamentos()
    lancamentos.value = data
  } catch {
    notify('Erro ao carregar lançamentos', 'error')
  } finally {
    loading.value = false
  }
}

function confirmDelete(lancamento) {
  confirm.require({
    message: 'Esta ação não pode ser desfeita.',
    header: 'Apagar lançamento?',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Apagar', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: () => deletar(lancamento),
  })
}

async function deletar(lancamento) {
  try {
    await financeiroApi.removeLancamento(lancamento.id)
    lancamentos.value = lancamentos.value.filter((l) => l.id !== lancamento.id)
    notify('Lançamento apagado')
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao apagar lançamento', 'error')
  }
}

onMounted(loadData)
</script>

<template>
  <div class="financeiro-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar por descrição ou categoria...">
      <template #filters>
        <Button :label="filtroAtualLabel" icon="pi pi-filter" class="btn-soft" :aria-label="`Filtrar: ${filtroAtualLabel}`" @click="filtrosOpen = true" />
      </template>
      <template #actions>
        <Button label="Novo Lançamento" severity="success" icon="pi pi-plus" @click="router.push('/financeiro/lancar')" />
      </template>
    </ListToolbar>

    <div class="section-header">
      <h2 class="section-title">Lançamentos</h2>
      <span class="section-count">{{ filteredLancamentos.length }} registro{{ filteredLancamentos.length !== 1 ? 's' : '' }}</span>
    </div>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="filteredLancamentos.length === 0" message="Nenhum lançamento no período">
      <template #action>
        <Button label="Novo lançamento" severity="success" @click="router.push('/financeiro/lancar')" />
      </template>
    </EmptyState>

    <DataTable v-else :value="filteredLancamentos" dataKey="id">
      <Column header="Tipo">
        <template #body="{ data }">
          <Tag v-bind="getTipoTagProps(data.tipo)" />
        </template>
      </Column>
      <Column field="descricao" header="Descrição" />
      <Column field="categoria_nome" header="Categoria" />
      <Column header="Data">
        <template #body="{ data }">{{ formatDate(data.data) }}</template>
      </Column>
      <Column header="Valor">
        <template #body="{ data }">
          <span class="lanc-valor" :class="data.tipo">{{ formatCurrency(data.valor) }}</span>
        </template>
      </Column>
      <Column header="Ações">
        <template #body="{ data }">
          <i
            v-if="data.gerado_por_venda"
            v-tooltip.top="'Gerado por venda de roupas — altere pela movimentação'"
            class="pi pi-lock lanc-bloqueado"
          />
          <IconButton v-else icon="pi pi-trash" size="small" aria-label="Apagar" @click="confirmDelete(data)" />
        </template>
      </Column>
    </DataTable>

    <FiltroDataDialog
      v-model="filtrosOpen"
      :filtro="dateFilter"
      :custom-start="customDateStart"
      :custom-end="customDateEnd"
      @apply="aplicarFiltro"
    />
  </div>
</template>

<style scoped>
.financeiro-page {
  display: flex;
  flex-direction: column;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.section-title {
  font-size: 19px;
  font-weight: 700;
}

.section-count {
  font-size: 16px;
  color: var(--p-text-muted-color);
  background: var(--p-content-hover-background);
  border-radius: 20px;
  padding: 4px 12px;
}

.lanc-valor {
  font-size: 15px;
  font-weight: 800;
}

.lanc-valor.entrada {
  color: #15803D;
}

.lanc-valor.saida {
  color: #B91C1C;
}

.lanc-bloqueado {
  color: var(--p-text-muted-color);
  padding: 0 8px;
}
</style>
