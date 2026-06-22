<template>
  <div class="app-shell">

    <!-- ── Sidebar ── -->
    <aside class="sidebar">
      <div class="sidebar-top">
        <div class="sidebar-brand">
          <div class="brand-logo">
            <img src="/logo.jpeg" alt="Mesa" class="brand-img" />
          </div>
          <span class="brand-name">Mesa</span>
        </div>

        <div class="sidebar-section-label">Módulo</div>
        <div class="sidebar-module-badge">
          <v-icon size="16" color="#7EB8FF">mdi-hanger</v-icon>
          <span>Doação de Roupas</span>
        </div>

        <div class="sidebar-section-label" style="margin-top: 28px">Ações</div>
        <nav class="sidebar-nav">
          <button class="nav-item accent" @click="movFormOpen = true">
            <div class="nav-icon" style="background: rgba(255,152,0,0.2)">
              <v-icon size="18" color="#FF9800">mdi-arrow-up-circle</v-icon>
            </div>
            <span>Nova Doação</span>
          </button>
          <button class="nav-item" @click="relatorioOpen = true">
            <div class="nav-icon" style="background: rgba(126,184,255,0.15)">
              <v-icon size="18" color="#7EB8FF">mdi-chart-bar</v-icon>
            </div>
            <span>Relatórios</span>
          </button>
          <button class="nav-item" @click="pessoaFormOpen = true">
            <div class="nav-icon" style="background: rgba(126,184,255,0.15)">
              <v-icon size="18" color="#7EB8FF">mdi-account-plus</v-icon>
            </div>
            <span>Cadastrar Pessoa</span>
          </button>
          <button class="nav-item" @click="pessoasListOpen = true">
            <div class="nav-icon" style="background: rgba(126,184,255,0.15)">
              <v-icon size="18" color="#7EB8FF">mdi-account-group</v-icon>
            </div>
            <span>Ver Pessoas</span>
          </button>
        </nav>

        <div class="sidebar-section-label" style="margin-top: 28px">Filtrar período</div>
        <div class="filter-list">
          <button
            v-for="f in filters"
            :key="f.value"
            class="sidebar-list-item"
            :class="{ active: dateFilter === f.value || (f.value === 'custom' && dateFilter === 'custom') }"
            @click="selectFilter(f.value)"
          >
            <v-icon size="14" color="#7EB8FF">{{ f.icon }}</v-icon>
            <span>{{ f.label }}</span>
          </button>
        </div>
      </div>

      <div class="sidebar-bottom">
        <button class="nav-item logout" @click="handleLogout">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="logout-svg" aria-hidden="true"><path d="M17 7L15.59 8.41L18.17 11H8V13H18.17L15.59 15.58L17 17L22 12M4 5H12V3H4C2.9 3 2 3.9 2 5V19C2 20.1 2.9 21 4 21H12V19H4V5Z" /></svg>
          <span>Sair</span>
        </button>
      </div>
    </aside>

    <!-- ── Main ── -->
    <main class="main-content">

      <!-- Top bar -->
      <div class="topbar">
        <div>
          <h1 class="topbar-title">Doação de Roupas</h1>
          <p class="topbar-sub">Registre doações e gerencie beneficiários</p>
        </div>
        <div v-if="dateFilter !== 'all'" class="active-filter-pill">
          <v-icon size="13" color="#7EB8FF">mdi-calendar-filter</v-icon>
          {{ filters.find(f => f.value === dateFilter)?.label }}
          <button @click="dateFilter = 'all'" class="pill-close">
            <v-icon size="12">mdi-close</v-icon>
          </button>
        </div>
      </div>

      <!-- Stat cards -->
      <div class="stats-row">
        <div
          v-for="(card, i) in statCards"
          :key="card.label"
          class="stat-card"
          :style="{ animationDelay: `${i * 60}ms` }"
        >
          <div class="stat-card-icon" :style="{ background: card.bg }">
            <v-icon size="22" :color="card.color">{{ card.icon }}</v-icon>
          </div>
          <div class="stat-card-body">
            <span class="stat-value">{{ loading ? '–' : card.value }}</span>
            <span class="stat-label">{{ card.label }}</span>
          </div>
        </div>
      </div>

      <!-- Movimentações section -->
      <div class="section-header">
        <h2 class="section-title">Movimentações Recentes</h2>
        <span class="section-count">{{ filteredMovements.length }} registro{{ filteredMovements.length !== 1 ? 's' : '' }}</span>
      </div>

      <div v-if="loading" class="state-center">
        <v-progress-circular indeterminate color="#7EB8FF" size="44" />
      </div>

      <div v-else-if="filteredMovements.length === 0" class="state-center state-empty">
        <v-icon size="52" color="rgba(255,255,255,0.15)">mdi-inbox-outline</v-icon>
        <p>Nenhuma movimentação no período</p>
        <button class="btn-ghost" @click="movFormOpen = true">Registrar doação</button>
      </div>

      <div v-else class="movs-grid">
        <div
          v-for="(mov, i) in filteredMovements"
          :key="mov.id"
          class="mov-card"
          :class="mov.tipo"
          :style="{ animationDelay: `${i * 30}ms` }"
          @click="openPessoaDetalhe(mov.pessoa_id)"
        >
          <div class="mov-card-header">
            <span class="mov-tipo-tag" :class="mov.tipo">
              {{ mov.tipo === 'entrada' ? 'Entrada' : 'Doação' }}
            </span>
            <span class="mov-nome">{{ mov.pessoa_nome }}</span>
            <span class="mov-date">{{ formatDate(mov.data_movimentacao) }}</span>
          </div>
          <div class="mov-card-footer">
            <span v-if="mov.qtd_roupas > 0" class="item-pill">
              <v-icon size="11">mdi-hanger</v-icon> {{ mov.qtd_roupas }} Roupas
            </span>
            <span v-if="mov.qtd_calcados > 0" class="item-pill">
              <v-icon size="11">mdi-shoe-formal</v-icon> {{ mov.qtd_calcados }} Calçados
            </span>
            <span v-if="mov.qtd_acessorios > 0" class="item-pill">
              <v-icon size="11">mdi-star</v-icon> {{ mov.qtd_acessorios }} Acessórios
            </span>
          </div>
        </div>
      </div>

    </main>

    <!-- ── Dialogs ── -->
    <MovimentacaoFormDialog v-model="movFormOpen" @saved="onMovSalva" />
    <RelatoriosDialog v-model="relatorioOpen" />
    <PessoaFormDialog v-model="pessoaFormOpen" :pessoa="null" @saved="onPessoaSalva" />

    <!-- Filtro personalizado -->
    <v-dialog v-model="customDateOpen" max-width="340" persistent>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(126,184,255,0.3)">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Período personalizado</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="cancelCustomFilter" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <v-card-text class="px-5 pt-4 pb-4">
          <v-text-field v-model="customDateStart" label="Data inicial" type="date" variant="outlined" rounded="lg" density="comfortable" bg-color="#141E28" hide-details class="mb-3" />
          <v-text-field v-model="customDateEnd" label="Data final" type="date" variant="outlined" rounded="lg" density="comfortable" bg-color="#141E28" hide-details />
        </v-card-text>
        <v-card-actions class="px-5 pb-5" style="gap: 8px">
          <v-btn variant="flat" color="error" rounded="lg" class="text-none" @click="cancelCustomFilter">Fechar</v-btn>
          <v-spacer />
          <v-btn color="success" variant="flat" rounded="lg" class="text-none" :disabled="!customDateStart || !customDateEnd" @click="applyCustomFilter">Buscar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Pessoa Detalhe -->
    <v-dialog persistent v-model="pessoaDetalheOpen" max-width="560" scrollable>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(126,184,255,0.3); max-height: 85vh">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Detalhes da Pessoa</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="pessoaDetalheOpen = false" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <v-card-text class="pa-0" style="overflow-y: auto">
          <PessoaDetalhePage v-if="pessoaDetalheOpen" :pessoa-id="pessoaDetalheId" @deleted="pessoaDetalheOpen = false; loadData()" />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Pessoas List -->
    <v-dialog persistent v-model="pessoasListOpen" max-width="580" scrollable>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(126,184,255,0.3); max-height: 80vh">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Pessoas Cadastradas</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="pessoasListOpen = false" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <div class="px-6 py-4">
          <v-text-field v-model="pessoaSearch" placeholder="Buscar por nome..." prepend-inner-icon="mdi-magnify" clearable variant="outlined" rounded="xl" density="comfortable" hide-details bg-color="#141E28" @update:model-value="debouncedPessoaSearch" @click:clear="onPessoaClear" />
        </div>
        <div v-if="loadingPessoas" style="height: 200px; display: flex; justify-content: center; align-items: center">
          <v-progress-circular indeterminate color="primary" size="40" />
        </div>
        <v-card-text v-else class="px-6 pt-0 pb-6" style="overflow-y: auto">
          <div v-if="!buscouPessoas" class="text-center py-8">
            <v-icon size="48" color="grey" class="mb-2">mdi-magnify</v-icon>
            <p class="text-body-2 text-medium-emphasis">Digite um nome para pesquisar</p>
          </div>
          <div v-else-if="pessoasList.length === 0" class="text-center py-8">
            <v-icon size="48" color="grey" class="mb-2">mdi-account-off-outline</v-icon>
            <p class="text-body-2 text-medium-emphasis">Nenhuma pessoa encontrada</p>
          </div>
          <template v-else>
            <v-card v-for="pessoa in pessoasList" :key="pessoa.id" rounded="xl" class="mb-3 pessoa-card" @click="openPessoaDetalhe(pessoa.id)" ripple>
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
                  <v-chip v-if="lastMovByPessoa(pessoa.id)" size="x-small" rounded="lg" :color="lastMovByPessoa(pessoa.id)?.tipo === 'entrada' ? 'success' : 'error'" variant="tonal">
                    {{ lastMovByPessoa(pessoa.id)?.tipo === 'entrada' ? 'Entrada' : 'Doação' }}
                  </v-chip>
                  <span v-if="lastMovByPessoa(pessoa.id)" class="text-caption" style="color: rgba(255,255,255,0.75); font-size: 10px">
                    {{ formatDate(lastMovByPessoa(pessoa.id)?.data_movimentacao) }}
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

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, defineAsyncComponent } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { pessoasApi } from '@/api/pessoas.api'
import { roupasApi } from '@/api/roupas.api'
import { parseLocalDate, formatDate } from '@/utils/date'
import { useDebounce } from '@/composables/useDebounce'
const MovimentacaoFormDialog = defineAsyncComponent(() => import('@/components/MovimentacaoFormDialog.vue'))
const PessoaFormDialog = defineAsyncComponent(() => import('@/components/PessoaFormDialog.vue'))
const PessoaDetalhePage = defineAsyncComponent(() => import('@/pages/roupas/PessoaDetalhePage.vue'))
const RelatoriosDialog = defineAsyncComponent(() => import('@/components/RelatoriosDialog.vue'))

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const router = useRouter()

