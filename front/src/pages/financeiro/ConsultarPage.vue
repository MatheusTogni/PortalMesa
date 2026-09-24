<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import DatePicker from 'primevue/datepicker'
import FloatLabel from 'primevue/floatlabel'
import { financeiroApi } from '@/api/financeiro.api'
import { parseLocalDate, formatDate } from '@/utils/date'
import { useNotify } from '@/composables/useNotify'
import IconButton from '@/components/IconButton.vue'
import StatDisplay from '@/components/StatDisplay.vue'
import ListItemCard from '@/components/ListItemCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import { modulosConfig } from '@/config/modulos.js'

const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
const lancamentos = ref([])
const dateFilter = ref('all')

const filtrosOpen = ref(false)
const customDateStart = ref(null)
const customDateEnd = ref(null)

const filters = [
  { label: 'Tudo', value: 'all', icon: 'pi pi-calendar' },
  { label: 'Este mês', value: 'month', icon: 'pi pi-calendar' },
  { label: 'Esta semana', value: 'week', icon: 'pi pi-calendar' },
  { label: 'Hoje', value: 'today', icon: 'pi pi-calendar' },
  { label: 'Personalizado', value: 'custom', icon: 'pi pi-sliders-h' },
]

const filtroAtualLabel = computed(() => filters.find((f) => f.value === dateFilter.value)?.label ?? 'Filtros')
const filtroSelecionado = ref('all')

function selectFilter(value) {
  filtroSelecionado.value = value
  if (value !== 'custom') {
    dateFilter.value = value
    filtrosOpen.value = false
  }
}

function applyCustomFilter() {
  if (!customDateStart.value || !customDateEnd.value) return
  dateFilter.value = 'custom'
  filtroSelecionado.value = 'custom'
  filtrosOpen.value = false
}

function abrirFiltros() {
  filtroSelecionado.value = dateFilter.value
  filtrosOpen.value = true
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
  return [...list].sort((a, b) => {
    const diff = parseLocalDate(b.data).getTime() - parseLocalDate(a.data).getTime()
    return diff !== 0 ? diff : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })
})

function formatCurrency(v) {
  return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const totais = computed(() => {
  const entradas = filteredLancamentos.value.filter((l) => l.tipo === 'entrada').reduce((s, l) => s + Number(l.valor), 0)
  const saidas = filteredLancamentos.value.filter((l) => l.tipo === 'saida').reduce((s, l) => s + Number(l.valor), 0)
  return { entradas, saidas, saldo: entradas - saidas }
})

const statCards = computed(() => [
  { label: 'Total Entradas', value: formatCurrency(totais.value.entradas), icon: 'pi pi-arrow-up' },
  { label: 'Total Saídas', value: formatCurrency(totais.value.saidas), icon: 'pi pi-arrow-down' },
  { label: 'Saldo', value: formatCurrency(totais.value.saldo), icon: 'pi pi-wallet' },
])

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
    rejectProps: { label: 'Cancelar', severity: 'secondary' },
    accept: () => deletar(lancamento),
  })
}

async function deletar(lancamento) {
  try {
    await financeiroApi.removeLancamento(lancamento.id)
    lancamentos.value = lancamentos.value.filter((l) => l.id !== lancamento.id)
    notify('Lançamento apagado')
  } catch {
    notify('Erro ao apagar lançamento', 'error')
  }
}

onMounted(loadData)
</script>

