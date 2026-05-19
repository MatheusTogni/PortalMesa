<template>
  <div class="desktop-root">

    <!-- ── Header ── -->
    <header class="desktop-header">
      <div style="display: flex; align-items: center; gap: 14px">
        <div class="logo-circle">
          <img src="/logo.jpeg" alt="Mesa" class="logo-img" />
        </div>
        <span class="text-h6 font-weight-bold text-white">Esportes</span>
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

        <!-- Stats -->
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

        <!-- Ações Esportes -->
        <div class="actions-wrapper">
          <p class="section-title">Esportes</p>
          <div class="action-grid">
            <div class="action-card" @click="chamadaOpen = true">
              <div class="action-icon-bg" style="background: rgba(76,175,125,0.18)">
                <v-icon color="#4CAF7D">mdi-clipboard-check-outline</v-icon>
              </div>
              <div>
                <div class="text-body-2 font-weight-bold">Nova Chamada</div>
                <div class="action-desc">Iniciar chamada de aula</div>
              </div>
            </div>
            <div class="action-card" @click="relatorioOpen = true">
              <div class="action-icon-bg" style="background: rgba(62,125,202,0.45)">
                <v-icon color="#FFB74D">mdi-chart-bar</v-icon>
              </div>
              <div>
                <div class="text-body-2 font-weight-bold">Relatório</div>
                <div class="action-desc">Frequência por aluno</div>
              </div>
            </div>
            <div class="action-card" @click="novoEsporteOpen = true">
              <div class="action-icon-bg" style="background: rgba(255,152,0,0.18)">
                <v-icon color="#FF9800">mdi-trophy-outline</v-icon>
              </div>
              <div>
                <div class="text-body-2 font-weight-bold">Novo Esporte</div>
                <div class="action-desc">Cadastrar modalidade</div>
              </div>
            </div>
            <div class="action-card" @click="novoAlunoOpen = true">
              <div class="action-icon-bg" style="background: rgba(62,125,202,0.45)">
                <v-icon color="#FFB74D">mdi-account-plus</v-icon>
              </div>
              <div>
                <div class="text-body-2 font-weight-bold">Novo Aluno</div>
                <div class="action-desc">Cadastrar aluno</div>
              </div>
            </div>
          </div>

          <!-- Esportes list -->
          <p class="section-title">Modalidades</p>
          <div v-if="loading" class="d-flex justify-center py-4">
            <v-progress-circular indeterminate color="warning" size="32" />
          </div>
          <div v-else-if="esportes.length === 0" class="text-center py-4">
            <v-icon size="32" color="grey" class="mb-1">mdi-trophy-outline</v-icon>
            <p class="text-body-2 text-medium-emphasis">Nenhum esporte</p>
          </div>
          <div v-else class="esportes-mini-list">
            <div
              v-for="esporte in esportes"
              :key="esporte.id"
              class="esporte-mini-row"
              :class="{ active: filtroAtividade === esporte.id }"
              @click="toggleFiltroEsporte(esporte.id)"
            >
              <div class="esporte-mini-icon">
                <v-icon size="16" color="#FF9800">mdi-trophy-outline</v-icon>
              </div>
              <div style="flex: 1; min-width: 0">
                <div class="text-body-2 font-weight-semibold text-truncate">{{ esporte.nome }}</div>
                <div v-if="esporte.horario" class="text-caption" style="color: rgba(255,255,255,0.5)">{{ esporte.horario }}</div>
              </div>
              <v-chip size="x-small" rounded="lg" color="warning" variant="tonal" style="flex-shrink: 0">
                {{ esporte.total_alunos }}
              </v-chip>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Panel: Chamadas recentes -->
      <div class="right-panel">
        <div class="d-flex align-center justify-space-between mb-3">
          <p class="section-title mb-0">
            Chamadas Recentes
            <span v-if="filtroAtividade" class="filter-badge">
              {{ esportes.find(e => e.id === filtroAtividade)?.nome }}
              <v-icon size="12" @click.stop="filtroAtividade = ''" style="cursor: pointer; margin-left: 4px">mdi-close</v-icon>
            </span>
          </p>
        </div>

        <div v-if="loadingChamadas" class="d-flex justify-center align-center" style="height: 240px">
          <v-progress-circular indeterminate color="warning" size="48" />
        </div>

        <div v-else-if="chamadasFiltradas.length === 0" class="empty-state">
          <v-icon size="48" color="grey" class="mb-2">mdi-clipboard-text-off-outline</v-icon>
          <p class="text-body-2 text-medium-emphasis">Nenhuma chamada registrada</p>
        </div>

        <div v-else class="chamadas-card">
          <div class="chamadas-list">
            <div
              v-for="(chamada, i) in chamadasFiltradas"
              :key="chamada.id"
              class="chamada-row rounded-xl fade-in"
              :class="{ 'mb-3': i < chamadasFiltradas.length - 1 }"
              :style="{ animationDelay: `${i * 35}ms` }"
              @click="openChamadaDetalhe(chamada)"
            >
              <div style="display: flex; align-items: center; gap: 10px; padding: 12px 12px 8px; flex-wrap: nowrap">
                <v-chip
                  size="x-small"
                  rounded="lg"
                  color="warning"
                  variant="flat"
                  style="flex-shrink: 0; font-weight: 700"
                >
                  {{ chamada.atividade_nome }}
                </v-chip>
                <v-spacer />
                <v-chip variant="tonal" size="x-small" rounded="lg" style="flex-shrink: 0; white-space: nowrap; background-color: #EC6408;">
                  {{ formatDate(chamada.data_aula) }}
                </v-chip>
              </div>
              <v-divider style="opacity: 0.15" />
              <div class="d-flex align-center px-3 pt-2 pb-3" style="gap: 6px">
                <div class="breakdown-chip">
                  <v-icon size="10">mdi-check-circle-outline</v-icon> {{ chamada.total_presentes }} presentes
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Dialogs ── -->
    <ChamadaDialog v-model="chamadaOpen" @saved="onChamadaSalva" />
    <RelatorioEsportesDialog v-model="relatorioOpen" />
    <EsporteFormDialog v-model="novoEsporteOpen" :modulo="moduloAtual" @saved="onEsporteSalvo" />
    <AlunoFormDialog v-model="novoAlunoOpen" modulo="esportes" @saved="onAlunoSalvo" />

    <!-- Chamada detalhe -->
    <v-dialog persistent v-model="chamadaDetalheOpen" max-width="480" scrollable>
      <v-card rounded="xl" style="background-color: #3B4855; border: 2px solid #FF9800; max-height: 80vh">
        <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Detalhes da Chamada</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="chamadaDetalheOpen = false" style="margin-right: -8px" />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-5" style="overflow-y: auto">
          <div v-if="chamadaDetalhes">
            <div class="d-flex align-center mb-3" style="gap: 8px">
              <v-icon size="18" color="#FFB74D">mdi-trophy-outline</v-icon>
              <span class="text-body-2 font-weight-bold">{{ chamadaDetalhes.atividade_nome }}</span>
            </div>
            <div class="d-flex align-center mb-4" style="gap: 8px">
              <v-icon size="18" color="#FFB74D">mdi-calendar</v-icon>
              <span class="text-body-2">{{ formatDate(chamadaDetalhes.data_aula) }}</span>
            </div>

            <div class="text-body-2 font-weight-bold mb-3" style="color: rgba(255,255,255,0.85)">
              Frequência ({{ chamadaDetalhes.frequencias?.filter(f => f.presente).length ?? 0 }}/{{ chamadaDetalhes.frequencias?.length ?? 0 }})
            </div>

            <div v-if="loadingDetalhe" class="d-flex justify-center py-4">
              <v-progress-circular indeterminate color="warning" size="32" />
            </div>
            <div v-else class="freq-detalhe-list">
              <div
                v-for="freq in chamadaDetalhes.frequencias"
                :key="freq.aluno_id"
                class="freq-detalhe-row"
                :class="{ presente: freq.presente }"
              >
                <v-avatar size="30" rounded="lg" style="flex-shrink: 0; background: linear-gradient(135deg, #FF9800, #E65100)">
                  <span class="text-white font-weight-bold" style="font-size: 10px">{{ initials(freq.aluno_nome) }}</span>
                </v-avatar>
                <span class="text-body-2 text-truncate" style="flex: 1">{{ freq.aluno_nome }}</span>
                <v-chip
                  size="x-small"
                  :color="freq.presente ? 'success' : 'error'"
                  variant="flat"
                  rounded="lg"
                  style="flex-shrink: 0; font-weight: 700; font-size: 10px"
                >
                  {{ freq.presente ? 'Presente' : 'Faltou' }}
                </v-chip>
              </div>
            </div>
          </div>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4">
          <v-btn variant="flat" color="error" @click="chamadaDetalheOpen = false" class="flex-grow-1 text-none" rounded="lg">
            Fechar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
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