const loading = ref(false)
const movements = ref([])
const allPessoas = ref([])
const dateFilter = ref('all')

const movFormOpen = ref(false)
const relatorioOpen = ref(false)
const pessoaFormOpen = ref(false)
const pessoasListOpen = ref(false)
const pessoaDetalheOpen = ref(false)
const pessoaDetalheId = ref('')

function openPessoaDetalhe(id) {
  pessoaDetalheId.value = id
  pessoaDetalheOpen.value = true
}

const loadingPessoas = ref(false)
const pessoasList = ref([])
const pessoaSearch = ref('')
const buscouPessoas = ref(false)
const filters = [
  { label: 'Tudo', value: 'all', icon: 'mdi-calendar-blank' },
  { label: 'Este mês', value: 'month', icon: 'mdi-calendar-month' },
  { label: 'Esta semana', value: 'week', icon: 'mdi-calendar-week' },
  { label: 'Hoje', value: 'today', icon: 'mdi-calendar-today' },
  { label: 'Personalizado', value: 'custom', icon: 'mdi-calendar-range' },
]

const customDateOpen = ref(false)
const customDateStart = ref('')
const customDateEnd = ref('')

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
  { label: 'Pessoas cadastradas', value: filteredPessoas.value.length, icon: 'mdi-account-group', color: '#7EB8FF', bg: 'rgba(126,184,255,0.12)' },
  { label: 'Peças doadas', value: stats.value.saidas, icon: 'mdi-hanger', color: '#FF9800', bg: 'rgba(255,152,0,0.12)' },
  { label: 'Movimentações', value: filteredMovements.value.length, icon: 'mdi-swap-horizontal', color: '#4CAF7D', bg: 'rgba(76,175,125,0.12)' },
])

