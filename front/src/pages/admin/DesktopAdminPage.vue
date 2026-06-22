<template>
  <div class="desktop-layout">

    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-logo">
        <v-icon size="32" color="#F44336">mdi-shield-crown-outline</v-icon>
        <span class="logo-text">OficinasMesa</span>
      </div>

      <div class="module-badge" style="background: linear-gradient(135deg, #F44336, #B71C1C)">
        <v-icon size="18" color="white">mdi-shield-crown-outline</v-icon>
        <span>Administração</span>
      </div>

      <div class="sidebar-section-label">Módulos</div>

      <v-btn
        v-for="mod in modulosCards"
        :key="mod.key"
        variant="text"
        class="sidebar-module-btn"
        :class="{ active: moduloAtivo === mod.key }"
        @click="moduloAtivo = mod.key"
        block
        justify="start"
      >
        <v-icon :color="mod.cor" class="mr-2">{{ mod.icone }}</v-icon>
        {{ mod.label }}
      </v-btn>

      <div class="sidebar-section-label mt-4">Sistema</div>

      <v-btn
        variant="text"
        class="sidebar-module-btn"
        :class="{ active: moduloAtivo === 'usuarios' }"
        @click="moduloAtivo = 'usuarios'"
        block
        justify="start"
      >
        <v-icon color="#F44336" class="mr-2">mdi-account-cog-outline</v-icon>
        Usuários
      </v-btn>

      <div class="sidebar-spacer" />

      <v-btn
        variant="text"
        class="sidebar-logout"
        @click="handleLogout"
        block
      >
        <v-icon class="mr-2">mdi-logout</v-icon>
        Sair
      </v-btn>
    </aside>

    <!-- Main Content -->
    <main class="main-content">

      <!-- Header -->
      <div class="main-header">
        <div>
          <div class="main-title">{{ tituloAtual }}</div>
          <div class="main-subtitle">{{ subtituloAtual }}</div>
        </div>
        <v-btn
          variant="tonal"
          color="#F44336"
          size="small"
          :loading="loading"
          @click="loadData"
          prepend-icon="mdi-refresh"
        >
          Atualizar
        </v-btn>
      </div>

      <!-- Visão Geral (todos os módulos) -->
      <template v-if="moduloAtivo === 'geral'">
        <div class="modulos-grid">
          <div
            v-for="mod in modulosCards"
            :key="mod.key"
            class="modulo-card"
            :style="{ borderTop: `3px solid ${mod.cor}` }"
          >
            <div class="modulo-card-header">
              <v-icon :color="mod.cor" size="22">{{ mod.icone }}</v-icon>
              <span class="modulo-card-label" :style="{ color: mod.cor }">{{ mod.label }}</span>
            </div>

            <div class="stats-row" v-if="mod.key === 'roupas' && resumo.roupas">
              <div class="stat-item">
                <div class="stat-value">{{ resumo.roupas.total_pessoas }}</div>
                <div class="stat-label">Pessoas</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.roupas.total_doacoes }}</div>
                <div class="stat-label">Doações</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.roupas.total_pecas_doadas }}</div>
                <div class="stat-label">Peças doadas</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.roupas.movimentacoes_ultimo_mes }}</div>
                <div class="stat-label">Últ. 30 dias</div>
              </div>
            </div>

            <div class="stats-row" v-else-if="mod.key === 'familias' && resumo.familias">
              <div class="stat-item">
                <div class="stat-value">{{ resumo.familias.total_familias }}</div>
                <div class="stat-label">Famílias</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.familias.pessoas_vinculadas }}</div>
                <div class="stat-label">Pessoas</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.familias.alunos_vinculados }}</div>
                <div class="stat-label">Alunos</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.familias.familias_ultimo_mes }}</div>
                <div class="stat-label">Últ. 30 dias</div>
              </div>
            </div>

            <div class="stats-row" v-else-if="mod.key === 'esportes' && resumo.esportes">
              <div class="stat-item">
                <div class="stat-value">{{ resumo.esportes.total_atividades }}</div>
                <div class="stat-label">Modalidades</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.esportes.total_alunos }}</div>
                <div class="stat-label">Alunos</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.esportes.total_chamadas }}</div>
                <div class="stat-label">Chamadas</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.esportes.media_frequencia }}%</div>
                <div class="stat-label">Frequência</div>
              </div>
            </div>

            <div class="stats-row" v-else-if="mod.key === 'artes' && resumo.artes">
              <div class="stat-item">
                <div class="stat-value">{{ resumo.artes.total_atividades }}</div>
                <div class="stat-label">Técnicas</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.artes.total_alunos }}</div>
                <div class="stat-label">Alunos</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.artes.total_chamadas }}</div>
                <div class="stat-label">Chamadas</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ resumo.artes.media_frequencia }}%</div>
                <div class="stat-label">Frequência</div>
              </div>
            </div>

            <div v-else class="stats-loading">
              <v-progress-circular indeterminate size="20" :color="mod.cor" />
            </div>
          </div>
        </div>

        <!-- Atividades Recentes -->
        <div class="recentes-section">
          <div class="section-title">Atividade Recente</div>

          <div class="recentes-grid">
            <!-- Doações recentes -->
            <div class="recentes-card">
              <div class="recentes-header">
                <v-icon color="#1565C0" size="18">mdi-hanger</v-icon>
                <span>Últimas doações</span>
              </div>
              <div v-if="recentes.roupas?.length" class="recentes-list">
                <div v-for="item in recentes.roupas" :key="item.id" class="recente-item">
                  <div class="recente-nome">{{ item.pessoa_nome }}</div>
                  <div class="recente-meta">{{ item.total_pecas }} peças · {{ formatDate(item.data) }}</div>
                </div>
              </div>
              <div v-else class="recentes-empty">Nenhuma movimentação</div>
            </div>

            <!-- Chamadas recentes -->
            <div class="recentes-card">
              <div class="recentes-header">
                <v-icon color="#FF9800" size="18">mdi-clipboard-check-outline</v-icon>
                <span>Últimas chamadas</span>
              </div>
              <div v-if="recentes.chamadas?.length" class="recentes-list">
                <div v-for="item in recentes.chamadas" :key="item.id" class="recente-item">
                  <div class="recente-nome">{{ item.atividade_nome }}</div>
                  <div class="recente-meta">
                    <v-chip size="x-small" :color="item.modulo === 'esportes' ? '#FF9800' : '#9C27B0'" class="mr-1">{{ item.modulo }}</v-chip>
                    {{ item.total_presentes }} presentes · {{ formatDate(item.data) }}
                  </div>
                </div>
              </div>
              <div v-else class="recentes-empty">Nenhuma chamada</div>
            </div>

            <!-- Famílias recentes -->
            <div class="recentes-card">
              <div class="recentes-header">
                <v-icon color="#4DB6AC" size="18">mdi-home-heart</v-icon>
                <span>Últimas famílias</span>
              </div>
              <div v-if="recentes.familias?.length" class="recentes-list">
                <div v-for="item in recentes.familias" :key="item.id" class="recente-item">
                  <div class="recente-nome">{{ item.nome }}</div>
                  <div class="recente-meta">{{ formatDate(item.data) }}</div>
                </div>
              </div>
              <div v-else class="recentes-empty">Nenhuma família</div>
            </div>
          </div>
        </div>
      </template>

      <!-- Detalhes por módulo -->
      <template v-else-if="moduloAtivo === 'roupas'">
        <div class="stats-cards-row" v-if="resumo.roupas">
          <div class="stat-card">
            <v-icon size="28" color="#1565C0">mdi-account-group</v-icon>
            <div class="stat-card-value">{{ resumo.roupas.total_pessoas }}</div>
            <div class="stat-card-label">Pessoas cadastradas</div>
          </div>
          <div class="stat-card">
            <v-icon size="28" color="#1565C0">mdi-hanger</v-icon>
            <div class="stat-card-value">{{ resumo.roupas.total_pecas_doadas }}</div>
            <div class="stat-card-label">Peças doadas</div>
          </div>
          <div class="stat-card">
            <v-icon size="28" color="#1565C0">mdi-swap-horizontal</v-icon>
            <div class="stat-card-value">{{ resumo.roupas.total_movimentacoes }}</div>
            <div class="stat-card-label">Movimentações</div>
          </div>
          <div class="stat-card">
            <v-icon size="28" color="#1565C0">mdi-calendar-month</v-icon>
            <div class="stat-card-value">{{ resumo.roupas.movimentacoes_ultimo_mes }}</div>
            <div class="stat-card-label">Últimos 30 dias</div>
          </div>
        </div>
        <div class="recentes-card mt-4">
          <div class="recentes-header">
            <v-icon color="#1565C0" size="18">mdi-hanger</v-icon>
            <span>Últimas 5 doações</span>
          </div>
          <div v-if="recentes.roupas?.length" class="recentes-list">
            <div v-for="item in recentes.roupas" :key="item.id" class="recente-item">
              <div class="recente-nome">{{ item.pessoa_nome }}</div>
              <div class="recente-meta">{{ item.total_pecas }} peças · {{ formatDate(item.data) }}</div>
            </div>
          </div>
          <div v-else class="recentes-empty">Nenhuma movimentação</div>
        </div>
      </template>

      <template v-else-if="moduloAtivo === 'familias'">
        <div class="stats-cards-row" v-if="resumo.familias">
          <div class="stat-card">
            <v-icon size="28" color="#4DB6AC">mdi-home-group</v-icon>
            <div class="stat-card-value">{{ resumo.familias.total_familias }}</div>
            <div class="stat-card-label">Famílias</div>
          </div>
          <div class="stat-card">
            <v-icon size="28" color="#4DB6AC">mdi-account</v-icon>
            <div class="stat-card-value">{{ resumo.familias.pessoas_vinculadas }}</div>
            <div class="stat-card-label">Pessoas vinculadas</div>
          </div>
          <div class="stat-card">
            <v-icon size="28" color="#4DB6AC">mdi-account-school</v-icon>
            <div class="stat-card-value">{{ resumo.familias.alunos_vinculados }}</div>
            <div class="stat-card-label">Alunos vinculados</div>
          </div>
          <div class="stat-card">
            <v-icon size="28" color="#4DB6AC">mdi-calendar-month</v-icon>
            <div class="stat-card-value">{{ resumo.familias.familias_ultimo_mes }}</div>
            <div class="stat-card-label">Novos (30 dias)</div>
          </div>
        </div>
        <div class="recentes-card mt-4">
          <div class="recentes-header">
            <v-icon color="#4DB6AC" size="18">mdi-home-heart</v-icon>
            <span>Últimas 5 famílias</span>
          </div>
          <div v-if="recentes.familias?.length" class="recentes-list">
            <div v-for="item in recentes.familias" :key="item.id" class="recente-item">
              <div class="recente-nome">{{ item.nome }}</div>
              <div class="recente-meta">{{ formatDate(item.data) }}</div>
            </div>
          </div>
          <div v-else class="recentes-empty">Nenhuma família</div>
        </div>
      </template>

      <template v-else-if="moduloAtivo === 'esportes' || moduloAtivo === 'artes'">
        <div
          class="stats-cards-row"
          v-if="moduloAtivo === 'esportes' ? resumo.esportes : resumo.artes"
        >
          <template v-if="moduloAtivo === 'esportes' && resumo.esportes">
            <div class="stat-card">
              <v-icon size="28" color="#FF9800">mdi-trophy-outline</v-icon>
              <div class="stat-card-value">{{ resumo.esportes.total_atividades }}</div>
              <div class="stat-card-label">Modalidades</div>
            </div>
            <div class="stat-card">
              <v-icon size="28" color="#FF9800">mdi-account-group</v-icon>
              <div class="stat-card-value">{{ resumo.esportes.total_alunos }}</div>
              <div class="stat-card-label">Alunos</div>
            </div>
            <div class="stat-card">
              <v-icon size="28" color="#FF9800">mdi-clipboard-check-outline</v-icon>
              <div class="stat-card-value">{{ resumo.esportes.total_chamadas }}</div>
              <div class="stat-card-label">Chamadas</div>
            </div>
            <div class="stat-card">
              <v-icon size="28" color="#FF9800">mdi-chart-line</v-icon>
              <div class="stat-card-value">{{ resumo.esportes.media_frequencia }}%</div>
              <div class="stat-card-label">Frequência média</div>
            </div>
          </template>
          <template v-else-if="moduloAtivo === 'artes' && resumo.artes">
            <div class="stat-card">
              <v-icon size="28" color="#9C27B0">mdi-palette-outline</v-icon>
              <div class="stat-card-value">{{ resumo.artes.total_atividades }}</div>
              <div class="stat-card-label">Técnicas</div>
            </div>
            <div class="stat-card">
              <v-icon size="28" color="#9C27B0">mdi-account-group</v-icon>
              <div class="stat-card-value">{{ resumo.artes.total_alunos }}</div>
              <div class="stat-card-label">Alunos</div>
            </div>
            <div class="stat-card">
              <v-icon size="28" color="#9C27B0">mdi-clipboard-check-outline</v-icon>
              <div class="stat-card-value">{{ resumo.artes.total_chamadas }}</div>
              <div class="stat-card-label">Chamadas</div>
            </div>
            <div class="stat-card">
              <v-icon size="28" color="#9C27B0">mdi-chart-line</v-icon>
              <div class="stat-card-value">{{ resumo.artes.media_frequencia }}%</div>
              <div class="stat-card-label">Frequência média</div>
            </div>
          </template>
        </div>
        <div class="recentes-card mt-4">
          <div class="recentes-header">
            <v-icon :color="moduloAtivo === 'esportes' ? '#FF9800' : '#9C27B0'" size="18">mdi-clipboard-check-outline</v-icon>
            <span>Últimas chamadas</span>
          </div>
          <div v-if="chamadasDoModulo.length" class="recentes-list">
            <div v-for="item in chamadasDoModulo" :key="item.id" class="recente-item">
              <div class="recente-nome">{{ item.atividade_nome }}</div>
              <div class="recente-meta">{{ item.total_presentes }} presentes · {{ formatDate(item.data) }}</div>
            </div>
          </div>
          <div v-else class="recentes-empty">Nenhuma chamada</div>
        </div>
      </template>

      <!-- Usuários -->
      <template v-else-if="moduloAtivo === 'usuarios'">
        <div class="usuarios-list">
          <div class="d-flex align-center justify-space-between mb-3">
            <div class="section-title mb-0">Usuários cadastrados</div>
            <v-btn variant="flat" color="#F44336" size="small" rounded="lg" class="text-none" prepend-icon="mdi-plus" @click="abrirCriar">
              Novo usuário
            </v-btn>
          </div>
          <div v-if="loading" class="stats-loading">
            <v-progress-circular indeterminate size="24" color="#F44336" />
          </div>
          <table v-else class="usuarios-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Login</th>
                <th>Módulo</th>
                <th>Criado em</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!usuarios.length">
                <td colspan="5" class="usuarios-empty">Nenhum usuário encontrado</td>
              </tr>
              <tr v-for="u in usuarios" :key="u.id">
                <td>{{ u.nome }}</td>
                <td>{{ u.login }}</td>
                <td>
                  <span class="modulo-badge-chip" :style="{ color: corDoModulo(u.modulo), borderColor: corDoModulo(u.modulo) }">
                    {{ u.modulo ?? '—' }}
                  </span>
                </td>
                <td>{{ formatDate(u.created_at) }}</td>
                <td class="usuarios-acoes">
                  <v-btn icon size="x-small" variant="text" color="rgba(255,255,255,0.5)" @click="abrirEditar(u)" title="Editar">
                    <v-icon size="16">mdi-pencil-outline</v-icon>
                  </v-btn>
                  <v-btn icon size="x-small" variant="text" color="rgba(255,255,255,0.5)" @click="abrirSenha(u)" title="Trocar senha">
                    <v-icon size="16">mdi-lock-outline</v-icon>
                  </v-btn>
                  <v-btn icon size="x-small" variant="text" color="error" @click="abrirDeletar(u)" title="Excluir">
                    <v-icon size="16">mdi-delete-outline</v-icon>
                  </v-btn>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <UsuarioFormDialog v-model="usuarioFormOpen" :usuario="usuarioSelecionado" :modo="usuarioModo" @saved="loadData" />

        <v-dialog v-model="deletarOpen" max-width="360" persistent>
          <v-card rounded="xl" color="#1A2535" style="border: 1px solid rgba(239,83,80,0.3)">
            <v-card-text class="pa-6 text-center">
              <v-icon size="44" color="error" class="mb-3">mdi-alert-circle-outline</v-icon>
              <p class="text-body-1 font-weight-bold mb-1">Excluir usuário?</p>
              <p class="text-body-2 text-medium-emphasis">{{ usuarioSelecionado?.nome }} perderá o acesso ao sistema.</p>
            </v-card-text>
            <v-card-actions class="px-6 pb-5" style="gap: 8px">
              <v-btn variant="flat" color="secondary" rounded="lg" class="text-none flex-grow-1" @click="deletarOpen = false">Cancelar</v-btn>
              <v-btn variant="flat" color="error" rounded="lg" class="text-none flex-grow-1" :loading="deletando" @click="confirmarDeletar">Excluir</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </template>

    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, defineAsyncComponent } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { adminApi } from '@/api/admin.api'