const moduloAtual = computed<'esportes' | 'artes'>(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return user.modulo ?? 'esportes'
})

const loading = ref(false)
const loadingChamadas = ref(false)
const loadingDetalhe = ref(false)
const esportes = ref<Atividade[]>([])
const alunos = ref<Aluno[]>([])
const chamadas = ref<Chamada[]>([])
const filtroAtividade = ref<string>('')

const chamadaOpen = ref(false)
const relatorioOpen = ref(false)
const novoEsporteOpen = ref(false)
const novoAlunoOpen = ref(false)
const chamadaDetalheOpen = ref(false)
const chamadaDetalhes = ref<ChamadaDetalhes | null>(null)

const chamadasFiltradas = computed(() => {
  if (!filtroAtividade.value) return chamadas.value
  return chamadas.value.filter((c) => c.atividade_id === filtroAtividade.value)
})

const statCards = computed(() => [
  { label: 'Esportes', value: esportes.value.length, icon: 'mdi-trophy-outline', iconColor: '#FF9800', iconClass: 'icon-warning' },
  { label: 'Alunos', value: alunos.value.length, icon: 'mdi-account-group', iconColor: '#FFB74D', iconClass: 'icon-warning' },
  { label: 'Chamadas', value: chamadas.value.length, icon: 'mdi-clipboard-check-outline', iconColor: '#4CAF7D', iconClass: 'icon-success' },
  {
    label: 'Presença média',
    value: chamadas.value.length
      ? `${Math.round(chamadas.value.reduce((s, c) => s + (c.total_presentes ?? 0), 0) / chamadas.value.length)}`
      : '0',
    icon: 'mdi-chart-bar',
    iconColor: '#FFB74D',
    iconClass: 'icon-warning',
  },
])

