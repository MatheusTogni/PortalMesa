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
        <div class="sidebar-module-badge" :style="{ background: `rgba(${cfg.corRgb},0.08)`, border: `1px solid rgba(${cfg.corRgb},0.2)` }">
          <v-icon size="16" :color="cfg.cor">{{ cfg.icone }}</v-icon>
          <span>{{ cfg.label }}</span>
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
            <div class="nav-icon" :style="{ background: `rgba(${cfg.corRgb},0.15)` }">
              <v-icon size="18" :color="cfg.cor">mdi-chart-bar</v-icon>
            </div>
            <span>Relatório</span>
          </button>
          <button class="nav-item" @click="novaAtividadeOpen = true">
            <div class="nav-icon" :style="{ background: `rgba(${cfg.corRgb},0.15)` }">
              <v-icon size="18" :color="cfg.cor">{{ cfg.icone }}</v-icon>
            </div>
            <span>{{ cfg.novaAtividadeLabel }}</span>
          </button>
          <button class="nav-item" @click="novoAlunoOpen = true">
            <div class="nav-icon" :style="{ background: `rgba(${cfg.corRgb},0.15)` }">
              <v-icon size="18" :color="cfg.cor">mdi-account-plus</v-icon>
            </div>
            <span>Novo Aluno</span>
          </button>
          <button class="nav-item" @click="alunosListOpen = true">
            <div class="nav-icon" :style="{ background: `rgba(${cfg.corRgb},0.15)` }">
              <v-icon size="18" :color="cfg.cor">mdi-account-group</v-icon>
            </div>
            <span>Ver Alunos</span>
          </button>
          <button class="nav-item" @click="atividadesListOpen = true">
            <div class="nav-icon" :style="{ background: `rgba(${cfg.corRgb},0.15)` }">
              <v-icon size="18" :color="cfg.cor">{{ cfg.icone }}</v-icon>
            </div>
            <span>Ver {{ cfg.labelAtividades }}</span>
          </button>
        </nav>

        <div class="sidebar-section-label" style="margin-top: 28px">{{ cfg.labelAtividades }}</div>
        <div v-if="loading" class="d-flex justify-center py-3">
          <v-progress-circular indeterminate :color="cfg.cor" size="24" />
        </div>
        <div v-else-if="atividades.length === 0" class="sidebar-empty">
          Nenhuma {{ cfg.labelAtividade.toLowerCase() }} cadastrada
        </div>
        <div v-else class="sidebar-list">
          <button
            v-for="atividade in atividades"
            :key="atividade.id"
            class="sidebar-list-item"
            :class="{ active: filtroAtividade === atividade.id }"
            @click="toggleFiltro(atividade.id)"
          >
            <v-icon size="14" :color="cfg.cor">{{ cfg.icone }}</v-icon>
            <span class="text-truncate">{{ atividade.nome }}</span>
            <span class="list-badge" :style="{ background: `rgba(${cfg.corRgb},0.15)`, color: cfg.cor }">{{ atividade.total_alunos }}</span>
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
          <h1 class="topbar-title">{{ cfg.label }}</h1>
          <p class="topbar-sub">{{ cfg.subtitulo }}</p>
        </div>
        <div v-if="filtroAtividade" class="active-filter-pill" :style="{ background: `rgba(${cfg.corRgb},0.1)`, border: `1px solid rgba(${cfg.corRgb},0.3)`, color: cfg.cor }">
          <v-icon size="13" :color="cfg.cor">{{ cfg.icone }}</v-icon>
          {{ atividades.find(a => a.id === filtroAtividade)?.nome }}
          <button @click="filtroAtividade = ''" class="pill-close" :style="{ color: `rgba(${cfg.corRgb},0.6)` }">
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

      <!-- Chamadas section -->
      <div class="section-header">
        <h2 class="section-title">Chamadas Recentes</h2>
        <span class="section-count">{{ chamadasFiltradas.length }} registro{{ chamadasFiltradas.length !== 1 ? 's' : '' }}</span>
      </div>

      <div v-if="loadingChamadas" class="state-center">
        <v-progress-circular indeterminate :color="cfg.cor" size="44" />
      </div>

      <div v-else-if="chamadasFiltradas.length === 0" class="state-center state-empty">
        <v-icon size="52" color="rgba(255,255,255,0.15)">mdi-clipboard-text-off-outline</v-icon>
        <p>Nenhuma chamada registrada</p>
        <button class="btn-ghost" :style="{ border: `1px solid rgba(${cfg.corRgb},0.3)`, color: cfg.cor }" @click="chamadaOpen = true">Registrar chamada</button>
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
            <span class="chamada-tag" :style="{ color: cfg.cor, background: `rgba(${cfg.corRgb},0.1)` }">{{ chamada.atividade_nome }}</span>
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
    <ChamadaDialog v-model="chamadaOpen" :modulo="modulo" @saved="onChamadaSalva" />
    <RelatorioEsportesDialog v-model="relatorioOpen" :modulo-inicial="modulo" />
    <EsporteFormDialog v-model="novaAtividadeOpen" :modulo="modulo" @saved="onAtividadeSalva" />
    <EsporteFormDialog v-model="editarAtividadeOpen" :atividade="editarAtividadeSelecionadaRef" :modulo="modulo" @saved="onAtividadeSalva" />
    <AlunoFormDialog v-model="novoAlunoOpen" :modulo="modulo" @saved="onAlunoSalvo" />
    <AlunoFormDialog v-model="editarAlunoOpen" :aluno="editarAlunoSelecionadoRef" :modulo="modulo" @saved="onAlunoSalvo" />

    <!-- Lista de Alunos -->
    <v-dialog persistent v-model="alunosListOpen" max-width="580" scrollable>
      <v-card rounded="xl" :style="{ backgroundColor: '#1E2530', border: `1px solid rgba(${cfg.corRgb},0.3)`, maxHeight: '80vh' }">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Alunos Cadastrados</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="alunosListOpen = false" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <div class="px-6 py-4">
          <v-text-field v-model="alunoSearch" placeholder="Buscar por nome..." prepend-inner-icon="mdi-magnify" clearable variant="outlined" rounded="xl" density="comfortable" hide-details bg-color="#141E28" @update:model-value="debouncedAlunoSearch" @click:clear="onAlunoClear" />
        </div>
        <div v-if="loadingAlunos" style="height: 200px; display: flex; justify-content: center; align-items: center">
          <v-progress-circular indeterminate :color="cfg.cor" size="40" />
        </div>
        <v-card-text v-else class="px-6 pt-0 pb-6" style="overflow-y: auto">
          <div v-if="alunosList.length === 0" class="text-center py-8">
            <v-icon size="48" color="grey" class="mb-2">mdi-account-off-outline</v-icon>
            <p class="text-body-2 text-medium-emphasis">Nenhum aluno encontrado</p>
          </div>
          <template v-else>
            <v-card v-for="aluno in alunosList" :key="aluno.id" rounded="xl" class="mb-3 aluno-list-card" ripple @click="editarAlunoSelecionado(aluno)">
              <div style="display: flex; align-items: center; gap: 12px; padding: 16px; flex-wrap: nowrap">
                <v-avatar size="44" rounded="lg" :style="{ flexShrink: 0, background: cfg.avatarGradient }">
                  <span class="text-white font-weight-bold text-subtitle-2">{{ initials(aluno.nome) }}</span>
                </v-avatar>
                <div style="flex: 1; min-width: 0; overflow: hidden">
                  <div class="font-weight-semibold text-body-2 text-truncate">{{ aluno.nome }}</div>
                  <div v-if="aluno.telefone" class="text-caption text-medium-emphasis d-flex align-center" style="gap: 4px">
                    <v-icon size="11">mdi-phone</v-icon> {{ aluno.telefone }}
                  </div>
                  <div v-if="aluno.bairro" class="text-caption text-medium-emphasis d-flex align-center" style="gap: 4px">
                    <v-icon size="11">mdi-map-marker</v-icon> {{ aluno.bairro }}
                  </div>
                </div>
                <v-btn icon variant="text" size="small" color="error" style="flex-shrink: 0" @click.stop="openDeleteAluno(aluno)">
                  <v-icon size="18">mdi-delete-outline</v-icon>
                </v-btn>
                <v-icon size="20" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
              </div>
            </v-card>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Confirm delete aluno -->
    <v-dialog v-model="deleteAlunoOpen" max-width="340" persistent>
      <v-card rounded="xl" style="background-color: #141E2B; border: 1.5px solid #EF5350">
        <v-card-text class="pa-6 text-center">
          <v-icon size="44" color="error" class="mb-3">mdi-alert-outline</v-icon>
          <p class="text-body-1 font-weight-bold mb-1">Remover aluno?</p>
          <p class="text-body-2 text-medium-emphasis">O aluno será desativado do sistema.</p>
        </v-card-text>
        <v-card-actions class="pa-4" style="gap: 8px">
          <v-btn variant="flat" color="secondary" rounded="lg" class="flex-grow-1 text-none" @click="deleteAlunoOpen = false">Cancelar</v-btn>
          <v-btn variant="flat" color="error" rounded="lg" class="flex-grow-1 text-none" :loading="loadingDeleteAluno" @click="deletarAluno">Remover</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Lista de Atividades -->
    <v-dialog persistent v-model="atividadesListOpen" max-width="580" scrollable>
      <v-card rounded="xl" :style="{ backgroundColor: '#1E2530', border: `1px solid rgba(${cfg.corRgb},0.3)`, maxHeight: '80vh' }">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">{{ cfg.labelAtividades }}</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="atividadesListOpen = false" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <div v-if="loading" style="height: 200px; display: flex; justify-content: center; align-items: center">
          <v-progress-circular indeterminate :color="cfg.cor" size="40" />
        </div>
        <v-card-text v-else class="px-6 pt-4 pb-6" style="overflow-y: auto">
          <div v-if="atividades.length === 0" class="text-center py-8">
            <v-icon size="48" color="grey" class="mb-2">{{ cfg.icone }}</v-icon>
            <p class="text-body-2 text-medium-emphasis">Nenhuma {{ cfg.labelAtividade.toLowerCase() }} cadastrada</p>
          </div>
          <template v-else>
            <v-card v-for="atividade in atividades" :key="atividade.id" rounded="xl" class="mb-3 aluno-list-card" ripple @click="openAtividadeDetalhe(atividade)">
              <div style="display: flex; align-items: center; gap: 12px; padding: 16px; flex-wrap: nowrap">
                <v-avatar size="44" rounded="lg" :style="{ flexShrink: 0, background: cfg.avatarGradient }">
                  <v-icon :color="cfg.cor" size="22">{{ cfg.icone }}</v-icon>
                </v-avatar>
                <div style="flex: 1; min-width: 0; overflow: hidden">
                  <div class="font-weight-semibold text-body-2 text-truncate">{{ atividade.nome }}</div>
                  <div v-if="atividade.horario" class="text-caption text-medium-emphasis d-flex align-center" style="gap: 4px">
                    <v-icon size="11">mdi-clock-outline</v-icon> {{ atividade.horario }}
                  </div>
                </div>
                <v-chip size="x-small" rounded="lg" :color="cfg.cor" variant="tonal" style="flex-shrink: 0">
                  {{ atividade.total_alunos }} aluno{{ atividade.total_alunos !== 1 ? 's' : '' }}
                </v-chip>
              </div>
            </v-card>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Atividade detalhe -->
    <v-dialog persistent v-model="atividadeDetalheOpen" max-width="440">
      <v-card rounded="xl" :style="{ backgroundColor: '#141E2B', border: `1.5px solid ${cfg.cor}` }">
        <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">{{ atividadeSelecionada?.nome }}</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="atividadeDetalheOpen = false" style="margin-right: -8px" />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-5">
          <div v-if="atividadeSelecionada?.descricao" class="mb-3">
            <div class="text-caption text-medium-emphasis mb-1">Descrição</div>
            <div class="text-body-2">{{ atividadeSelecionada.descricao }}</div>
          </div>
          <div v-if="atividadeSelecionada?.local" class="mb-3 d-flex align-center" style="gap: 8px">
            <v-icon size="16" :color="cfg.cor">mdi-map-marker-outline</v-icon>
            <span class="text-body-2">{{ atividadeSelecionada.local }}</span>
          </div>
          <div v-if="atividadeSelecionada?.horario" class="mb-4 d-flex align-center" style="gap: 8px">
            <v-icon size="16" :color="cfg.cor">mdi-clock-outline</v-icon>
            <span class="text-body-2">{{ atividadeSelecionada.horario }}</span>
          </div>
          <div class="d-flex align-center" style="gap: 8px">
            <v-icon size="16" :color="cfg.cor">mdi-account-group</v-icon>
            <span class="text-body-2">{{ atividadeSelecionada?.total_alunos ?? 0 }} aluno(s) vinculado(s)</span>
          </div>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4" style="gap: 8px; flex-wrap: wrap">
          <v-btn variant="flat" :color="cfg.cor" rounded="lg" class="text-none flex-grow-1" style="color: white" prepend-icon="mdi-link-variant" @click="openVincular">Vínculos</v-btn>
          <v-btn variant="flat" color="secondary" rounded="lg" class="text-none flex-grow-1" prepend-icon="mdi-pencil-outline" @click="openEditarAtividade">Editar</v-btn>
          <v-btn variant="flat" color="error" rounded="lg" class="text-none flex-grow-1" prepend-icon="mdi-delete-outline" @click="deleteAtividadeOpen = true">Excluir</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Confirm delete atividade -->
    <v-dialog v-model="deleteAtividadeOpen" max-width="340" persistent>
      <v-card rounded="xl" style="background-color: #141E2B; border: 1.5px solid #EF5350">
        <v-card-text class="pa-6 text-center">
          <v-icon size="44" color="error" class="mb-3">mdi-alert-outline</v-icon>
          <p class="text-body-1 font-weight-bold mb-1">Excluir {{ cfg.labelAtividade.toLowerCase() }}?</p>
          <p class="text-body-2 text-medium-emphasis">Esta ação não pode ser desfeita.</p>
        </v-card-text>
        <v-card-actions class="pa-4" style="gap: 8px">
          <v-btn variant="flat" color="secondary" rounded="lg" class="flex-grow-1 text-none" @click="deleteAtividadeOpen = false">Cancelar</v-btn>
          <v-btn variant="flat" color="error" rounded="lg" class="flex-grow-1 text-none" :loading="loadingDeleteAtividade" @click="deletarAtividade">Excluir</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <VincularAlunoDialog
      v-if="atividadeSelecionada"
      v-model="vincularOpen"
      :atividade-id="atividadeSelecionada.id"
      :atividade-nome="atividadeSelecionada.nome"
      :modulo="modulo"
      @changed="loadData"
    />

    <!-- Chamada detalhe -->
    <v-dialog persistent v-model="chamadaDetalheOpen" max-width="480" scrollable>
      <v-card rounded="xl" :style="{ backgroundColor: '#1E2530', border: `1px solid rgba(${cfg.corRgb},0.3)`, maxHeight: '80vh' }">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Detalhes da Chamada</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="chamadaDetalheOpen = false" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <v-card-text class="pa-5" style="overflow-y: auto">
          <div v-if="chamadaDetalhes">
            <div class="d-flex align-center mb-2" style="gap: 8px">
              <v-icon size="16" :color="cfg.cor">{{ cfg.icone }}</v-icon>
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
              <v-progress-circular indeterminate :color="cfg.cor" size="28" />
            </div>
            <div v-else class="freq-list">
              <div
                v-for="freq in chamadaDetalhes.frequencias"
                :key="freq.aluno_id"
                class="freq-row"
                :class="{ presente: freq.presente }"
              >
                <v-avatar size="28" rounded="lg" :style="{ flexShrink: 0, background: cfg.avatarGradient }">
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
        <v-card-actions class="pa-4" style="gap: 8px">
          <v-btn variant="flat" :color="cfg.cor" style="color: white" prepend-icon="mdi-pencil-outline" @click="editarChamada" class="flex-grow-1 text-none" rounded="lg">Editar</v-btn>
          <v-btn variant="flat" color="secondary" @click="chamadaDetalheOpen = false" class="flex-grow-1 text-none" rounded="lg">Fechar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <ChamadaDialog v-model="chamadaEditOpen" :chamada="chamadaEditando" :modulo="modulo" @saved="onChamadaSalva" />

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, defineAsyncComponent } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { atividadesApi } from '@/api/atividades.api'
import { modulosConfig } from '@/config/modulos.js'
import { useDebounce } from '@/composables/useDebounce'
const ChamadaDialog = defineAsyncComponent(() => import('@/components/ChamadaDialog.vue'))
const RelatorioEsportesDialog = defineAsyncComponent(() => import('@/components/RelatorioEsportesDialog.vue'))
const EsporteFormDialog = defineAsyncComponent(() => import('@/components/EsporteFormDialog.vue'))
const AlunoFormDialog = defineAsyncComponent(() => import('@/components/AlunoFormDialog.vue'))
const VincularAlunoDialog = defineAsyncComponent(() => import('@/components/VincularAlunoDialog.vue'))

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const router = useRouter()

