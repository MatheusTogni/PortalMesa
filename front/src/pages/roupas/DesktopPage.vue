<template>
  <div class="desktop-root">

    <!-- ── Header ── -->
    <header class="desktop-header">
      <div style="display: flex; align-items: center; gap: 14px">
        <div class="logo-circle">
          <img src="/logo.jpeg" alt="Mesa" class="logo-img" />
        </div>
        <span class="text-h6 font-weight-bold text-white">Doação de Roupas</span>
      </div>
      <div style="display: flex; align-items: center; gap: 10px">
        <v-btn variant="tonal" color="white" @click="handleLogout" prepend-icon="mdi-logout" class="text-none" rounded="lg">
          Sair
        </v-btn>
      </div>
    </header>

    <!-- ── Body ── -->
    <div class="desktop-body">

      <!-- Left Panel -->
      <div class="left-panel">

        <!-- Stats 2x2 -->
        <p class="section-title">Status</p>
        <div class="stats-grid">
          <div v-for="(card, i) in statCards" :key="card.label" class="stat-card" :style="{ animationDelay: `${i * 60}ms` }">
            <div class="stat-icon" :class="card.iconClass">
              <v-icon size="20" :color="card.iconColor">{{ card.icon }}</v-icon>
            </div>
            <span class="stat-number">{{ loading ? '–' : card.value }}</span>
            <span class="stat-label">{{ card.label }}</span>
          </div>
        </div>

        <!-- Roupas + Pessoas -->
        <div class="actions-wrapper">
          <p class="section-title">Roupas</p>
          <div class="action-grid">
            <div class="action-card" @click="movFormOpen = true">
              <div class="action-icon-bg" style="background: rgba(255,152,0,0.18)">
                <v-icon color="#FF9800">mdi-arrow-up-circle</v-icon>
              </div>
              <div>
                <div class="text-body-2 font-weight-bold">Nova Saída</div>
                <div class="action-desc">Registrar saída de roupas</div>
              </div>
            </div>
            <div class="action-card" @click="relatorioOpen = true">
              <div class="action-icon-bg" style="background: rgba(62,125,202,0.45)">
                <v-icon color="#7EB8FF">mdi-chart-bar</v-icon>
              </div>
              <div>
                <div class="text-body-2 font-weight-bold">Relatórios</div>
                <div class="action-desc">Bairros, ranking e mais</div>
              </div>
            </div>
          </div>

          <p class="section-title">Pessoas</p>
          <div class="action-grid">
            <div class="action-card" @click="pessoaFormOpen = true">
              <div class="action-icon-bg" style="background: rgba(62,125,202,0.45)">
                <v-icon color="#7EB8FF">mdi-account-plus</v-icon>
              </div>
              <div>
                <div class="text-body-2 font-weight-bold">Cadastrar</div>
                <div class="action-desc">Adicionar nova pessoa</div>
              </div>
            </div>
            <div class="action-card" @click="pessoasListOpen = true">
              <div class="action-icon-bg" style="background: rgba(62,125,202,0.45)">
                <v-icon color="#7EB8FF">mdi-account-group</v-icon>
              </div>
              <div>
                <div class="text-body-2 font-weight-bold">Ver Lista</div>
                <div class="action-desc">Pessoas cadastradas</div>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- Right Panel: Movimentações -->
      <div class="right-panel">
        <div class="d-flex align-center justify-space-between mb-3">
          <p class="section-title mb-0">Movimentações Recentes</p>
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

        <div v-if="loading" class="d-flex justify-center align-center" style="height: 240px">
          <v-progress-circular indeterminate color="primary" size="48" />
        </div>

        <div v-else-if="filteredMovements.length === 0" class="empty-state">
          <v-icon size="48" color="grey" class="mb-2">mdi-inbox-outline</v-icon>
          <p class="text-body-2 text-medium-emphasis">Nenhuma movimentação no período</p>
        </div>

        <div v-else class="movements-card">
          <div class="movements-list">
            <div
              v-for="(mov, i) in filteredMovements"
              :key="mov.id"
              class="mov-row rounded-xl fade-in"
              :class="{ 'mb-3': i < filteredMovements.length - 1 }"
              :style="{
                border: mov.tipo === 'entrada' ? '1.5px solid rgba(76,175,125,0.4)' : '1.5px solid rgba(255,82,82,0.4)',
                background: mov.tipo === 'entrada' ? 'rgba(48,80,57,0.3)' : 'rgba(120,20,20,0.3)',
                animationDelay: `${i * 35}ms`
              }"
              @click="openPessoaDetalhe(mov.pessoa_id)"
            >
              <div style="display: flex; align-items: center; gap: 10px; padding: 12px 12px 8px; flex-wrap: nowrap">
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
              <v-divider style="opacity: 0.15" />
              <div class="d-flex align-center px-3 pt-2 pb-3" style="gap: 6px; flex-wrap: wrap">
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
          </div>
        </div>
      </div>

    </div>

    <!-- ── Dialogs ── -->
    <MovimentacaoFormDialog
      v-model="movFormOpen"
      @saved="onMovSalva"
    />
    <RelatoriosDialog v-model="relatorioOpen" />
    <PessoaFormDialog
      v-model="pessoaFormOpen"
      :pessoa="null"
      @saved="onPessoaSalva"
    />

    <!-- Dialog Filtro Personalizado -->
    <v-dialog v-model="customDateOpen" max-width="340" persistent>
      <v-card rounded="xl" style="background-color: #3B4855; border: 2px solid #3E7DCA">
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
            bg-color="#47535F"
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
            bg-color="#47535F"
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

    <!-- Pessoa Detalhe Dialog -->
    <v-dialog persistent v-model="pessoaDetalheOpen" max-width="560" scrollable>
      <v-card rounded="xl" style="background-color: #3B4855; border: 2px solid #3E7DCA; max-height: 85vh">
        <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Detalhes da Pessoa</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="pessoaDetalheOpen = false" style="margin-right: -8px" />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-0" style="overflow-y: auto">
          <PessoaDetalhePage
            v-if="pessoaDetalheOpen"
            :pessoa-id="pessoaDetalheId"
            @deleted="pessoaDetalheOpen = false; loadData()"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- People List Dialog -->
    <v-dialog persistent v-model="pessoasListOpen" max-width="580" scrollable>
      <v-card rounded="xl" style="background-color: #3B4855; border: 2px solid #3E7DCA; max-height: 80vh">
        <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Pessoas Cadastradas</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="pessoasListOpen = false" style="margin-right: -8px" />
        </v-card-title>
        <v-divider />
        <div class="px-6 py-4">
          <v-text-field
            v-model="pessoaSearch"
            placeholder="Buscar por nome..."
            prepend-inner-icon="mdi-magnify"
            clearable
            variant="outlined"
            rounded="xl"
            density="comfortable"
            hide-details
            bg-color="#47535F"
            @update:model-value="debouncedPessoaSearch"
            @click:clear="onPessoaClear"
          />
        </div>
        <div v-if="loadingPessoas" style="height: 200px; display: flex; justify-content: center; align-items: center">
          <v-progress-circular indeterminate color="primary" size="40" />
        </div>
        <v-card-text v-else class="px-6 pt-0 pb-6" style="overflow-y: auto">
          <div v-if="pessoasList.length === 0" class="text-center py-8">
            <v-icon size="48" color="grey" class="mb-2">mdi-account-off-outline</v-icon>
            <p class="text-body-2 text-medium-emphasis">Nenhuma pessoa encontrada</p>
          </div>
          <template v-else>
            <v-card
              v-for="pessoa in pessoasList"
              :key="pessoa.id"
              rounded="xl"
              class="mb-3 pessoa-card"
              @click="openPessoaDetalhe(pessoa.id)"
              ripple
            >
              <div style="display: flex; align-items: center; gap: 12px; padding: 16px; flex-wrap: nowrap">
                <v-avatar size="44" rounded="lg" style="flex-shrink: 0; background: linear-gradient(135deg, #3E7DCA, #576470)">
                  <span class="text-white font-weight-bold text-subtitle-2">{{ initials(pessoa.nome) }}</span>
                </v-avatar>
                <div style="flex: 1; min-width: 0; overflow: hidden">
                  <div class="font-weight-semibold text-body-2 text-truncate">{{ pessoa.nome }}</div>
                  <div v-if="pessoa.telefone" class="text-caption text-medium-emphasis d-flex align-center" style="gap: 4px">
                    <v-icon size="11">mdi-phone</v-icon> {{ pessoa.telefone }}
                  </div>
                  <div v-if="pessoa.bairro" class="text-caption text-medium-emphasis d-flex align-center" style="gap: 4px">
                    <v-icon size="11">mdi-map-marker</v-icon> {{ pessoa.bairro }}
                  </div>
                </div>
                <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px; flex-shrink: 0">
                  <v-chip
                    v-if="lastMovByPessoa(pessoa.id)"
                    size="x-small"
                    rounded="lg"
                    :color="lastMovByPessoa(pessoa.id)?.tipo === 'entrada' ? 'success' : 'error'"
                    variant="tonal"
                  >
                    {{ lastMovByPessoa(pessoa.id)?.tipo === 'entrada' ? 'Entrada' : 'Saída' }}
                  </v-chip>
                  <span v-if="lastMovByPessoa(pessoa.id)" class="text-caption" style="color: rgba(255,255,255,0.75); font-size: 10px">
                    {{ formatDate(lastMovByPessoa(pessoa.id)!.data_movimentacao) }}
                  </span>
                  <v-icon v-else size="20" color="white">mdi-chevron-right</v-icon>
                </div>
              </div>
            </v-card>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>

  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, onUnmounted, defineAsyncComponent } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { pessoasApi, type Pessoa } from '@/api/pessoas.api'
