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
import RelatoriosDialog from '@/components/RelatoriosDialog.vue'
import IconButton from '@/components/IconButton.vue'
import StatDisplay from '@/components/StatDisplay.vue'
import ListItemCard from '@/components/ListItemCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import { modulosConfig } from '@/config/modulos.js'

const { notify } = useNotify()
const router = useRouter()

const loading = ref(false)
const movements = ref([])
const allPessoas = ref([])
const dateFilter = ref('all')

const relatorioOpen = ref(false)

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
  { label: 'Pessoas cadastradas', value: filteredPessoas.value.length, icon: 'pi pi-users' },
  { label: 'Peças doadas', value: filteredMovements.value.reduce((s, m) => s + m.qtd_roupas + m.qtd_calcados + m.qtd_acessorios, 0), icon: 'pi pi-shopping-bag' },
  { label: 'Movimentações', value: filteredMovements.value.length, icon: 'pi pi-sync' },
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

function openPessoaDetalhe(id) {
  router.push(`/roupas/pessoas/${id}`)
}

onMounted(loadData)
</script>

<template>
  <div class="roupas-page">
    <div class="topbar">
      <h1 class="topbar-title">Consultar Doações</h1>
      <div class="topbar-actions">
        <Button label="Ver Relatórios" icon="pi pi-chart-bar" severity="secondary" outlined @click="relatorioOpen = true" />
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
        :color="modulosConfig.roupas.cor"
      />
    </div>

    <div class="section-header">
      <h2 class="section-title">Movimentações Recentes</h2>
      <span class="section-count">{{ filteredMovements.length }} registro{{ filteredMovements.length !== 1 ? 's' : '' }}</span>
    </div>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="filteredMovements.length === 0" message="Nenhuma movimentação no período">
      <template #action>
        <Button label="Registrar doação" @click="router.push('/roupas/nova-doacao')" />
      </template>
    </EmptyState>

    <div v-else class="movs-grid">
      <ListItemCard
        v-for="mov in filteredMovements"
        :key="mov.id"
        clickable
        icon="pi pi-heart"
        :accent-color="modulosConfig.roupas.cor"
        @click="openPessoaDetalhe(mov.pessoa_id)"
      >
        <template #title>{{ mov.pessoa_nome }}</template>
        <template #subtitle>
          <span class="mov-tipo-tag">{{ mov.tipo === 'entrada' ? 'Entrada' : 'Doação' }}</span>
          · {{ formatDate(mov.data_movimentacao) }}
        </template>
        <template #footer>
          <span v-if="mov.qtd_roupas > 0" class="item-pill"><i class="pi pi-shopping-bag" /> {{ mov.qtd_roupas }} Roupas</span>
          <span v-if="mov.qtd_calcados > 0" class="item-pill"><i class="pi pi-box" /> {{ mov.qtd_calcados }} Calçados</span>
          <span v-if="mov.qtd_acessorios > 0" class="item-pill"><i class="pi pi-star" /> {{ mov.qtd_acessorios }} Acessórios</span>
        </template>
      </ListItemCard>
    </div>

    <RelatoriosDialog v-model="relatorioOpen" />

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
.roupas-page {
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

.movs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 10px;
}

.mov-tipo-tag {
  font-weight: 700;
  color: var(--brand-dark);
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

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.flex-1 {
  flex: 1;
}
</style>