const modulo = computed(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return user.modulo ?? 'esportes'
})
const cfg = computed(() => modulosConfig[modulo.value] ?? modulosConfig.esportes)

const loading = ref(false)
const loadingChamadas = ref(false)
const loadingDetalhe = ref(false)
const atividades = ref([])
const alunos = ref([])
const chamadas = ref([])
const filtroAtividade = ref('')
const chamadaOpen = ref(false)
const relatorioOpen = ref(false)
const novaAtividadeOpen = ref(false)
const novoAlunoOpen = ref(false)
const chamadaDetalheOpen = ref(false)
const chamadaEditOpen = ref(false)
const chamadaEditando = ref(null)
const chamadaDetalhes = ref(null)
const alunosListOpen = ref(false)
const atividadesListOpen = ref(false)
const alunoSearch = ref('')
const alunosList = ref([])
const loadingAlunos = ref(false)
const editarAlunoOpen = ref(false)
const editarAlunoSelecionadoRef = ref(null)
const deleteAlunoOpen = ref(false)
const alunoParaExcluir = ref(null)
const loadingDeleteAluno = ref(false)
const editarAtividadeOpen = ref(false)
const editarAtividadeSelecionadaRef = ref(null)
const atividadeDetalheOpen = ref(false)
const atividadeSelecionada = ref(null)
const vincularOpen = ref(false)
const deleteAtividadeOpen = ref(false)
const loadingDeleteAtividade = ref(false)
const debouncedAlunoSearch = useDebounce(loadAlunos)