const UsuarioFormDialog = defineAsyncComponent(() => import('@/components/UsuarioFormDialog.vue'))

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const router = useRouter()

const usuarioFormOpen = ref(false)
const usuarioSelecionado = ref(null)
const usuarioModo = ref('criar')
const deletarOpen = ref(false)
const deletando = ref(false)

function abrirCriar() {
  usuarioSelecionado.value = null
  usuarioModo.value = 'criar'
  usuarioFormOpen.value = true
}

function abrirEditar(u) {
  usuarioSelecionado.value = u
  usuarioModo.value = 'editar'
  usuarioFormOpen.value = true
}

function abrirSenha(u) {
  usuarioSelecionado.value = u
  usuarioModo.value = 'senha'
  usuarioFormOpen.value = true
}

function abrirDeletar(u) {
  usuarioSelecionado.value = u
  deletarOpen.value = true
}

async function confirmarDeletar() {
  deletando.value = true
  try {
    await adminApi.removeUsuario(usuarioSelecionado.value.id)
    snackbar.notify('Usuário excluído', 'success')
    deletarOpen.value = false
    loadData()
  } catch {
    snackbar.notify('Erro ao excluir usuário', 'error')
  } finally {
    deletando.value = false
  }
}

const loading = ref(false)
const moduloAtivo = ref('geral')
const resumo = ref({})
const recentes = ref({})
const usuarios = ref([])

