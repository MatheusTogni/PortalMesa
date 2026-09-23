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
  { label: 'Total Entradas', value: formatCurrency(totais.value.entradas), icon: 'pi pi-arrow-up', color: '#4CAF7D', bg: 'rgba(76,175,125,0.12)' },
  { label: 'Total Saídas', value: formatCurrency(totais.value.saidas), icon: 'pi pi-arrow-down', color: '#F44336', bg: 'rgba(244,67,54,0.12)' },
  { label: 'Saldo', value: formatCurrency(totais.value.saldo), icon: 'pi pi-wallet', color: totais.value.saldo >= 0 ? '#4CAF7D' : '#F44336', bg: totais.value.saldo >= 0 ? 'rgba(76,175,125,0.12)' : 'rgba(244,67,54,0.12)' },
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
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-gray-light' },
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
      <div>
        <h1 class="topbar-title">Consultar Lançamentos</h1>
        <p class="topbar-sub">Acompanhe as entradas e saídas registradas</p>
      </div>
      <div class="topbar-actions">
        <Button label="Novo Lançamento" icon="pi pi-plus" @click="router.push('/financeiro/lancar')" />
        <Button :label="filtroAtualLabel" icon="pi pi-filter" @click="abrirFiltros" />
      </div>
    </div>

    <div class="stats-row">
      <div v-for="card in statCards" :key="card.label" class="stat-card">
        <div class="stat-card-icon" :style="{ background: card.bg }">
          <i :class="card.icon" :style="{ color: card.color }" />
        </div>
        <div class="stat-card-body">
          <span class="stat-value">{{ loading ? '–' : card.value }}</span>
          <span class="stat-label">{{ card.label }}</span>
        </div>
      </div>
    </div>

    <div class="section-header">
      <h2 class="section-title">Lançamentos</h2>
      <span class="section-count">{{ filteredLancamentos.length }} registro{{ filteredLancamentos.length !== 1 ? 's' : '' }}</span>
    </div>

    <div v-if="loading" class="state-center">
      <i class="pi pi-spin pi-spinner" style="font-size: 2.5rem" />
    </div>

    <div v-else-if="filteredLancamentos.length === 0" class="state-center state-empty">
      <i class="pi pi-inbox" style="font-size: 3rem; opacity: 0.3" />
      <p>Nenhum lançamento no período</p>
      <Button label="Novo lançamento" @click="router.push('/financeiro/lancar')" />
    </div>

    <div v-else class="lancamentos-grid">
      <div v-for="l in filteredLancamentos" :key="l.id" class="lanc-card">
        <div class="lanc-card-header">
          <span class="lanc-tipo-tag" :class="l.tipo">{{ l.tipo === 'entrada' ? 'Entrada' : 'Saída' }}</span>
          <span class="lanc-descricao">{{ l.descricao }}</span>
          <IconButton icon="pi pi-trash" size="small" aria-label="Apagar" @click="confirmDelete(l)" />
        </div>
        <div class="lanc-card-footer">
          <span class="item-pill categoria-pill"><i class="pi pi-tag" /> {{ l.categoria_nome }}</span>
          <span class="item-pill data-pill"><i class="pi pi-calendar" /> {{ formatDate(l.data) }}</span>
          <span class="lanc-valor" :class="l.tipo">{{ formatCurrency(l.valor) }}</span>
        </div>
      </div>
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
          <Button label="Fechar" severity="danger" class="flex-1" @click="filtrosOpen = false" />
          <Button label="Buscar" class="flex-1 btn-confirm-dialog" :disabled="!customDateStart || !customDateEnd" @click="applyCustomFilter" />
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
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
}

.topbar-title {
  font-size: 26px;
  font-weight: 800;
}

.topbar-sub {
  font-size: 16px;
  color: var(--p-text-muted-color);
  margin-top: 4px;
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
  background: color-mix(in srgb, #2E7D5B 15%, transparent);
  border-color: #2E7D5B;
  color: #2E7D5B;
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
  gap: 14px;
  margin-bottom: 32px;
}

.stat-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-card-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 1.5rem;
}

.stat-card-body {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 22px;
  font-weight: 800;
}

.stat-label {
  font-size: 16px;
  color: var(--p-text-muted-color);
  margin-top: 2px;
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

.state-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px 0;
}

.state-empty p {
  font-size: 16px;
  color: var(--p-text-muted-color);
}

.lancamentos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 12px;
}

.lanc-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 14px;
  overflow: hidden;
}

.lanc-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 14px 12px 18px;
  flex-wrap: wrap;
}

.lanc-tipo-tag {
  font-size: 16px;
  font-weight: 700;
  border-radius: 6px;
  padding: 3px 10px;
  flex-shrink: 0;
}

.lanc-tipo-tag.entrada {
  color: #4CAF7D;
  background: rgba(76, 175, 125, 0.12);
}

.lanc-tipo-tag.saida {
  color: #F44336;
  background: rgba(244, 67, 54, 0.12);
}

.lanc-descricao {
  font-size: 16px;
  font-weight: 600;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lanc-card-footer {
  padding: 12px 18px 16px;
  border-top: 1px solid var(--p-content-border-color);
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.item-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 6px;
  padding: 4px 10px;
}

.categoria-pill {
  color: #7EB8FF;
  background: rgba(126, 184, 255, 0.12);
}

.data-pill {
  color: var(--p-text-muted-color);
  background: var(--p-content-hover-background);
}

.lanc-valor {
  font-size: 17px;
  font-weight: 800;
  margin-left: auto;
}

.lanc-valor.entrada {
  color: #4CAF7D;
}

.lanc-valor.saida {
  color: #F44336;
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