const chamadasFiltradas = computed(() => {
  if (!filtroAtividade.value) return chamadas.value
  return chamadas.value.filter(c => c.atividade_id === filtroAtividade.value)
})

const statCards = computed(() => [
  { label: cfg.value.labelAtividades, value: atividades.value.length, icon: cfg.value.icone, color: cfg.value.cor, bg: `rgba(${cfg.value.corRgb},0.12)` },
  { label: 'Alunos', value: alunos.value.length, icon: 'mdi-account-group', color: '#7EB8FF', bg: 'rgba(126,184,255,0.12)' },
  { label: 'Chamadas', value: chamadas.value.length, icon: 'mdi-clipboard-check-outline', color: '#4CAF7D', bg: 'rgba(76,175,125,0.12)' },
  {
    label: 'Presença média',
    value: chamadas.value.length
      ? `${Math.round(chamadas.value.reduce((s, c) => s + (c.total_presentes ?? 0), 0) / chamadas.value.length)}`
      : '0',
    icon: 'mdi-chart-bar',
    color: '#FFB74D',
    bg: 'rgba(255,183,77,0.12)',
  },
])

async function loadAlunos() {
  loadingAlunos.value = true
  try {
    const { data } = await atividadesApi.listAlunos(alunoSearch.value || undefined)
    alunosList.value = data
  } finally {
    loadingAlunos.value = false
  }
}

