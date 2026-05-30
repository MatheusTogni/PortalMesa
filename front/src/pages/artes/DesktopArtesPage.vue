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
          <v-icon size="16" color="#CE93D8">mdi-palette-outline</v-icon>
          <span>Técnicas de Artes</span>
        </div>

        <div class="sidebar-section-label" style="margin-top: 28px">Ações</div>
        <nav class="sidebar-nav">
          <button class="nav-item accent" @click="chamadaOpen = true">
            <div class="nav-icon" style="background: rgba(76,175,125,0.2)">
              <v-icon size="18" color="#4CAF7D">mdi-clipboard-check-outline</v-icon>
            </div>
            <span>Nova Chamada</span>
          </button>
          <button class="nav-item" @click="relatorioOpen = true">
            <div class="nav-icon" style="background: rgba(206,147,216,0.15)">
              <v-icon size="18" color="#CE93D8">mdi-chart-bar</v-icon>
            </div>
            <span>Relatório</span>
          </button>
          <button class="nav-item" @click="novaArteOpen = true">
            <div class="nav-icon" style="background: rgba(206,147,216,0.15)">
              <v-icon size="18" color="#CE93D8">mdi-palette-outline</v-icon>
            </div>
            <span>Nova Arte</span>
          </button>
          <button class="nav-item" @click="novoAlunoOpen = true">
            <div class="nav-icon" style="background: rgba(206,147,216,0.15)">
              <v-icon size="18" color="#CE93D8">mdi-account-plus</v-icon>
            </div>
            <span>Novo Aluno</span>
          </button>
        </nav>

        <div class="sidebar-section-label" style="margin-top: 28px">Técnicas</div>
        <div v-if="loading" class="d-flex justify-center py-3">
          <v-progress-circular indeterminate color="#CE93D8" size="24" />
        </div>
        <div v-else-if="artes.length === 0" class="sidebar-empty">
          Nenhuma técnica cadastrada
        </div>
        <div v-else class="sidebar-list">
          <button
            v-for="arte in artes"
            :key="arte.id"
            class="sidebar-list-item"
            :class="{ active: filtroAtividade === arte.id }"
            @click="toggleFiltroArte(arte.id)"
          >
            <v-icon size="14" color="#CE93D8">mdi-palette-outline</v-icon>
            <span class="text-truncate">{{ arte.nome }}</span>
            <span class="list-badge">{{ arte.total_alunos }}</span>
          </button>
        </div>
      </div>

      <div class="sidebar-bottom">
        <button class="nav-item logout" @click="handleLogout">
          <v-icon size="18" color="rgba(255,255,255,0.5)">mdi-logout</v-icon>
          <span>Sair</span>
        </button>
      </div>
    </aside>

    <!-- ── Main ── -->
    <main class="main-content">

      <!-- Top bar -->
      <div class="topbar">
        <div>
          <h1 class="topbar-title">Técnicas de Artes</h1>
          <p class="topbar-sub">Gerencie chamadas, alunos e técnicas</p>
        </div>
        <div v-if="filtroAtividade" class="active-filter-pill">
          <v-icon size="13" color="#CE93D8">mdi-palette-outline</v-icon>
          {{ artes.find(e => e.id === filtroAtividade)?.nome }}
          <button @click="filtroAtividade = ''" class="pill-close">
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
            <v-icon size="22" :style="{ color: card.color }">{{ card.icon }}</v-icon>
          </div>
          <div class="stat-card-body">
            <span class="stat-value">{{ loading ? '–' : card.value }}</span>
            <span class="stat-label">{{ card.label }}</span>
          </div>
        </div>
      </div>

      <!-- Chamadas section -->
      <div class="section-header">
        <h2 class="section-title">Chamadas Recentes</h2>
        <span class="section-count">{{ chamadasFiltradas.length }} registro{{ chamadasFiltradas.length !== 1 ? 's' : '' }}</span>
      </div>

      <div v-if="loadingChamadas" class="state-center">
        <v-progress-circular indeterminate color="#CE93D8" size="44" />
      </div>

      <div v-else-if="chamadasFiltradas.length === 0" class="state-center state-empty">
        <v-icon size="52" color="rgba(255,255,255,0.15)">mdi-clipboard-text-off-outline</v-icon>
        <p>Nenhuma chamada registrada</p>
        <button class="btn-ghost" @click="chamadaOpen = true">Registrar chamada</button>
      </div>

      <div v-else class="chamadas-grid">
        <div
          v-for="(chamada, i) in chamadasFiltradas"
          :key="chamada.id"
          class="chamada-card"
          :style="{ animationDelay: `${i * 30}ms` }"
          @click="openChamadaDetalhe(chamada)"
        >
          <div class="chamada-card-header">
            <span class="chamada-tag">{{ chamada.atividade_nome }}</span>
            <span class="chamada-date">{{ formatDate(chamada.data_aula) }}</span>
          </div>
          <div class="chamada-card-footer">
            <span class="presentes-pill">
              <v-icon size="12">mdi-check-circle</v-icon>
              {{ chamada.total_presentes }} presentes
            </span>
          </div>
        </div>
      </div>

    </main>

    <!-- ── Dialogs ── -->
    <ChamadaDialog v-model="chamadaOpen" modulo="artes" @saved="onChamadaSalva" />
    <RelatorioEsportesDialog v-model="relatorioOpen" modulo-inicial="artes" />
    <EsporteFormDialog v-model="novaArteOpen" modulo="artes" @saved="onArteSalva" />
    <AlunoFormDialog v-model="novoAlunoOpen" modulo="artes" @saved="onAlunoSalvo" />

    <!-- Chamada detalhe -->
    <v-dialog persistent v-model="chamadaDetalheOpen" max-width="480" scrollable>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(206,147,216,0.3); max-height: 80vh">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Detalhes da Chamada</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="chamadaDetalheOpen = false" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <v-card-text class="pa-5" style="overflow-y: auto">
          <div v-if="chamadaDetalhes">
            <div class="d-flex align-center mb-2" style="gap: 8px">
              <v-icon size="16" color="#CE93D8">mdi-palette-outline</v-icon>
              <span class="text-body-2 font-weight-bold">{{ chamadaDetalhes.atividade_nome }}</span>
            </div>
            <div class="d-flex align-center mb-4" style="gap: 8px">
              <v-icon size="16" color="rgba(255,255,255,0.4)">mdi-calendar</v-icon>
              <span class="text-body-2 text-medium-emphasis">{{ formatDate(chamadaDetalhes.data_aula) }}</span>
            </div>
            <div class="text-caption font-weight-bold mb-3" style="color: rgba(255,255,255,0.5); text-transform: uppercase; letter-spacing: 0.08em">
              Frequência ({{ chamadaDetalhes.frequencias?.filter(f => f.presente).length ?? 0 }}/{{ chamadaDetalhes.frequencias?.length ?? 0 }})
            </div>
            <div v-if="loadingDetalhe" class="d-flex justify-center py-4">
              <v-progress-circular indeterminate color="#CE93D8" size="28" />
            </div>
            <div v-else class="freq-list">
              <div
                v-for="freq in chamadaDetalhes.frequencias"
                :key="freq.aluno_id"
                class="freq-row"
                :class="{ presente: freq.presente }"
              >
                <v-avatar size="28" rounded="lg" style="flex-shrink: 0; background: linear-gradient(135deg, #9C27B0, #4A148C)">
                  <span class="text-white" style="font-size: 9px; font-weight: 700">{{ initials(freq.aluno_nome) }}</span>
                </v-avatar>
                <span class="text-body-2 text-truncate" style="flex: 1">{{ freq.aluno_nome }}</span>
                <v-chip size="x-small" :color="freq.presente ? 'success' : 'error'" variant="flat" rounded="lg" style="font-weight: 700; font-size: 10px">
                  {{ freq.presente ? 'Presente' : 'Faltou' }}
                </v-chip>
              </div>
            </div>
          </div>
        </v-card-text>
        <v-divider style="opacity: 0.1" />
        <v-card-actions class="pa-4">
          <v-btn variant="flat" color="error" @click="chamadaDetalheOpen = false" class="flex-grow-1 text-none" rounded="lg">Fechar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { atividadesApi, type Atividade, type Aluno, type Chamada, type ChamadaDetalhes } from '@/api/atividades.api'
