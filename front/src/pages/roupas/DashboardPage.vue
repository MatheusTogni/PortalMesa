<template>
  <div class="px-5 pt-5 pb-8">

    <!-- 4 Cards 2x2 -->
    <v-row dense class="mb-4">
      <v-col v-for="(card, i) in statCards" :key="card.label" cols="6" sm="6">
        <v-card rounded="xl" class="stat-card" :style="{ animationDelay: `${i * 60}ms` }">
          <v-card-text class="pa-5 d-flex flex-column align-center text-center">
            <div class="icon-wrap mb-3" :class="card.iconClass">
              <v-icon size="20" :color="card.iconColor">{{ card.icon }}</v-icon>
            </div>
            <div class="text-h3 font-weight-bold text-white mb-1">
              <span v-if="loading">–</span><span v-else>{{ card.value }}</span>
            </div>
            <div class="text-caption text-medium-emphasis">{{ card.label }}</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Filtro + Título -->
    <div class="d-flex align-center justify-space-between mb-3">
      <p class="section-title mb-0">Movimentações</p>
      <div class="filter-chips">
        <button
          v-for="f in filters"
          :key="f.value"
          class="filter-chip"
          :class="{ active: dateFilter === f.value }"
          @click="selectFilter(f.value)"
        >{{ f.label }}</button>
      </div>
    </div>

    <!-- Dialog Filtro Personalizado -->
    <v-dialog v-model="customDateOpen" max-width="340" persistent>
      <v-card rounded="xl" style="background-color: #141E2B; border: 2px solid #3E7DCA">
        <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Período personalizado</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="cancelCustomFilter" style="margin-right: -8px" />
        </v-card-title>
        <v-divider />
        <v-card-text class="px-5 pt-4 pb-4">
          <v-text-field
            v-model="customDateStart"
            label="Data inicial"
            type="date"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
            hide-details
            class="mb-3"
          />
          <v-text-field
            v-model="customDateEnd"
            label="Data final"
            type="date"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
            hide-details
          />
        </v-card-text>
        <v-card-actions class="px-5 pb-5" style="gap: 8px">
          <v-btn variant="flat" color="error" rounded="lg" class="text-none" @click="cancelCustomFilter">Fechar</v-btn>
          <v-spacer />
          <v-btn
            color="success"
            variant="flat"
            rounded="lg"
            class="text-none"
            :disabled="!customDateStart || !customDateEnd"
            @click="applyCustomFilter"
          >Buscar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <div v-if="loading" style="position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 10">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <v-card v-else-if="filteredMovements.length === 0" rounded="xl" class="stat-card pa-8 text-center">
      <v-icon size="48" color="grey" class="mb-2">mdi-inbox-outline</v-icon>
      <p class="text-body-2 text-medium-emphasis">Nenhuma movimentação no período</p>
    </v-card>

    <template v-else>
      <div
        v-for="(mov, i) in pagedMovements"
        :key="mov.id"
        class="mov-row rounded-xl fade-in"
        :class="{ 'mb-3': i < pagedMovements.length - 1 }"
        :style="{
          cursor: 'pointer',
          border: mov.tipo === 'entrada' ? '1.5px solid rgba(76,175,125,0.4)' : '1.5px solid rgba(255,82,82,0.4)',
          background: mov.tipo === 'entrada' ? 'rgba(48,80,57,0.3)' : 'rgba(120,20,20,0.3)',
          animationDelay: `${i * 40}ms`
        }"
        @click="router.push(`/pessoas/${mov.pessoa_id}`)"
      >
        <div style="display: flex; align-items: center; gap: 10px; padding: 12px 12px 8px; flex-wrap: nowrap">
          <!-- Badge tipo -->
          <v-chip
            size="x-small"
            rounded="lg"
            :color="mov.tipo === 'entrada' ? 'success' : 'error'"
            variant="flat"
            style="flex-shrink: 0; font-weight: 700; letter-spacing: 0.02em"
          >
            {{ mov.tipo === 'entrada' ? 'Entrada' : 'Saída' }}
          </v-chip>
          <span class="text-body-2 font-weight-bold text-white text-truncate" style="flex: 1; min-width: 0">
            {{ mov.pessoa_nome }}
          </span>
          <v-chip variant="tonal" size="x-small" rounded="lg" style="flex-shrink: 0; white-space: nowrap; background-color: #EC6408;">
            {{ formatDate(mov.data_movimentacao) }}
          </v-chip>
        </div>

        <v-divider :style="{ opacity: 0.15 }" />

        <div class="d-flex align-center px-3 py-2" style="gap: 6px; flex-wrap: wrap">
          <div v-if="mov.qtd_roupas > 0" class="breakdown-chip">
            <v-icon size="10">mdi-hanger</v-icon> {{ mov.qtd_roupas }} Roupas
          </div>
          <div v-if="mov.qtd_calcados > 0" class="breakdown-chip">
            <v-icon size="10">mdi-shoe-formal</v-icon> {{ mov.qtd_calcados }} Calçados (Pares)
          </div>
          <div v-if="mov.qtd_acessorios > 0" class="breakdown-chip">
            <v-icon size="10">mdi-star</v-icon> {{ mov.qtd_acessorios }} Acessórios
          </div>
        </div>
      </div>

      <!-- Ver mais -->
      <div v-if="filteredMovements.length > visibleCount" class="text-center mt-4">
        <v-btn variant="tonal" color="#7EB8FF" rounded="lg" class="text-none" @click="visibleCount += 8">
          Ver mais ({{ filteredMovements.length - visibleCount }} restantes)
        </v-btn>
      </div>
    </template>

  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { pessoasApi, type Pessoa } from '@/api/pessoas.api'