<template>
  <div class="financeiro-page">
    <div class="topbar">
      <h1 class="topbar-title">Consultar Lançamentos</h1>
      <div class="topbar-actions">
        <Button label="Novo Lançamento" icon="pi pi-plus" @click="router.push('/financeiro/lancar')" />
        <Button :label="filtroAtualLabel" icon="pi pi-filter" @click="abrirFiltros" />
      </div>
    </div>

    <div class="stats-row">
      <StatDisplay
        v-for="card in statCards"
        :key="card.label"
        :label="card.label"
        :value="loading ? '–' : card.value"
        :icon="card.icon"
        :color="modulosConfig.financeiro.cor"
      />
    </div>

    <div class="section-header">
      <h2 class="section-title">Lançamentos</h2>
      <span class="section-count">{{ filteredLancamentos.length }} registro{{ filteredLancamentos.length !== 1 ? 's' : '' }}</span>
    </div>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="filteredLancamentos.length === 0" message="Nenhum lançamento no período">
      <template #action>
        <Button label="Novo lançamento" @click="router.push('/financeiro/lancar')" />
      </template>
    </EmptyState>

    <div v-else class="lancamentos-grid">
      <ListItemCard
        v-for="l in filteredLancamentos"
        :key="l.id"
        :accent-color="modulosConfig.financeiro.cor"
      >
        <template #title>
          <span class="lanc-tipo-tag" :class="l.tipo">{{ l.tipo === 'entrada' ? 'Entrada' : 'Saída' }}</span>
          {{ l.descricao }}
        </template>
        <template #footer>
          <span class="item-pill categoria-pill"><i class="pi pi-tag" /> {{ l.categoria_nome }}</span>
          <span class="item-pill data-pill"><i class="pi pi-calendar" /> {{ formatDate(l.data) }}</span>
          <span class="lanc-valor" :class="l.tipo">{{ formatCurrency(l.valor) }}</span>
        </template>
        <template #actions>
          <IconButton icon="pi pi-trash" size="small" aria-label="Apagar" @click="confirmDelete(l)" />
        </template>
      </ListItemCard>
    </div>

    <Dialog v-model:visible="filtrosOpen" modal :draggable="false" :style="{ width: '340px' }">
      <template #header><span class="font-bold">Filtrar por período</span></template>
      <template #closebutton>
        <IconButton icon="pi pi-times" @click="filtrosOpen = false" />
      </template>

      <div class="filter-options">
        <button
          v-for="f in filters"
          :key="f.value"
          class="filter-option"
          :class="{ active: filtroSelecionado === f.value }"
          @click="selectFilter(f.value)"
        >
          <i :class="f.icon" />
          {{ f.label }}
        </button>
      </div>

      <template v-if="filtroSelecionado === 'custom'">
        <div class="section-divider" />
        <FloatLabel variant="on" class="mb-4">
          <DatePicker id="dataInicial" v-model="customDateStart" fluid dateFormat="dd/mm/yy" />
          <label for="dataInicial">Data inicial</label>
        </FloatLabel>
        <FloatLabel variant="on" class="mb-1">
          <DatePicker id="dataFinal" v-model="customDateEnd" fluid dateFormat="dd/mm/yy" />
          <label for="dataFinal">Data final</label>
        </FloatLabel>
        <div class="actions-row">
          <Button label="Fechar" severity="secondary" class="flex-1" @click="filtrosOpen = false" />
          <Button label="Buscar" class="flex-1" :disabled="!customDateStart || !customDateEnd" @click="applyCustomFilter" />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.financeiro-page {
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.topbar-title {
  font-family: var(--font-heading);
  font-size: 24px;
  font-weight: 800;
  color: var(--text-h);
  text-align: center;
}

.topbar-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-options {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--p-content-border-color);
  background: transparent;
  color: var(--p-text-color);
  font-size: 16px;
  cursor: pointer;
  text-align: left;
}

.filter-option.active {
  background: color-mix(in srgb, var(--brand) 10%, transparent);
  border-color: var(--brand);
  color: var(--brand-dark);
  font-weight: 600;
}

.section-divider {
  height: 1px;
  background: var(--p-content-border-color);
  margin: 16px 0;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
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

.lancamentos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 10px;
}

.lanc-tipo-tag {
  font-size: 12px;
  font-weight: 700;
  border-radius: 6px;
  padding: 2px 8px;
  margin-right: 6px;
}

.lanc-tipo-tag.entrada {
  color: #15803D;
  background: rgba(21, 128, 61, 0.12);
}

.lanc-tipo-tag.saida {
  color: #B91C1C;
  background: rgba(185, 28, 28, 0.12);
}

.item-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 3px 9px;
}

.lanc-valor {
  font-size: 15px;
  font-weight: 800;
  margin-left: auto;
}

.lanc-valor.entrada {
  color: #15803D;
}

.lanc-valor.saida {
  color: #B91C1C;
}

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.flex-1 {
  flex: 1;
}
</style>