const modulosCards = [
  { key: 'geral',    label: 'Visão Geral', cor: '#F44336', icone: 'mdi-view-dashboard-outline' },
  { key: 'roupas',   label: 'Roupas',      cor: '#1565C0', icone: 'mdi-hanger' },
  { key: 'familias', label: 'Famílias',    cor: '#4DB6AC', icone: 'mdi-home-heart' },
  { key: 'esportes', label: 'Esportes',    cor: '#FF9800', icone: 'mdi-trophy-outline' },
  { key: 'artes',    label: 'Artes',       cor: '#9C27B0', icone: 'mdi-palette-outline' },
]

const tituloAtual = computed(() => {
  const m = modulosCards.find(m => m.key === moduloAtivo.value)
  if (m) return m.label
  if (moduloAtivo.value === 'usuarios') return 'Usuários'
  return 'Administração'
})

const subtituloAtual = computed(() => {
  if (moduloAtivo.value === 'geral') return 'Resumo consolidado de todos os módulos'
  if (moduloAtivo.value === 'usuarios') return 'Contas de acesso ao sistema'
  return `Dados do módulo ${tituloAtual.value}`
})

const chamadasDoModulo = computed(() =>
  (recentes.value.chamadas ?? []).filter(c => c.modulo === moduloAtivo.value)
)