function lastMovByPessoa(pessoaId) {
  return movements.value.find((m) => m.pessoa_id === pessoaId) ?? null
}


function initials(nome) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}

const debouncedLoadPessoas = useDebounce(loadPessoas)

function debouncedPessoaSearch() {
  const termo = (pessoaSearch.value ?? '').trim()
  if (!termo) {
    buscouPessoas.value = false
    pessoasList.value = []
    return
  }
  debouncedLoadPessoas()
}

function onPessoaClear() {
  pessoaSearch.value = ''
  buscouPessoas.value = false
  pessoasList.value = []
}

function onKeyDown(e) {
  const tag = e.target.tagName.toLowerCase()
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
  } catch {
    snackbar.notify('Erro ao carregar dados', 'error')
  } finally {
    loading.value = false
  }
}

async function loadPessoas() {
  const termo = (pessoaSearch.value ?? '').trim()
  if (!termo) return
  loadingPessoas.value = true
  buscouPessoas.value = true
  try {
    const { data } = await pessoasApi.list(termo)
    pessoasList.value = data
  } catch {
    snackbar.notify('Erro ao buscar pessoas', 'error')
  } finally {
    loadingPessoas.value = false
  }
}

watch(pessoasListOpen, (open) => {
  if (open) {
    pessoaSearch.value = ''
    buscouPessoas.value = false
    pessoasList.value = []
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
.app-shell {
  height: 100vh;
  display: flex;
  background: #0F1923;
  overflow: hidden;
}

.sidebar {
  width: 240px;
  flex-shrink: 0;
  background: #141E28;
  border-right: 1px solid rgba(255,255,255,0.06);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-top {
  flex: 1;
  overflow-y: auto;
  padding: 20px 14px 12px;
}

.sidebar-bottom {
  padding: 12px 14px 20px;
  border-top: 1px solid rgba(255,255,255,0.06);
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
  padding: 0 4px;
}

.brand-logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 0 0 1px rgba(126,184,255,0.25);
}

.brand-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.brand-name {
  font-size: 16px;
  font-weight: 700;
  color: white;
  letter-spacing: -0.01em;
}

.sidebar-section-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.3);
  margin-bottom: 8px;
  padding: 0 4px;
}

.sidebar-module-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(126,184,255,0.08);
  border: 1px solid rgba(126,184,255,0.2);
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 600;
  color: rgba(255,255,255,0.9);
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 10px;
  border: none;
  background: transparent;
  color: rgba(255,255,255,0.65);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  width: 100%;
  text-align: left;
}