import ChamadaDialog from '@/components/ChamadaDialog.vue'
import RelatorioEsportesDialog from '@/components/RelatorioEsportesDialog.vue'
import EsporteFormDialog from '@/components/EsporteFormDialog.vue'
import AlunoFormDialog from '@/components/AlunoFormDialog.vue'

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const router = useRouter()

const loading = ref(false)
const loadingChamadas = ref(false)
const loadingDetalhe = ref(false)
const artes = ref<Atividade[]>([])
const alunos = ref<Aluno[]>([])
const chamadas = ref<Chamada[]>([])
const filtroAtividade = ref<string>('')

const chamadaOpen = ref(false)
const relatorioOpen = ref(false)
const novaArteOpen = ref(false)
const novoAlunoOpen = ref(false)
const chamadaDetalheOpen = ref(false)
const chamadaDetalhes = ref<ChamadaDetalhes | null>(null)

const chamadasFiltradas = computed(() => {
  if (!filtroAtividade.value) return chamadas.value
  return chamadas.value.filter((c) => c.atividade_id === filtroAtividade.value)
})

const statCards = computed(() => [
  { label: 'Técnicas', value: artes.value.length, icon: 'mdi-palette-outline', color: '#CE93D8', bg: 'rgba(206,147,216,0.12)' },
  { label: 'Alunos', value: alunos.value.length, icon: 'mdi-account-group', color: '#7EB8FF', bg: 'rgba(126,184,255,0.12)' },
  { label: 'Chamadas', value: chamadas.value.length, icon: 'mdi-clipboard-check-outline', color: '#4CAF7D', bg: 'rgba(76,175,125,0.12)' },
  { label: 'Presença média', value: chamadas.value.length ? `${Math.round(chamadas.value.reduce((s, c) => s + (c.total_presentes ?? 0), 0) / chamadas.value.length)}` : '0', icon: 'mdi-chart-bar', color: '#FFB74D', bg: 'rgba(255,183,77,0.12)' },
])