function corDoModulo(modulo) {
  const map = { roupas: '#1565C0', familias: '#4DB6AC', esportes: '#FF9800', artes: '#9C27B0', admin: '#F44336' }
  return map[modulo] ?? 'grey'
}

function formatDate(val) {
  if (!val) return '—'
  return new Date(val).toLocaleDateString('pt-BR')
}

async function loadData() {
  loading.value = true
  try {
    const [res, rec, usr] = await Promise.all([
      adminApi.getResumo(),
      adminApi.getAtividadesRecentes(),
      adminApi.getUsuarios(),
    ])
    resumo.value = res
    recentes.value = rec
    usuarios.value = usr
  } catch {
    snackbar.notify('Erro ao carregar dados', 'error')
  } finally {
    loading.value = false
  }
}

function handleLogout() {
  auth.logout()
  router.push('/login')
}

onMounted(loadData)
</script>

<style scoped>
.desktop-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background: #121212;
}

.sidebar {
  width: 240px;
  min-width: 240px;
  background: #1a1a1a;
  border-right: 1px solid rgba(255,255,255,0.08);
  display: flex;
  flex-direction: column;
  padding: 20px 12px;
  overflow-y: auto;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 4px 20px;
}

.logo-text {
  font-size: 15px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.3px;
}

.module-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 600;
  color: white;
  margin-bottom: 20px;
}

