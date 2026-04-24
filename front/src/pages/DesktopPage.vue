<template>
  <div class="desktop-root">

    <!-- ── Header ── -->
    <header class="desktop-header">
      <div class="d-flex align-center" style="gap: 14px">
        <div class="logo-circle">
          <v-icon size="26" color="white">mdi-hand-heart</v-icon>
        </div>
        <div>
          <div class="text-h6 font-weight-bold text-white" style="line-height: 1.2">Redime</div>
          <div style="font-size: 11px; color: rgba(255,255,255,0.45)">Sistema de Doação de Roupas</div>
        </div>
      </div>
      <v-btn variant="tonal" color="white" @click="handleLogout" prepend-icon="mdi-logout" class="text-none" rounded="lg">
        Sair
      </v-btn>
    </header>

    <!-- ── Body ── -->
    <div class="desktop-body">

      <!-- Left Panel -->
      <div class="left-panel">

        <!-- Stats 2x2 -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon icon-primary">
              <v-icon size="20" color="primary">mdi-account-group</v-icon>
            </div>
            <span class="stat-number">{{ loading ? '–' : totalPessoas }}</span>
            <span class="stat-label">Pessoas</span>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-success">
              <v-icon size="20" color="success">mdi-arrow-down-circle</v-icon>
            </div>
            <span class="stat-number">{{ loading ? '–' : stats.entradas }}</span>
            <span class="stat-label">Entradas</span>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-warning">
              <v-icon size="20" color="warning">mdi-arrow-up-circle</v-icon>
            </div>
            <span class="stat-number">{{ loading ? '–' : stats.saidas }}</span>
            <span class="stat-label">Saídas</span>
          </div>
          <div class="stat-card">
            <div class="stat-icon icon-primary">
              <v-icon size="20" color="primary">mdi-hanger</v-icon>
            </div>
            <span class="stat-number">{{ loading ? '–' : stats.totalItens }}</span>
            <span class="stat-label">Total Itens</span>
          </div>
        </div>

        <!-- Roupas -->
        <p class="section-title">Roupas</p>
        <div class="action-grid">
          <div class="action-card" @click="openMov('entrada')">
            <div class="action-icon-bg" style="background: rgba(76,175,125,0.2)">
              <v-icon size="28" color="#4CAF7D">mdi-arrow-down-circle</v-icon>
            </div>
            <div class="text-subtitle-2 font-weight-bold mt-3">Entrada</div>
            <div class="text-caption text-medium-emphasis mt-1">Registrar entrada de roupas</div>
          </div>
          <div class="action-card" @click="openMov('saida')">
            <div class="action-icon-bg" style="background: rgba(255,152,0,0.18)">
              <v-icon size="28" color="#FF9800">mdi-arrow-up-circle</v-icon>
            </div>
            <div class="text-subtitle-2 font-weight-bold mt-3">Saída</div>
            <div class="text-caption text-medium-emphasis mt-1">Registrar saída de roupas</div>
          </div>
        </div>

        <!-- Pessoas -->
        <p class="section-title">Pessoas</p>
        <div class="action-grid">
          <div class="action-card" @click="pessoaFormOpen = true">
            <div class="action-icon-bg" style="background: rgba(76,175,125,0.2)">
              <v-icon size="28" color="#4CAF7D">mdi-account-plus</v-icon>
            </div>
            <div class="text-subtitle-2 font-weight-bold mt-3">Cadastrar</div>
            <div class="text-caption text-medium-emphasis mt-1">Adicionar nova pessoa</div>
          </div>
          <div class="action-card" @click="pessoasListOpen = true">
            <div class="action-icon-bg" style="background: rgba(76,175,125,0.2)">
              <v-icon size="28" color="#4CAF7D">mdi-account-group</v-icon>
            </div>
            <div class="text-subtitle-2 font-weight-bold mt-3">Ver Lista</div>
            <div class="text-caption text-medium-emphasis mt-1">Pessoas cadastradas</div>
          </div>
        </div>

      </div>

      <!-- Right Panel: Movimentações -->
      <div class="right-panel">
        <p class="section-title">Movimentações Recentes</p>

        <div v-if="loading" class="d-flex justify-center align-center" style="height: 240px">
          <v-progress-circular indeterminate color="primary" size="48" />
        </div>

        <div v-else-if="movements.length === 0" class="empty-state">
          <v-icon size="48" color="grey" class="mb-2">mdi-inbox-outline</v-icon>
          <p class="text-body-2 text-medium-emphasis">Nenhuma movimentação registrada ainda</p>
        </div>

        <div v-else class="movements-list">
          <div
            v-for="(mov, i) in movements"
            :key="mov.id"
            class="mov-row rounded-xl"
            :class="{ 'mb-3': i < movements.length - 1 }"
            :style="{
              border: mov.tipo === 'entrada' ? '1.5px solid rgba(76,175,125,0.4)' : '1.5px solid rgba(255,82,82,0.4)',
              background: mov.tipo === 'entrada' ? 'rgba(48,80,57,0.3)' : 'rgba(120,20,20,0.3)'
            }"
            @click="router.push(`/pessoas/${mov.pessoa_id}`)"
          >
            <div style="display: flex; align-items: center; gap: 10px; padding: 12px 12px 8px; flex-wrap: nowrap">
              <v-avatar :color="mov.tipo === 'entrada' ? 'success' : 'error'" size="36" rounded="lg" style="flex-shrink: 0">
                <v-icon color="white" size="18">
                  {{ mov.tipo === 'entrada' ? 'mdi-arrow-down-circle' : 'mdi-arrow-up-circle' }}
                </v-icon>
              </v-avatar>
              <span class="text-body-2 font-weight-bold text-white text-truncate" style="flex: 1; min-width: 0">
                {{ mov.pessoa_nome }}
              </span>
              <v-chip variant="tonal" size="x-small" rounded="lg" style="flex-shrink: 0; white-space: nowrap; background-color: #EC6408;">
                {{ formatDate(mov.data_movimentacao) }}
              </v-chip>
            </div>
            <v-divider style="opacity: 0.15" />
            <div class="d-flex align-center px-3 py-2" style="gap: 20px; flex-wrap: wrap">
              <div v-if="mov.qtd_roupas > 0" class="breakdown-chip">
                <v-icon size="10">mdi-hanger</v-icon> {{ mov.qtd_roupas }} Roupas
              </div>
              <div v-if="mov.qtd_calcados > 0" class="breakdown-chip">
                <v-icon size="10">mdi-shoe-formal</v-icon> {{ mov.qtd_calcados }} Calçados
              </div>
              <div v-if="mov.qtd_acessorios > 0" class="breakdown-chip">
                <v-icon size="10">mdi-star</v-icon> {{ mov.qtd_acessorios }} Acessórios
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- ── Dialogs ── -->
    <MovimentacaoFormDialog
      v-model="movFormOpen"
      :tipo-inicial="tipoSelecionado"
      @saved="onMovSalva"
    />
    <PessoaFormDialog
      v-model="pessoaFormOpen"
      :pessoa="null"
      @saved="onPessoaSalva"
    />

    <!-- People List Dialog -->
    <v-dialog v-model="pessoasListOpen" max-width="580" scrollable>
      <v-card rounded="xl" style="background-color: #2E3539; border: 2px solid #305039; max-height: 80vh">
        <v-card-title class="pa-4 pb-3" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Pessoas Cadastradas</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="pessoasListOpen = false" style="margin-right: -8px" />
        </v-card-title>
        <v-divider />
        <div class="pa-4 pb-2">
          <v-text-field
            v-model="pessoaSearch"
            placeholder="Buscar por nome..."
            prepend-inner-icon="mdi-magnify"
            clearable
            variant="outlined"
            rounded="xl"
            density="comfortable"
            hide-details
            bg-color="#3A4147"
            @update:model-value="debouncedPessoaSearch"
            @click:clear="onPessoaClear"
          />
        </div>
        <v-card-text class="pa-4 pt-2" style="overflow-y: auto">
          <div v-if="loadingPessoas" class="d-flex justify-center py-8">
            <v-progress-circular indeterminate color="primary" size="40" />
          </div>
          <div v-else-if="pessoasList.length === 0" class="text-center py-8">
            <v-icon size="48" color="grey" class="mb-2">mdi-account-off-outline</v-icon>
            <p class="text-body-2 text-medium-emphasis">Nenhuma pessoa encontrada</p>
          </div>
          <template v-else>
            <v-card
              v-for="pessoa in pessoasList"
              :key="pessoa.id"
              rounded="xl"
              class="mb-3 pessoa-card"
              :to="`/pessoas/${pessoa.id}`"
              @click="pessoasListOpen = false"
              ripple
            >
              <div style="display: flex; align-items: center; gap: 12px; padding: 16px; flex-wrap: nowrap">
                <v-avatar size="44" rounded="lg" style="flex-shrink: 0; background: linear-gradient(135deg, #305039, #4B5459)">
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
                <v-icon size="20" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
              </div>
            </v-card>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>

  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { pessoasApi, type Pessoa } from '@/api/pessoas.api'
