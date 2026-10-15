<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import { roupasApi } from '@/api/roupas.api'
import { parseLocalDate, formatDate } from '@/utils/date'
import { getTipoTagProps } from '@/utils/tipoMovimento'
import { useNotify } from '@/composables/useNotify'
import RelatoriosDialog from '@/components/RelatoriosDialog.vue'
import FiltroDataDialog from '@/components/FiltroDataDialog.vue'
import NovaDoacaoDialog from '@/components/NovaDoacaoDialog.vue'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'

const { notify } = useNotify()
const router = useRouter()

const loading = ref(false)
const movements = ref([])
const dateFilter = ref('month')
const search = ref('')

const relatorioOpen = ref(false)
const novaDoacaoOpen = ref(false)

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

const filteredMovements = computed(() => {
  let list
  if (dateFilter.value === 'all') {
    list = movements.value
  } else if (dateFilter.value === 'custom') {
    const start = customDateStart.value
    const end = customDateEnd.value
    list = movements.value.filter((m) => {
      const d = parseLocalDate(m.data_movimentacao)
      return start && end && d >= start && d <= end
    })
  } else {
    list = movements.value.filter((m) => parseLocalDate(m.data_movimentacao) >= startOf(filterUnit()))
  }
  const termo = search.value.trim().toLowerCase()
  if (termo) {
    list = list.filter((m) => m.pessoa_nome?.toLowerCase().includes(termo))
  }
  return [...list].sort((a, b) => {
    const diff = parseLocalDate(b.data_movimentacao).getTime() - parseLocalDate(a.data_movimentacao).getTime()
    return diff !== 0 ? diff : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })
})

async function loadData() {
  loading.value = true
  try {
    const { data } = await roupasApi.list()
    movements.value = data
  } catch {
    notify('Erro ao carregar dados', 'error')
  } finally {
    loading.value = false
  }
}

function openPessoaDetalhe(event) {
  router.push(`/roupas/pessoas/${event.data.pessoa_id}`)
}

onMounted(loadData)
</script>

<template>
  <div class="roupas-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar por pessoa...">
      <template #actions>
        <Button label="Nova Doação" icon="pi pi-plus" severity="success" @click="novaDoacaoOpen = true" />
        <Button label="Ver Relatórios" icon="pi pi-chart-bar" class="btn-soft" @click="relatorioOpen = true" />
        <Button :label="filtroAtualLabel" icon="pi pi-filter" class="btn-soft" :severity="dateFilter === 'month' ? 'secondary' : undefined" @click="filtrosOpen = true" />
      </template>
    </ListToolbar>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="filteredMovements.length === 0" message="Nenhuma movimentação no período">
      <template #action>
        <Button label="Registrar doação" severity="success" @click="novaDoacaoOpen = true" />
      </template>
    </EmptyState>

    <DataTable v-else :value="filteredMovements" dataKey="id" class="movs-table" @row-click="openPessoaDetalhe">
      <Column field="pessoa_nome" header="Pessoa" />
      <Column header="Tipo">
        <template #body="{ data }">
          <Tag v-bind="getTipoTagProps(data.tipo)" />
        </template>
      </Column>
      <Column header="Data">
        <template #body="{ data }">{{ formatDate(data.data_movimentacao) }}</template>
      </Column>
      <Column field="qtd_roupas" header="Roupas" />
      <Column field="qtd_calcados" header="Calçados" />
      <Column field="qtd_acessorios" header="Acessórios" />
    </DataTable>

    <RelatoriosDialog v-model="relatorioOpen" />

    <FiltroDataDialog
      v-model="filtrosOpen"
      :filtro="dateFilter"
      :custom-start="customDateStart"
      :custom-end="customDateEnd"
      @apply="aplicarFiltro"
    />

    <NovaDoacaoDialog v-model="novaDoacaoOpen" @saved="loadData" />
  </div>
</template>

<style scoped>
.roupas-page {
  display: flex;
  flex-direction: column;
}

.movs-table :deep(.p-datatable-tbody > tr) {
  cursor: pointer;
}
</style>