function onAlunoClear() {
  alunoSearch.value = ''
  loadAlunos()
}

function editarAlunoSelecionado(aluno) {
  editarAlunoSelecionadoRef.value = aluno
  editarAlunoOpen.value = true
}

function openDeleteAluno(aluno) {
  alunoParaExcluir.value = aluno
  deleteAlunoOpen.value = true
}

async function deletarAluno() {
  if (!alunoParaExcluir.value) return
  loadingDeleteAluno.value = true
  try {
    await atividadesApi.removeAluno(alunoParaExcluir.value.id)
    snackbar.notify('Aluno removido', 'success')
    deleteAlunoOpen.value = false
    loadAlunos()
    loadData()
  } catch {
    snackbar.notify('Erro ao remover aluno', 'error')
  } finally {
    loadingDeleteAluno.value = false
  }
}

function openAtividadeDetalhe(atividade) {
  atividadeSelecionada.value = atividade
  atividadesListOpen.value = false
  atividadeDetalheOpen.value = true
}

function openVincular() {
  atividadeDetalheOpen.value = false
  vincularOpen.value = true
}

function openEditarAtividade() {
  editarAtividadeSelecionadaRef.value = atividadeSelecionada.value
  atividadeDetalheOpen.value = false
  editarAtividadeOpen.value = true
}

