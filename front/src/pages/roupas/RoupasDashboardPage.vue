<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import SelectButton from 'primevue/selectbutton'
import Chart from 'primevue/chart'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { roupasApi } from '@/api/roupas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { useAuthStore } from '@/stores/auth.store'
import { parseLocalDate, formatDate } from '@/utils/date'
import { formatCurrency } from '@/utils/currency'
import { useNotify } from '@/composables/useNotify'
import EmptyState from '@/components/EmptyState.vue'

const { notify } = useNotify()
const router = useRouter()
const auth = useAuthStore()

const loading = ref(false)
const movements = ref([])
const pessoas = ref([])
const periodo = ref('12m')

const periodos = [
  { label: 'Este mês', value: 'month' },
  { label: '3 meses', value: '3m' },
  { label: '12 meses', value: '12m' },
  { label: 'Tudo', value: 'all' },
]

const CATEGORIAS = [
  { key: 'qtd_roupas', label: 'Roupas', cor: '#2a78d6' },
  { key: 'qtd_calcados', label: 'Calçados', cor: '#eb6834' },
  { key: 'qtd_acessorios', label: 'Acessórios', cor: '#1baf7a' },
]

const TEXT_MUTED = '#8492a6'
const GRID = 'rgba(148, 163, 184, 0.25)'

const numberFmt = new Intl.NumberFormat('pt-BR')
const fmt = (n) => numberFmt.format(n)

function hoje() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function inicioSemana(d) {
  const day = d.getDay()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (day === 0 ? 6 : day - 1))
}

const inicioPeriodo = computed(() => {
  const h = hoje()
  if (periodo.value === 'month') return new Date(h.getFullYear(), h.getMonth(), 1)
  if (periodo.value === '3m') return inicioSemana(new Date(h.getFullYear(), h.getMonth() - 3, h.getDate()))
  if (periodo.value === '12m') return new Date(h.getFullYear(), h.getMonth() - 11, 1)
  if (!movements.value.length) return new Date(h.getFullYear(), h.getMonth(), 1)
  const primeira = movements.value.reduce((min, m) => {
    const d = parseLocalDate(m.data_movimentacao)
    return d < min ? d : min
  }, h)
  return new Date(primeira.getFullYear(), primeira.getMonth(), 1)
})

const noPeriodo = computed(() =>
  movements.value.filter((m) => parseLocalDate(m.data_movimentacao) >= inicioPeriodo.value),
)
const movsPeriodo = computed(() => noPeriodo.value.filter((m) => m.tipo === 'doacao'))
const vendasPeriodo = computed(() => noPeriodo.value.filter((m) => m.tipo === 'venda'))

const totalItens = (m) => m.qtd_roupas + m.qtd_calcados + m.qtd_acessorios

const kpis = computed(() => {
  const list = movsPeriodo.value
  const itens = list.reduce((acc, m) => acc + totalItens(m), 0)
  const atendidas = new Set(list.map((m) => m.pessoa_id)).size
  const novas = pessoas.value.filter((p) => new Date(p.created_at) >= inicioPeriodo.value).length
  const vendas = vendasPeriodo.value
  const itensVendidos = vendas.reduce((acc, m) => acc + totalItens(m), 0)
  const totalVendido = vendas.reduce((acc, m) => acc + Number(m.valor ?? 0), 0)
  const totalCredito = vendas.reduce((acc, m) => acc + Number(m.credito_usado ?? 0), 0)
  return [
    { label: 'Doações', valor: fmt(list.length), icon: 'pi pi-heart', sub: 'registradas no período' },
    {
      label: 'Itens doados',
      valor: fmt(itens),
      icon: 'pi pi-box',
      sub: list.length ? `${(itens / list.length).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} por doação` : 'nenhuma doação',
    },
    { label: 'Pessoas atendidas', valor: fmt(atendidas), icon: 'pi pi-user', sub: 'receberam ao menos uma doação' },
    { label: 'Vendas', valor: fmt(vendas.length), icon: 'pi pi-shopping-cart', sub: `${fmt(itensVendidos)} itens vendidos` },
    {
      label: 'Total vendido',
      valor: formatCurrency(totalVendido),
      icon: 'pi pi-wallet',
      sub: vendas.length
        ? `${formatCurrency(totalCredito)} em crédito · ${formatCurrency(totalVendido - totalCredito)} pago`
        : 'nenhuma venda',
    },
    { label: 'Pessoas cadastradas', valor: fmt(pessoas.value.length), icon: 'pi pi-users', sub: `${fmt(novas)} novas no período` },
  ]
})

