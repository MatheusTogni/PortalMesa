<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import DatePicker from 'primevue/datepicker'
import FloatLabel from 'primevue/floatlabel'
import { roupasApi } from '@/api/roupas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { parseLocalDate, formatDate } from '@/utils/date'
import { useNotify } from '@/composables/useNotify'
import MovimentacaoFormDialog from '@/components/MovimentacaoFormDialog.vue'
import RelatoriosDialog from '@/components/RelatoriosDialog.vue'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import IconButton from '@/components/IconButton.vue'

const { notify } = useNotify()
const router = useRouter()

const loading = ref(false)
const movements = ref([])
const allPessoas = ref([])
const dateFilter = ref('all')

const movFormOpen = ref(false)
const relatorioOpen = ref(false)
const pessoaFormOpen = ref(false)

const customDateOpen = ref(false)
const customDateStart = ref(null)
const customDateEnd = ref(null)

const filters = [
  { label: 'Tudo', value: 'all', icon: 'pi pi-calendar' },
  { label: 'Este mês', value: 'month', icon: 'pi pi-calendar' },
  { label: 'Esta semana', value: 'week', icon: 'pi pi-calendar' },
  { label: 'Hoje', value: 'today', icon: 'pi pi-calendar' },
  { label: 'Personalizado', value: 'custom', icon: 'pi pi-sliders-h' },
]

function selectFilter(value) {
  if (value === 'custom') {
    customDateOpen.value = true
  } else {
    dateFilter.value = value
  }
}

function applyCustomFilter() {
  if (!customDateStart.value || !customDateEnd.value) return
  dateFilter.value = 'custom'
  customDateOpen.value = false
}

function cancelCustomFilter() {
  customDateOpen.value = false
  if (dateFilter.value === 'custom' && (!customDateStart.value || !customDateEnd.value)) {
    dateFilter.value = 'all'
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
  return [...list].sort((a, b) => {
    const diff = parseLocalDate(b.data_movimentacao).getTime() - parseLocalDate(a.data_movimentacao).getTime()
    return diff !== 0 ? diff : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })
})

const filteredPessoas = computed(() => {
  if (dateFilter.value === 'all') return allPessoas.value
  if (dateFilter.value === 'custom') {
    if (!customDateStart.value || !customDateEnd.value) return allPessoas.value
    const start = customDateStart.value
    const end = new Date(customDateEnd.value)
    end.setHours(23, 59, 59, 999)
    return allPessoas.value.filter((p) => {
      const d = new Date(p.created_at)
      return d >= start && d <= end
    })
  }
  const cutoff = startOf(filterUnit())
  return allPessoas.value.filter((p) => new Date(p.created_at) >= cutoff)
})

const statCards = computed(() => [
  { label: 'Pessoas cadastradas', value: filteredPessoas.value.length, icon: 'pi pi-users', color: '#7EB8FF', bg: 'rgba(126,184,255,0.12)' },
  { label: 'Peças doadas', value: filteredMovements.value.reduce((s, m) => s + m.qtd_roupas + m.qtd_calcados + m.qtd_acessorios, 0), icon: 'pi pi-shopping-bag', color: '#FF9800', bg: 'rgba(255,152,0,0.12)' },
  { label: 'Movimentações', value: filteredMovements.value.length, icon: 'pi pi-sync', color: '#4CAF7D', bg: 'rgba(76,175,125,0.12)' },
])

async function loadData() {
  loading.value = true
  try {
    const [movsRes, pessoasRes] = await Promise.all([roupasApi.list(), pessoasApi.list()])
    movements.value = movsRes.data
    allPessoas.value = pessoasRes.data
  } catch {
    notify('Erro ao carregar dados', 'error')
  } finally {
    loading.value = false
  }
}

function onMovSalva() {
  notify('Movimentação registrada!')
  loadData()
}

function onPessoaSalva() {
  notify('Pessoa cadastrada com sucesso!')
  loadData()
}

function openPessoaDetalhe(id) {
  router.push(`/roupas/pessoas/${id}`)
}

onMounted(loadData)
</script>