import { roupasApi, type Movimentacao } from '@/api/roupas.api'

const router = useRouter()
const loading = ref(false)
const movements = ref<Movimentacao[]>([])
const allPessoas = ref<Pessoa[]>([])
const dateFilter = ref('all')
const visibleCount = ref(8)

const filters = [
  { label: 'Tudo', value: 'all' },
  { label: 'Este mês', value: 'month' },
  { label: 'Esta semana', value: 'week' },
  { label: 'Hoje', value: 'today' },
  { label: 'Personalizado', value: 'custom' },
]

const customDateOpen = ref(false)
const customDateStart = ref('')
const customDateEnd = ref('')

function selectFilter(value: string) {
  if (value === 'custom') {
    customDateOpen.value = true
  } else {
    dateFilter.value = value
    visibleCount.value = 8
  }
}

function applyCustomFilter() {
  if (!customDateStart.value || !customDateEnd.value) return
  dateFilter.value = 'custom'
  visibleCount.value = 8
  customDateOpen.value = false
}

function cancelCustomFilter() {
  customDateOpen.value = false
  if (dateFilter.value === 'custom' && (!customDateStart.value || !customDateEnd.value)) {
    dateFilter.value = 'all'
  }
}

function startOf(unit: 'today' | 'week' | 'month') {
  const d = new Date()
  if (unit === 'today') return new Date(d.getFullYear(), d.getMonth(), d.getDate())
  if (unit === 'month') return new Date(d.getFullYear(), d.getMonth(), 1)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  return new Date(d.getFullYear(), d.getMonth(), diff)
}

function filterUnit(): 'today' | 'week' | 'month' {
  if (dateFilter.value === 'month') return 'month'
  if (dateFilter.value === 'week') return 'week'
  return 'today'
}

function parseLocalDate(str: string) {
  const [y, m, d] = str.split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d)
}

const filteredMovements = computed(() => {
  let list: Movimentacao[]
  if (dateFilter.value === 'all') {
    list = movements.value
  } else if (dateFilter.value === 'custom') {
    const start = new Date(customDateStart.value + 'T00:00:00')
    const end = new Date(customDateEnd.value + 'T00:00:00')
    list = movements.value.filter((m) => {
      const d = parseLocalDate(m.data_movimentacao)
      return d >= start && d <= end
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
    const start = new Date(customDateStart.value + 'T00:00:00')
    const end = new Date(customDateEnd.value + 'T23:59:59')
    return allPessoas.value.filter((p) => {
      const d = new Date(p.created_at)
      return d >= start && d <= end
    })
  }
  const cutoff = startOf(filterUnit())
  return allPessoas.value.filter((p) => new Date(p.created_at) >= cutoff)
})

const pagedMovements = computed(() => filteredMovements.value.slice(0, visibleCount.value))

const stats = computed(() => ({
  saidas: filteredMovements.value.reduce((s, m) => s + m.qtd_roupas + m.qtd_calcados + m.qtd_acessorios, 0),
}))

const statCards = computed(() => [
  { label: 'Pessoas', value: filteredPessoas.value.length, icon: 'mdi-account-group', iconColor: '#7EB8FF', iconClass: 'icon-primary' },
  { label: 'Peças doadas', value: stats.value.saidas, icon: 'mdi-arrow-up-circle', iconColor: 'warning', iconClass: 'icon-warning' },
])

function formatDate(dateStr: string) {
  return parseLocalDate(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

onMounted(async () => {
  loading.value = true
  try {
    const [movsRes, pessoasRes] = await Promise.all([
      roupasApi.list(),
      pessoasApi.list(),
    ])
    movements.value = movsRes.data
    allPessoas.value = pessoasRes.data
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.stat-card {
  background-color: #1E2A3A !important;
  border: 2px solid #3E7DCA !important;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
  animation: fadeSlideUp 0.35s ease both;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(62, 125, 202, 0.3) !important;
}

.icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.icon-primary { background: rgba(62, 125, 202, 0.45); }
.icon-success { background: rgba(76, 175, 125, 0.18); }
.icon-warning { background: rgba(255, 179, 0, 0.18); }

/* Date filter chips */
.filter-chips {
  display: flex;
  gap: 6px;
}

.filter-chip {
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 20px;
  border: 1.5px solid rgba(255, 255, 255, 0.15);
  color: rgba(255, 255, 255, 0.75);
  background: transparent;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.filter-chip.active {
  border-color: #7EB8FF;
  color: #7EB8FF;
  background: rgba(126, 184, 255, 0.1);
}

/* Movement rows */
.mov-row {
  transition: background 0.15s ease;
  background: rgba(255, 255, 255, 0.02);
  animation: fadeSlideUp 0.3s ease both;
}

.mov-row:hover {
  filter: brightness(1.1);
}

.breakdown-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  font-weight: 600;
  color: white;
  background: #4CAF7D;
  border-radius: 8px;
  padding: 3px 12px;
  margin-right: 6px;
  margin-bottom: 4px;
}

.section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.7);
}

@keyframes fadeSlideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