async function deletarAtividade() {
  if (!atividadeSelecionada.value) return
  loadingDeleteAtividade.value = true
  try {
    await atividadesApi.removeAtividade(atividadeSelecionada.value.id)
    snackbar.notify(`${cfg.value.labelAtividade} excluída`, 'success')
    deleteAtividadeOpen.value = false
    atividadeDetalheOpen.value = false
    loadData()
  } catch {
    snackbar.notify(`Erro ao excluir ${cfg.value.labelAtividade.toLowerCase()}`, 'error')
  } finally {
    loadingDeleteAtividade.value = false
  }
}

function toggleFiltro(id) {
  filtroAtividade.value = filtroAtividade.value === id ? '' : id
}

async function loadData() {
  loading.value = true
  loadingChamadas.value = true
  try {
    const [atRes, aluRes, chamRes] = await Promise.all([
      atividadesApi.listAtividades(modulo.value),
      atividadesApi.listAlunos(),
      atividadesApi.listChamadas(undefined, modulo.value),
    ])
    atividades.value = atRes.data
    alunos.value = aluRes.data
    chamadas.value = chamRes.data
  } catch {
    snackbar.notify('Erro ao carregar dados', 'error')
  } finally {
    loading.value = false
    loadingChamadas.value = false
  }
}