function toggleFiltroEsporte(id: string) {
  filtroAtividade.value = filtroAtividade.value === id ? '' : id
}

async function loadData() {
  loading.value = true
  loadingChamadas.value = true
  try {
    const [espRes, aluRes, chamRes] = await Promise.all([
      atividadesApi.listAtividades(),
      atividadesApi.listAlunos(),
      atividadesApi.listChamadas(),
    ])
    esportes.value = espRes.data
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

function onEsporteSalvo() {
  snackbar.notify('Esporte salvo!', 'success')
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
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  background-color: #47535F;
  border: 2px solid #FF9800;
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

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 16px;
}

.stat-card {
  background-color: #525F6D;
  border: 2px solid #FF9800;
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

.stat-card:hover { transform: translateY(-2px); }

.stat-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.icon-warning { background: rgba(62, 125, 202, 0.45); }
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

.section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 12px;
}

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
  border: 2px solid #FF9800;
  border-radius: 14px;
  padding: 18px 16px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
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

.esportes-mini-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
  max-height: 200px;
}

.esporte-mini-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 10px;
  background: #525F6D;
  border: 1.5px solid rgba(255,255,255,0.06);
  cursor: pointer;
  transition: all 0.15s ease;
}

.esporte-mini-row:hover,
.esporte-mini-row.active {
  border-color: #FFB74D;
  background: rgba(62,125,202,0.15);
}

.esporte-mini-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(255,152,0,0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.filter-badge {
  display: inline-flex;
  align-items: center;
  background: rgba(62,125,202,0.2);
  border: 1px solid #FFB74D;
  border-radius: 20px;
  padding: 2px 8px;
  font-size: 11px;
  color: #FFB74D;
  margin-left: 8px;
  text-transform: none;
  letter-spacing: 0;
}

.chamadas-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #47535F;
  border: 2px solid #FF9800;
  border-radius: 16px;
  overflow: hidden;
  padding: 16px;
  min-height: 0;
}

.chamadas-list {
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
  border: 2px solid #FF9800;
  border-radius: 16px;
}

.chamada-row {
  cursor: pointer;
  transition: filter 0.15s ease;
  animation: fadeSlideUp 0.3s ease both;
  background: rgba(62,125,202,0.1);
  border: 1.5px solid rgba(62,125,202,0.3);
}

.chamada-row:hover { filter: brightness(1.12); }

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
}

.freq-detalhe-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.freq-detalhe-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 10px;
  background: #47535F;
  border: 1.5px solid rgba(255,255,255,0.08);
}

.freq-detalhe-row.presente {
  border-color: rgba(76,175,125,0.35);
  background: rgba(48,80,57,0.3);
}

@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
