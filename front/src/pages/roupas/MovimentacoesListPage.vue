<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import SelectButton from 'primevue/selectbutton'
import { roupasApi } from '@/api/roupas.api'
import { parseLocalDate, formatDate } from '@/utils/date'
import { getTipoRoupaTagProps } from '@/utils/tipoMovimento'
import { formatCurrency } from '@/utils/currency'
import { useNotify } from '@/composables/useNotify'
import { useAuthStore } from '@/stores/auth.store'
import FiltroDataDialog from '@/components/FiltroDataDialog.vue'
import MovimentacaoFormDialog from '@/components/MovimentacaoFormDialog.vue'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'

const { notify } = useNotify()
const router = useRouter()
const auth = useAuthStore()

const loading = ref(false)
const movements = ref([])
const dateFilter = ref('month')
const search = ref('')
const tipoFilter = ref('all')

const tipoFilters = [
  { label: 'Todas', value: 'all' },
  { label: 'Doações', value: 'doacao' },
  { label: 'Vendas', value: 'venda' },
]

const movFormOpen = ref(false)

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
  if (tipoFilter.value !== 'all') {
    list = list.filter((m) => m.tipo === tipoFilter.value)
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

const veSocial = auth.hasModulo('social')

function openPessoaDetalhe(event) {
  if (veSocial) router.push(`/social/pessoas/${event.data.pessoa_id}`)
}

function aPagar(mov) {
  return Math.max(0, Number(mov.valor ?? 0) - Number(mov.credito_usado ?? 0))
}

function onMovSalva() {
  notify('Movimentação registrada!')
  loadData()
}

onMounted(loadData)
</script>

<template>
  <div class="movimentacoes-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar por pessoa...">
      <template #filters>
        <Button :label="filtroAtualLabel" icon="pi pi-filter" class="btn-soft" :aria-label="`Filtrar: ${filtroAtualLabel}`" @click="filtrosOpen = true" />
      </template>
      <template #actions>
        <Button label="Nova Movimentação" icon="pi pi-plus" severity="success" @click="movFormOpen = true" />
      </template>
    </ListToolbar>

    <SelectButton
      v-model="tipoFilter"
      :options="tipoFilters"
      optionLabel="label"
      optionValue="value"
      :allowEmpty="false"
      aria-label="Filtrar por tipo"
      class="tipo-filtro"
    />

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="filteredMovements.length === 0" message="Nenhuma movimentação no período">
      <template #action>
        <Button label="Registrar movimentação" severity="success" @click="movFormOpen = true" />
      </template>
    </EmptyState>

    <DataTable v-else :value="filteredMovements" :paginator="filteredMovements.length > 20" :rows="20" dataKey="id" class="movs-table" :class="{ clicavel: veSocial }" @row-click="openPessoaDetalhe">
      <Column field="pessoa_nome" header="Pessoa" />
      <Column header="Tipo">
        <template #body="{ data }">
          <Tag v-bind="getTipoRoupaTagProps(data.tipo)" />
        </template>
      </Column>
      <Column header="Data">
        <template #body="{ data }">{{ formatDate(data.data_movimentacao) }}</template>
      </Column>
      <Column field="qtd_roupas" header="Roupas" />
      <Column field="qtd_calcados" header="Calçados" />
      <Column field="qtd_acessorios" header="Acessórios" />
      <Column header="Valor">
        <template #body="{ data }">{{ data.valor != null ? formatCurrency(data.valor) : "—" }}</template>
      </Column>
      <Column header="Crédito usado">
        <template #body="{ data }">{{ data.credito_usado != null ? formatCurrency(data.credito_usado) : "—" }}</template>
      </Column>
      <Column header="Pago">
        <template #body="{ data }">
          <span v-if="data.tipo === 'venda'" :class="{ 'a-pagar': aPagar(data) > 0 }">{{ formatCurrency(aPagar(data)) }}</span>
          <template v-else>—</template>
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

    <MovimentacaoFormDialog v-model="movFormOpen" @saved="onMovSalva" />
  </div>
</template>

<style scoped>
.movimentacoes-page {
  display: flex;
  flex-direction: column;
}

.tipo-filtro {
  align-self: flex-start;
  margin-bottom: 16px;
}

.movs-table.clicavel :deep(.p-datatable-tbody > tr) {
  cursor: pointer;
}

.a-pagar {
  color: var(--p-red-600);
  font-weight: 700;
}
</style>