const granularidade = computed(() => {
  if (periodo.value === 'month') return 'day'
  if (periodo.value === '3m') return 'week'
  return 'month'
})

function chaveBucket(d) {
  if (granularidade.value === 'day') return d.toDateString()
  if (granularidade.value === 'week') return inicioSemana(d).toDateString()
  return `${d.getFullYear()}-${d.getMonth()}`
}

function labelBucket(d) {
  if (granularidade.value === 'month') {
    const mes = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
    return `${mes}/${String(d.getFullYear()).slice(2)}`
  }
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

const buckets = computed(() => {
  const list = []
  const fim = hoje()
  let d = granularidade.value === 'week' ? inicioSemana(inicioPeriodo.value) : new Date(inicioPeriodo.value)
  while (d <= fim) {
    list.push({ chave: chaveBucket(d), label: labelBucket(d), totais: { qtd_roupas: 0, qtd_calcados: 0, qtd_acessorios: 0 }, vendido: 0 })
    if (granularidade.value === 'day') d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)
    else if (granularidade.value === 'week') d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)
    else d = new Date(d.getFullYear(), d.getMonth() + 1, 1)
  }
  const porChave = new Map(list.map((b) => [b.chave, b]))
  for (const m of movsPeriodo.value) {
    const b = porChave.get(chaveBucket(parseLocalDate(m.data_movimentacao)))
    if (!b) continue
    for (const c of CATEGORIAS) b.totais[c.key] += m[c.key]
  }
  for (const m of vendasPeriodo.value) {
    const b = porChave.get(chaveBucket(parseLocalDate(m.data_movimentacao)))
    if (b) b.vendido += Number(m.valor ?? 0)
  }
  return list
})

const sufixoGranularidade = computed(() => {
  if (granularidade.value === 'day') return 'por dia'
  if (granularidade.value === 'week') return 'por semana'
  return 'por mês'
})

const tituloEvolucao = computed(() => `Itens doados ${sufixoGranularidade.value}`)
const tituloVendas = computed(() => `Valor vendido ${sufixoGranularidade.value}`)