import { roupasApi, type Movimentacao } from '@/api/roupas.api'
import MovimentacaoFormDialog from '@/components/MovimentacaoFormDialog.vue'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
const PessoaDetalhePage = defineAsyncComponent(() => import('@/pages/roupas/PessoaDetalhePage.vue'))
import RelatoriosDialog from '@/components/RelatoriosDialog.vue'

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const router = useRouter()

const loading = ref(false)
const movements = ref<Movimentacao[]>([])
const allPessoas = ref<Pessoa[]>([])
const dateFilter = ref('all')

const movFormOpen = ref(false)
const relatorioOpen = ref(false)
const pessoaFormOpen = ref(false)
const pessoasListOpen = ref(false)
const pessoaDetalheOpen = ref(false)
const pessoaDetalheId = ref('')

function openPessoaDetalhe(id: string) {
  pessoaDetalheId.value = id
  pessoaDetalheOpen.value = true
}

const loadingPessoas = ref(false)
const pessoasList = ref<Pessoa[]>([])
const pessoaSearch = ref('')
let searchTimer: ReturnType<typeof setTimeout>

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



const stats = computed(() => ({
  saidas: filteredMovements.value.reduce((s, m) => s + m.qtd_roupas + m.qtd_calcados + m.qtd_acessorios, 0),
}))