.sidebar-section-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: rgba(255,255,255,0.35);
  padding: 0 8px;
  margin-bottom: 4px;
}

.sidebar-module-btn {
  justify-content: flex-start !important;
  color: rgba(255,255,255,0.65) !important;
  font-size: 13px;
  border-radius: 8px;
  margin-bottom: 2px;
}

.sidebar-module-btn.active {
  background: rgba(244,67,54,0.12) !important;
  color: #fff !important;
}

.sidebar-spacer {
  flex: 1;
}

.sidebar-logout {
  justify-content: flex-start !important;
  color: rgba(255,255,255,0.4) !important;
  font-size: 13px;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 32px;
}

.main-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 28px;
}

.main-title {
  font-size: 22px;
  font-weight: 700;
  color: #fff;
}

.main-subtitle {
  font-size: 13px;
  color: rgba(255,255,255,0.5);
  margin-top: 2px;
}

.modulos-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 28px;
}

.modulo-card {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 18px;
}

.modulo-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.modulo-card-label {
  font-size: 14px;
  font-weight: 600;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
}

.stat-label {
  font-size: 11px;
  color: rgba(255,255,255,0.45);
  margin-top: 2px;
}

.stats-loading {
  display: flex;
  justify-content: center;
  padding: 12px 0;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: rgba(255,255,255,0.75);
  margin-bottom: 12px;
}