function toggleFiltroArte(id: string) {
  filtroAtividade.value = filtroAtividade.value === id ? '' : id
}

async function loadData() {
  loading.value = true
  loadingChamadas.value = true
  try {
    const [artRes, aluRes, chamRes] = await Promise.all([
      atividadesApi.listAtividades('artes'),
      atividadesApi.listAlunos(),
      atividadesApi.listChamadas(undefined, 'artes'),
    ])
    artes.value = artRes.data
    alunos.value = aluRes.data
    chamadas.value = chamRes.data
  } finally {
    loading.value = false
    loadingChamadas.value = false
  }
}

async function openChamadaDetalhe(chamada: Chamada) {
  chamadaDetalhes.value = chamada as ChamadaDetalhes
  chamadaDetalheOpen.value = true
  loadingDetalhe.value = true
  try {
    const { data } = await atividadesApi.getChamada(chamada.id)
    chamadaDetalhes.value = data
  } finally {
    loadingDetalhe.value = false
  }
}

function formatDate(str: string) {
  if (!str) return ''
  const [y, m, d] = str.split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function initials(nome: string) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}

function onKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement).tagName.toLowerCase()
  if (['input', 'textarea', 'select'].includes(tag)) return
  if (e.key === 'c' || e.key === 'C') chamadaOpen.value = true
}

onMounted(() => {
  loadData()
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
})

function onChamadaSalva() {
  snackbar.notify('Chamada registrada!', 'success')
  loadData()
}

function onArteSalva() {
  snackbar.notify('Arte salva!', 'success')
  loadData()
}

function onAlunoSalvo() {
  snackbar.notify('Aluno cadastrado!', 'success')
  loadData()
}

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
/* ── Shell ── */
.app-shell {
  height: 100vh;
  display: flex;
  background: #0F1923;
  overflow: hidden;
  font-family: inherit;
}

/* ── Sidebar ── */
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
  box-shadow: 0 0 0 1px rgba(206,147,216,0.25);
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
  background: rgba(206,147,216,0.08);
  border: 1px solid rgba(206,147,216,0.2);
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
  background: rgba(76,175,125,0.1);
  color: #4CAF7D;
  font-weight: 600;
}

.nav-item.accent:hover {
  background: rgba(76,175,125,0.18);
}

.nav-item.logout:hover {
  background: rgba(255,82,82,0.08);
  color: #ff5252;
}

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

.sidebar-empty {
  font-size: 12px;
  color: rgba(255,255,255,0.3);
  padding: 4px 4px 8px;
}

.sidebar-list {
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
  background: rgba(206,147,216,0.1);
  color: #CE93D8;
}

.list-badge {
  margin-left: auto;
  font-size: 10px;
  font-weight: 700;
  background: rgba(206,147,216,0.15);
  color: #CE93D8;
  border-radius: 20px;
  padding: 1px 7px;
}

/* ── Main ── */
.main-content {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 36px 40px;
  display: flex;
  flex-direction: column;
}

/* Topbar */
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
  background: rgba(206,147,216,0.1);
  border: 1px solid rgba(206,147,216,0.3);
  border-radius: 20px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  color: #CE93D8;
  margin-top: 6px;
}

.pill-close {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  color: rgba(206,147,216,0.6);
  display: flex;
  align-items: center;
}

/* Stats */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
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

/* Section header */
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

/* State */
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
  border: 1px solid rgba(206,147,216,0.3);
  border-radius: 8px;
  padding: 8px 20px;
  font-size: 13px;
  color: #CE93D8;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-ghost:hover {
  background: rgba(206,147,216,0.08);
}

/* Chamadas grid */
.chamadas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

.chamada-card {
  background: #1A2535;
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  animation: fadeUp 0.35s ease both;
  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}

.chamada-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 32px rgba(0,0,0,0.35);
  border-color: rgba(206,147,216,0.3);
}

.chamada-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 10px;
}

.chamada-tag {
  font-size: 13px;
  font-weight: 700;
  color: #CE93D8;
  background: rgba(206,147,216,0.1);
  border-radius: 6px;
  padding: 3px 10px;
}

.chamada-date {
  font-size: 11px;
  color: rgba(255,255,255,0.4);
}

.chamada-card-footer {
  padding: 10px 16px 14px;
  border-top: 1px solid rgba(255,255,255,0.05);
  display: flex;
  gap: 6px;
}

.presentes-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  color: #4CAF7D;
  background: rgba(76,175,125,0.1);
  border-radius: 8px;
  padding: 4px 10px;
}

/* Freq detalhe */
.freq-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.freq-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(255,255,255,0.04);
}

.freq-row.presente {
  background: rgba(76,175,125,0.08);
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