const statCards = computed(() => [
  { label: 'Pessoas', value: filteredPessoas.value.length, icon: 'mdi-account-group', iconColor: '#7EB8FF', iconClass: 'icon-primary' },
  { label: 'Peças saídas', value: stats.value.saidas, icon: 'mdi-arrow-up-circle', iconColor: 'warning', iconClass: 'icon-warning' },
])

function lastMovByPessoa(pessoaId: string) {
  return movements.value.find((m) => m.pessoa_id === pessoaId) ?? null
}

function formatDate(dateStr: string) {
  return parseLocalDate(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function initials(nome: string) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}

function debouncedPessoaSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(loadPessoas, 400)
}

function onPessoaClear() {
  pessoaSearch.value = ''
  loadPessoas()
}

// Keyboard shortcuts
function onKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement).tagName.toLowerCase()
  if (['input', 'textarea', 'select'].includes(tag)) return
  if (movFormOpen.value || pessoaFormOpen.value || pessoasListOpen.value) return
  if (e.key === 's' || e.key === 'S') movFormOpen.value = true
}

onMounted(() => {
  loadData()
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
})


async function loadData() {
  loading.value = true
  try {
    const [movsRes, pessoasRes] = await Promise.all([roupasApi.list(), pessoasApi.list()])
    movements.value = movsRes.data
    allPessoas.value = pessoasRes.data
  } finally {
    loading.value = false
  }
}