import { roupasApi, type Movimentacao } from '@/api/roupas.api'
import MovimentacaoFormDialog from '@/components/MovimentacaoFormDialog.vue'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const router = useRouter()

const loading = ref(false)
const movements = ref<Movimentacao[]>([])
const totalPessoas = ref(0)

const movFormOpen = ref(false)
const tipoSelecionado = ref<'entrada' | 'saida'>('entrada')
const pessoaFormOpen = ref(false)
const pessoasListOpen = ref(false)

const loadingPessoas = ref(false)
const pessoasList = ref<Pessoa[]>([])
const pessoaSearch = ref('')
let searchTimer: ReturnType<typeof setTimeout>

const stats = computed(() => ({
  entradas: movements.value.filter((m) => m.tipo === 'entrada').length,
  saidas: movements.value.filter((m) => m.tipo === 'saida').length,
  totalItens: movements.value.reduce((s, m) => s + m.qtd_roupas + m.qtd_calcados + m.qtd_acessorios, 0),
}))

function openMov(tipo: 'entrada' | 'saida') {
  tipoSelecionado.value = tipo
  movFormOpen.value = true
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function initials(nome: string) {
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

async function loadData() {
  loading.value = true
  try {
    const [movsRes, pessoasRes] = await Promise.all([roupasApi.list(), pessoasApi.list()])
    movements.value = movsRes.data
    totalPessoas.value = pessoasRes.data.length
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

onMounted(loadData)
</script>

<style scoped>
.desktop-root {
  min-height: 100vh;
  background-color: #2E3539;
  display: flex;
  flex-direction: column;
}

.desktop-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 48px;
  background-color: #252C30;
  border-bottom: 1px solid rgba(48, 80, 57, 0.6);
  position: sticky;
  top: 0;
  z-index: 10;
}

.logo-circle {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #305039, #4B5459);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px rgba(48, 80, 57, 0.5);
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
}

.left-panel {
  width: 440px;
  flex-shrink: 0;
}

.right-panel {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 32px;
}

.stat-card {
  background-color: #3A4147;
  border: 2px solid #305039;
  border-radius: 16px;
  padding: 22px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  transition: transform 0.15s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}

.icon-primary { background: rgba(48, 80, 57, 0.35); }
.icon-success { background: rgba(76, 175, 125, 0.18); }
.icon-warning { background: rgba(255, 179, 0, 0.18); }

.stat-number {
  font-size: 34px;
  font-weight: 700;
  color: white;
  line-height: 1;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

/* Section title */
.section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 12px;
}

/* Action cards */
.action-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 32px;
}

.action-card {
  background-color: #3A4147;
  border: 2px solid #305039;
  border-radius: 16px;
  padding: 20px 18px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.action-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 28px rgba(48, 80, 57, 0.35);
}

.action-icon-bg {
  width: 54px;
  height: 54px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Movements */
.movements-list {
  flex: 1;
  overflow-y: auto;
  padding-right: 2px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 72px 32px;
  background-color: #3A4147;
  border: 2px solid #305039;
  border-radius: 16px;
}

.mov-row {
  cursor: pointer;
  transition: filter 0.15s ease;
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
}

/* People list dialog */
.pessoa-card {
  background-color: #3A4147 !important;
  border: 2px solid #305039 !important;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.pessoa-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(48, 80, 57, 0.3) !important;
}
</style>