const tooltipBase = {
  backgroundColor: '#111827',
  padding: 10,
  cornerRadius: 8,
  boxPadding: 4,
  usePointStyle: true,
  callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${fmt(ctx.parsed[ctx.chart.options.indexAxis === 'y' ? 'x' : 'y'])}` },
}

const evolucaoData = computed(() => ({
  labels: buckets.value.map((b) => b.label),
  datasets: CATEGORIAS.map((c) => ({
    label: c.label,
    data: buckets.value.map((b) => b.totais[c.key]),
    backgroundColor: c.cor,
    borderColor: '#ffffff',
    borderWidth: { top: 2 },
    borderRadius: 4,
    borderSkipped: 'bottom',
    maxBarThickness: 32,
  })),
}))

const evolucaoOptions = {
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: {
      position: 'top',
      align: 'end',
      labels: { usePointStyle: true, pointStyle: 'rectRounded', boxWidth: 10, boxHeight: 10, color: TEXT_MUTED },
    },
    tooltip: {
      ...tooltipBase,
      callbacks: {
        ...tooltipBase.callbacks,
        footer: (items) => `Total: ${fmt(items.reduce((acc, i) => acc + i.parsed.y, 0))}`,
      },
    },
  },
  scales: {
    x: { stacked: true, grid: { display: false }, border: { color: GRID }, ticks: { color: TEXT_MUTED, autoSkipPadding: 12, maxRotation: 0 } },
    y: { stacked: true, beginAtZero: true, grid: { color: GRID }, border: { display: false }, ticks: { color: TEXT_MUTED, precision: 0 } },
  },
}

const vendasData = computed(() => ({
  labels: buckets.value.map((b) => b.label),
  datasets: [
    {
      label: 'Valor vendido',
      data: buckets.value.map((b) => b.vendido),
      backgroundColor: '#2a78d6',
      borderRadius: 4,
      borderSkipped: 'bottom',
      maxBarThickness: 32,
    },
  ],
}))

const vendasOptions = {
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { ...tooltipBase, callbacks: { label: (ctx) => ` ${formatCurrency(ctx.parsed.y)}` } },
  },
  scales: {
    x: { grid: { display: false }, border: { color: GRID }, ticks: { color: TEXT_MUTED, autoSkipPadding: 12, maxRotation: 0 } },
    y: {
      beginAtZero: true,
      grid: { color: GRID },
      border: { display: false },
      ticks: { color: TEXT_MUTED, callback: (v) => formatCurrency(v) },
    },
  },
}

function horizontalOptions(tooltip = tooltipBase) {
  return {
    indexAxis: 'y',
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip },
    scales: {
      x: { beginAtZero: true, grid: { color: GRID }, border: { display: false }, ticks: { color: TEXT_MUTED, precision: 0 } },
      y: { grid: { display: false }, border: { color: GRID }, ticks: { color: TEXT_MUTED } },
    },
  }
}

const categoriaData = computed(() => ({
  labels: CATEGORIAS.map((c) => c.label),
  datasets: [
    {
      label: 'Itens',
      data: CATEGORIAS.map((c) => movsPeriodo.value.reduce((acc, m) => acc + m[c.key], 0)),
      backgroundColor: CATEGORIAS.map((c) => c.cor),
      borderRadius: 4,
      borderSkipped: 'start',
      maxBarThickness: 36,
    },
  ],
}))

const categoriaOptions = horizontalOptions({
  ...tooltipBase,
  callbacks: {
    label: (ctx) => {
      const total = ctx.dataset.data.reduce((acc, v) => acc + v, 0)
      const pct = total ? Math.round((ctx.parsed.x / total) * 100) : 0
      return ` ${fmt(ctx.parsed.x)} itens (${pct}%)`
    },
  },
})

const bairrosTop = computed(() => {
  const bairroPorPessoa = new Map(pessoas.value.map((p) => [p.id, p.bairro?.trim() || 'Não informado']))
  const contagem = new Map()
  for (const m of movsPeriodo.value) {
    const bairro = bairroPorPessoa.get(m.pessoa_id) ?? 'Não informado'
    contagem.set(bairro, (contagem.get(bairro) ?? 0) + 1)
  }
  return [...contagem.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)
})

const bairrosData = computed(() => ({
  labels: bairrosTop.value.map(([b]) => b),
  datasets: [
    {
      label: 'Doações',
      data: bairrosTop.value.map(([, n]) => n),
      backgroundColor: '#2a78d6',
      borderRadius: 4,
      borderSkipped: 'start',
      maxBarThickness: 24,
    },
  ],
}))

const topPessoas = computed(() => {
  const porPessoa = new Map()
  for (const m of movsPeriodo.value) {
    const atual = porPessoa.get(m.pessoa_id) ?? { pessoa_id: m.pessoa_id, nome: m.pessoa_nome, doacoes: 0, itens: 0 }
    atual.doacoes += 1
    atual.itens += totalItens(m)
    porPessoa.set(m.pessoa_id, atual)
  }
  return [...porPessoa.values()].sort((a, b) => b.itens - a.itens).slice(0, 5)
})

const topVisitas = computed(() => {
  const porPessoa = new Map()
  for (const m of movsPeriodo.value) {
    const atual = porPessoa.get(m.pessoa_id) ?? { pessoa_id: m.pessoa_id, nome: m.pessoa_nome, dias: new Set(), ultima: '' }
    const dia = String(m.data_movimentacao).split('T')[0]
    atual.dias.add(dia)
    if (dia > atual.ultima) atual.ultima = dia
    porPessoa.set(m.pessoa_id, atual)
  }
  return [...porPessoa.values()]
    .map((p) => ({ ...p, visitas: p.dias.size }))
    .sort((a, b) => b.visitas - a.visitas || b.ultima.localeCompare(a.ultima))
    .slice(0, 5)
})

function abrirPessoa(e) {
  if (auth.hasModulo('social')) router.push(`/social/pessoas/${e.data.pessoa_id}`)
}

async function loadData() {
  loading.value = true
  try {
    const [movs, pess] = await Promise.all([roupasApi.list(), pessoasApi.list()])
    movements.value = movs.data
    pessoas.value = pess.data
  } catch {
    notify('Erro ao carregar dados', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <div class="dashboard-page">
    <div class="dashboard-toolbar">
      <SelectButton v-model="periodo" :options="periodos" optionLabel="label" optionValue="value" :allowEmpty="false" />
    </div>

    <EmptyState v-if="loading" loading />

    <template v-else>
      <div class="kpi-grid">
        <div v-for="k in kpis" :key="k.label" class="card kpi-card">
          <div class="kpi-head">
            <span class="kpi-label">{{ k.label }}</span>
            <span class="kpi-icon"><i :class="k.icon" /></span>
          </div>
          <span class="kpi-valor">{{ k.valor }}</span>
          <span class="kpi-sub">{{ k.sub }}</span>
        </div>
      </div>

      <div class="card chart-card">
        <h3 class="card-title">{{ tituloEvolucao }}</h3>
        <EmptyState v-if="!movsPeriodo.length" icon="pi pi-chart-bar" message="Nenhuma doação no período" />
        <Chart v-else type="bar" :data="evolucaoData" :options="evolucaoOptions" class="chart chart-lg" />
      </div>

      <div class="card chart-card">
        <h3 class="card-title">{{ tituloVendas }}</h3>
        <EmptyState v-if="!vendasPeriodo.length" icon="pi pi-chart-bar" message="Nenhuma venda no período" />
        <Chart v-else type="bar" :data="vendasData" :options="vendasOptions" class="chart chart-sm" />
      </div>

      <div class="chart-grid">
        <div class="card chart-card">
          <h3 class="card-title">Itens por categoria</h3>
          <EmptyState v-if="!movsPeriodo.length" icon="pi pi-chart-bar" message="Nenhuma doação no período" />
          <Chart v-else type="bar" :data="categoriaData" :options="categoriaOptions" class="chart chart-sm" />
        </div>

        <div class="card chart-card">
          <h3 class="card-title">Bairros com mais doações</h3>
          <EmptyState v-if="!movsPeriodo.length" icon="pi pi-map-marker" message="Nenhuma doação no período" />
          <Chart v-else type="bar" :data="bairrosData" :options="horizontalOptions()" class="chart chart-sm" />
        </div>
      </div>

      <div class="chart-grid">
        <div class="card">
          <h3 class="card-title">Pessoas que mais receberam</h3>
          <EmptyState v-if="!topPessoas.length" icon="pi pi-users" message="Nenhuma doação no período" />
          <DataTable v-else :value="topPessoas" dataKey="pessoa_id" class="top-table" @row-click="abrirPessoa">
            <Column field="nome" header="Pessoa" />
            <Column header="Doações">
              <template #body="{ data }">{{ fmt(data.doacoes) }}</template>
            </Column>
            <Column header="Itens">
              <template #body="{ data }">{{ fmt(data.itens) }}</template>
            </Column>
          </DataTable>
        </div>

        <div class="card">
          <h3 class="card-title">Pessoas com mais visitas</h3>
          <EmptyState v-if="!topVisitas.length" icon="pi pi-calendar" message="Nenhuma doação no período" />
          <DataTable v-else :value="topVisitas" dataKey="pessoa_id" class="top-table" @row-click="abrirPessoa">
            <Column field="nome" header="Pessoa" />
            <Column header="Visitas">
              <template #body="{ data }">{{ fmt(data.visitas) }}</template>
            </Column>
            <Column header="Última">
              <template #body="{ data }">{{ formatDate(data.ultima) }}</template>
            </Column>
          </DataTable>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.dashboard-toolbar {
  display: flex;
  justify-content: flex-end;
}

.dashboard-toolbar :deep(.p-selectbutton) {
  flex-wrap: wrap;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  padding: 20px;
  min-width: 0;
}

.card-title {
  margin: 0 0 16px;
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 700;
  color: var(--text-h);
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.kpi-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.kpi-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kpi-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}

.kpi-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--brand) 12%, transparent);
  color: var(--brand);
}

.kpi-valor {
  font-family: var(--font-heading);
  font-size: 30px;
  font-weight: 800;
  line-height: 1.1;
  color: var(--text-h);
  font-variant-numeric: tabular-nums;
}

.kpi-sub {
  font-size: 13px;
  color: var(--p-text-muted-color);
}

.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.chart {
  position: relative;
  width: 100%;
}

.chart-lg {
  height: 320px;
}

.chart-sm {
  height: 240px;
}

.chart-card :deep(.empty-state),
.card :deep(.empty-state) {
  padding: 32px 0;
}

.top-table {
  border: none;
  box-shadow: none;
}

.top-table :deep(.p-datatable-tbody > tr) {
  cursor: pointer;
}

@media (max-width: 1024px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .chart-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 480px) {
  .kpi-grid {
    gap: 12px;
  }

  .card {
    padding: 16px;
  }

  .kpi-valor {
    font-size: 24px;
  }

  .chart-lg {
    height: 260px;
  }
}
</style>