async function loadPessoas() {
  loadingPessoas.value = true
  try {
    const { data } = await pessoasApi.list(pessoaSearch.value || undefined)
    pessoasList.value = data
  } finally {
    loadingPessoas.value = false
  }
}

watch(pessoasListOpen, (open) => {
  if (open) {
    pessoaSearch.value = ''
    loadPessoas()
  }
})

function onMovSalva() {
  snackbar.notify('Movimentação registrada!')
  loadData()
}

function onPessoaSalva() {
  snackbar.notify('Pessoa cadastrada com sucesso!')
  loadData()
}

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.desktop-root {
  height: 100vh;
  overflow: hidden;
  background-color: #3B4855;
  display: flex;
  flex-direction: column;
}

.desktop-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 48px;
  background-color: #2E3A46;
  border-bottom: 1px solid rgba(62, 125, 202, 0.5);
  position: sticky;
  top: 0;
  z-index: 10;
}

.logo-circle {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 4px 14px rgba(62, 125, 202, 0.4);
}

.logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.desktop-body {
  flex: 1;
  display: flex;
  gap: 28px;
  padding: 36px 48px;
  max-width: 1440px;
  width: 100%;
  margin: 0 auto;
  box-sizing: border-box;
  overflow: hidden;
  height: 0;
}

.left-panel {
  width: 440px;
  flex-shrink: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background-color: #47535F;
  border: 2px solid #3E7DCA;
  border-radius: 16px;
  padding: 20px;
}

.right-panel {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 16px;
}

.stat-card {
  background-color: #525F6D;
  border: 2px solid #3E7DCA;
  border-radius: 14px;
  padding: 10px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  transition: transform 0.15s ease;
  animation: fadeSlideUp 0.35s ease both;
  height: 90px;
  box-sizing: border-box;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.icon-primary { background: rgba(62, 125, 202, 0.45); }
.icon-success { background: rgba(76, 175, 125, 0.18); }
.icon-warning { background: rgba(255, 179, 0, 0.18); }

.stat-number {
  font-size: 22px;
  font-weight: 700;
  color: white;
  line-height: 1;
  margin-bottom: 3px;
}

.stat-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.75);
}

/* Section title */
.section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 12px;
}

/* Action cards */
.actions-wrapper {
  display: flex;
  flex-direction: column;
}

.action-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-auto-rows: 90px;
  gap: 8px;
  margin-bottom: 12px;
}

.action-card {
  background-color: #525F6D;
  border: 2px solid #3E7DCA;
  border-radius: 14px;
  padding: 18px 16px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  text-align: left;
  height: 90px;
  box-sizing: border-box;
}

.action-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 28px rgba(62, 125, 202, 0.25);
}

.action-desc {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
}

.action-icon-bg {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Filter chips */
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

/* Movements */
.movements-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #47535F;
  border: 2px solid #3E7DCA;
  border-radius: 16px;
  overflow: hidden;
  padding: 16px;
  min-height: 0;
}

.movements-list {
  flex: 1;
  overflow-y: auto;
  padding-right: 4px;
  min-height: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 72px 32px;
  background-color: #47535F;
  border: 2px solid #3E7DCA;
  border-radius: 16px;
}

.mov-row {
  cursor: pointer;
  transition: filter 0.15s ease;
  animation: fadeSlideUp 0.3s ease both;
}

.mov-row:hover {
  filter: brightness(1.12);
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

/* People list dialog */
.pessoa-card {
  background-color: #47535F !important;
  border: 2px solid #3E7DCA !important;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.pessoa-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(62, 125, 202, 0.25) !important;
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