async function openChamadaDetalhe(chamada) {
  chamadaDetalhes.value = chamada
  chamadaDetalheOpen.value = true
  loadingDetalhe.value = true
  try {
    const { data } = await atividadesApi.getChamada(chamada.id)
    chamadaDetalhes.value = data
  } catch {
    snackbar.notify('Erro ao carregar chamada', 'error')
  } finally {
    loadingDetalhe.value = false
  }
}

function editarChamada() {
  chamadaEditando.value = chamadaDetalhes.value
  chamadaDetalheOpen.value = false
  chamadaEditOpen.value = true
}

function formatDate(str) {
  if (!str) return ''
  const [y, m, d] = str.split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function initials(nome) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

watch(alunosListOpen, (open) => {
  if (open) {
    alunoSearch.value = ''
    loadAlunos()
  }
})

function onKeyDown(e) {
  const tag = e.target.tagName.toLowerCase()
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

function onAtividadeSalva() {
  snackbar.notify(cfg.value.atividadeSalvaMsg, 'success')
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

.list-badge {
  margin-left: auto;
  font-size: 10px;
  font-weight: 700;
  border-radius: 20px;
  padding: 1px 7px;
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
  border-radius: 20px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  margin-top: 6px;
}

.pill-close {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
}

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
  border-radius: 8px;
  padding: 8px 20px;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s;
}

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

.aluno-list-card {
  background-color: #1A2535 !important;
  border: 1px solid rgba(255,255,255,0.07) !important;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.aluno-list-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0,0,0,0.3) !important;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