.nav-item:hover {
  background: rgba(255,255,255,0.06);
  color: white;
}

.nav-item.accent {
  background: rgba(255,152,0,0.1);
  color: #FF9800;
  font-weight: 600;
}

.nav-item.accent:hover {
  background: rgba(255,152,0,0.18);
}

.nav-item.logout { color: rgba(255,255,255,0.5); }
.nav-item.logout:hover {
  background: rgba(255,82,82,0.08);
  color: #ff5252;
}
.logout-svg { width: 18px; height: 18px; fill: currentColor; flex-shrink: 0; }

.nav-icon {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.nav-kbd {
  margin-left: auto;
  font-size: 10px;
  background: rgba(255,255,255,0.08);
  border-radius: 4px;
  padding: 2px 5px;
  color: rgba(255,255,255,0.4);
  font-family: monospace;
}

.filter-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar-list-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: rgba(255,255,255,0.55);
  font-size: 12.5px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  width: 100%;
  text-align: left;
}

.sidebar-list-item:hover,
.sidebar-list-item.active {
  background: rgba(126,184,255,0.1);
  color: #7EB8FF;
}

.main-content {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 36px 40px;
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 28px;
}

.topbar-title {
  font-size: 26px;
  font-weight: 800;
  color: white;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.topbar-sub {
  font-size: 13px;
  color: rgba(255,255,255,0.4);
  margin-top: 4px;
}

.active-filter-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(126,184,255,0.1);
  border: 1px solid rgba(126,184,255,0.3);
  border-radius: 20px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  color: #7EB8FF;
  margin-top: 6px;
}