<template>
  <div class="roupas-page">
    <div class="topbar">
      <div>
        <h1 class="topbar-title">Doação de Roupas</h1>
        <p class="topbar-sub">Registre doações e gerencie beneficiários</p>
      </div>
      <div class="topbar-actions">
        <Button label="Nova Doação" icon="pi pi-plus" severity="warn" @click="movFormOpen = true" />
        <Button label="Relatórios" icon="pi pi-chart-bar" outlined @click="relatorioOpen = true" />
        <Button label="Cadastrar Pessoa" icon="pi pi-user-plus" outlined @click="pessoaFormOpen = true" />
        <Button label="Ver Pessoas" icon="pi pi-users" outlined @click="router.push('/roupas/pessoas')" />
      </div>
    </div>

    <div class="filter-row">
      <button
        v-for="f in filters"
        :key="f.value"
        class="filter-chip"
        :class="{ active: dateFilter === f.value }"
        @click="selectFilter(f.value)"
      >
        <i :class="f.icon" />
        {{ f.label }}
      </button>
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
      <h2 class="section-title">Movimentações Recentes</h2>
      <span class="section-count">{{ filteredMovements.length }} registro{{ filteredMovements.length !== 1 ? 's' : '' }}</span>
    </div>

    <div v-if="loading" class="state-center">
      <i class="pi pi-spin pi-spinner" style="font-size: 2.5rem" />
    </div>

    <div v-else-if="filteredMovements.length === 0" class="state-center state-empty">
      <i class="pi pi-inbox" style="font-size: 3rem; opacity: 0.3" />
      <p>Nenhuma movimentação no período</p>
      <Button label="Registrar doação" outlined @click="movFormOpen = true" />
    </div>

    <div v-else class="movs-grid">
      <div
        v-for="mov in filteredMovements"
        :key="mov.id"
        class="mov-card"
        @click="openPessoaDetalhe(mov.pessoa_id)"
      >
        <div class="mov-card-header">
          <span class="mov-tipo-tag">{{ mov.tipo === 'entrada' ? 'Entrada' : 'Doação' }}</span>
          <span class="mov-nome">{{ mov.pessoa_nome }}</span>
          <span class="mov-date">{{ formatDate(mov.data_movimentacao) }}</span>
        </div>
        <div class="mov-card-footer">
          <span v-if="mov.qtd_roupas > 0" class="item-pill"><i class="pi pi-shopping-bag" /> {{ mov.qtd_roupas }} Roupas</span>
          <span v-if="mov.qtd_calcados > 0" class="item-pill"><i class="pi pi-box" /> {{ mov.qtd_calcados }} Calçados</span>
          <span v-if="mov.qtd_acessorios > 0" class="item-pill"><i class="pi pi-star" /> {{ mov.qtd_acessorios }} Acessórios</span>
        </div>
      </div>
    </div>

    <MovimentacaoFormDialog v-model="movFormOpen" @saved="onMovSalva" />
    <RelatoriosDialog v-model="relatorioOpen" />
    <PessoaFormDialog v-model="pessoaFormOpen" :pessoa="null" @saved="onPessoaSalva" />

    <Dialog v-model:visible="customDateOpen" modal :draggable="false" :style="{ width: '340px' }">
      <template #header><span class="font-bold">Período personalizado</span></template>
      <template #closebutton>
        <IconButton icon="pi pi-times" size="small" @click="cancelCustomFilter" />
      </template>
      <FloatLabel variant="on" class="mb-4">
        <DatePicker id="dataInicial" v-model="customDateStart" fluid dateFormat="dd/mm/yy" />
        <label for="dataInicial">Data inicial</label>
      </FloatLabel>
      <FloatLabel variant="on" class="mb-1">
        <DatePicker id="dataFinal" v-model="customDateEnd" fluid dateFormat="dd/mm/yy" />
        <label for="dataFinal">Data final</label>
      </FloatLabel>
      <div class="actions-row">
        <Button label="Fechar" severity="secondary" outlined class="flex-1" @click="cancelCustomFilter" />
        <Button label="Buscar" severity="success" class="flex-1" :disabled="!customDateStart || !customDateEnd" @click="applyCustomFilter" />
      </div>
    </Dialog>
  </div>
</template>

<style scoped>
.roupas-page {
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
  font-size: 22px;
  font-weight: 800;
}

.topbar-sub {
  font-size: 13px;
  color: var(--p-text-muted-color);
  margin-top: 4px;
}

.topbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.filter-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 20px;
  border: 1px solid var(--p-content-border-color);
  background: transparent;
  color: var(--p-text-muted-color);
  font-size: 12.5px;
  cursor: pointer;
}

.filter-chip.active {
  background: color-mix(in srgb, #7EB8FF 15%, transparent);
  border-color: #7EB8FF;
  color: #7EB8FF;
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
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-card-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 1.3rem;
}

.stat-card-body {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 24px;
  font-weight: 800;
}

.stat-label {
  font-size: 12px;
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
  font-size: 15px;
  font-weight: 700;
}

.section-count {
  font-size: 12px;
  color: var(--p-text-muted-color);
  background: var(--p-content-hover-background);
  border-radius: 20px;
  padding: 2px 10px;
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
  font-size: 14px;
  color: var(--p-text-muted-color);
}

.movs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

.mov-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.mov-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
}

.mov-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px 10px;
}

.mov-tipo-tag {
  font-size: 11px;
  font-weight: 700;
  border-radius: 6px;
  padding: 3px 8px;
  flex-shrink: 0;
  color: #7EB8FF;
  background: rgba(126, 184, 255, 0.12);
}

.mov-nome {
  font-size: 13px;
  font-weight: 600;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mov-date {
  font-size: 11px;
  color: var(--p-text-muted-color);
  flex-shrink: 0;
}

.mov-card-footer {
  padding: 10px 16px 14px;
  border-top: 1px solid var(--p-content-border-color);
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.item-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: #4CAF7D;
  background: rgba(76, 175, 125, 0.12);
  border-radius: 6px;
  padding: 3px 9px;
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