.recentes-section {
  margin-top: 8px;
}

.recentes-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.recentes-card {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 16px;
}

.recentes-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: rgba(255,255,255,0.75);
  margin-bottom: 12px;
}

.recentes-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.recente-item {
  border-bottom: 1px solid rgba(255,255,255,0.05);
  padding-bottom: 8px;
}

.recente-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.recente-nome {
  font-size: 13px;
  color: #fff;
  font-weight: 500;
}

.recente-meta {
  font-size: 12px;
  color: rgba(255,255,255,0.4);
  margin-top: 2px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.recentes-empty {
  font-size: 12px;
  color: rgba(255,255,255,0.3);
  text-align: center;
  padding: 12px 0;
}

.stats-cards-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
}

.stat-card-value {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
}

.stat-card-label {
  font-size: 12px;
  color: rgba(255,255,255,0.5);
}

.usuarios-table {
  width: 100%;
  border-collapse: collapse;
  background: #1e1e1e;
  border-radius: 12px;
  overflow: hidden;
}

.usuarios-table th {
  text-align: left;
  padding: 12px 16px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: rgba(255,255,255,0.4);
  border-bottom: 1px solid rgba(255,255,255,0.08);
}

.usuarios-table td {
  padding: 12px 16px;
  font-size: 13px;
  color: rgba(255,255,255,0.85);
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

.usuarios-table tr:last-child td {
  border-bottom: none;
}

.usuarios-table tr:hover td {
  background: rgba(255,255,255,0.03);
}

.modulo-badge-chip {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 20px;
  border: 1px solid;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.usuarios-empty {
  text-align: center;
  color: rgba(255,255,255,0.3);
  padding: 24px !important;
}

.usuarios-acoes {
  text-align: right;
  white-space: nowrap;
}
</style>