.pill-close {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  color: rgba(126,184,255,0.6);
  display: flex;
  align-items: center;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin-bottom: 36px;
}

.stat-card {
  background: #1A2535;
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  animation: fadeUp 0.4s ease both;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.3);
}

.stat-card-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-card-body {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 26px;
  font-weight: 800;
  color: white;
  line-height: 1;
  letter-spacing: -0.02em;
}

.stat-label {
  font-size: 12px;
  color: rgba(255,255,255,0.45);
  margin-top: 3px;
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
  color: rgba(255,255,255,0.85);
}

.section-count {
  font-size: 12px;
  color: rgba(255,255,255,0.3);
  background: rgba(255,255,255,0.06);
  border-radius: 20px;
  padding: 2px 10px;
}

.state-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 80px 0;
  flex: 1;
}

.state-empty p {
  font-size: 14px;
  color: rgba(255,255,255,0.3);
}

.btn-ghost {
  background: none;
  border: 1px solid rgba(126,184,255,0.3);
  border-radius: 8px;
  padding: 8px 20px;
  font-size: 13px;
  color: #7EB8FF;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-ghost:hover {
  background: rgba(126,184,255,0.08);
}

.movs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 12px;
}

.mov-card {
  background: #1A2535;
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  animation: fadeUp 0.35s ease both;
  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}

.mov-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 32px rgba(0,0,0,0.35);
}

.mov-card.saida:hover {
  border-color: rgba(255,82,82,0.3);
}

.mov-card.entrada:hover {
  border-color: rgba(76,175,125,0.3);
}

.mov-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px 10px;
  flex-wrap: nowrap;
}

.mov-tipo-tag {
  font-size: 11px;
  font-weight: 700;
  border-radius: 6px;
  padding: 3px 8px;
  flex-shrink: 0;
}

.mov-tipo-tag.entrada {
  color: #7EB8FF;
  background: rgba(126,184,255,0.12);
}

.mov-tipo-tag.saida {
  color: #7EB8FF;
  background: rgba(126,184,255,0.12);
}

.mov-nome {
  font-size: 13px;
  font-weight: 600;
  color: white;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mov-date {
  font-size: 11px;
  color: rgba(255,255,255,0.4);
  flex-shrink: 0;
}

.mov-card-footer {
  padding: 10px 16px 14px;
  border-top: 1px solid rgba(255,255,255,0.05);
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
  background: rgba(76,175,125,0.12);
  border-radius: 6px;
  padding: 3px 9px;
}

.pessoa-card {
  background-color: #1A2535 !important;
  border: 1px solid rgba(126,184,255,0.15) !important;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.pessoa-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0,0,0,0.3) !important;
  border-color: rgba(126,184,255,0.3) !important;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
