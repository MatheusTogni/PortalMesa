<template>
  <div class="admin-page" style="padding-bottom: 96px">

    <!-- Loading -->
    <div v-if="loading" class="loading-center">
      <v-progress-circular indeterminate color="#F44336" size="40" />
    </div>

    <template v-else>

      <!-- Cards de módulos -->
      <div class="px-4 pt-4">
        <div class="page-subtitle mb-4">Resumo por módulo</div>

        <div
          v-for="mod in modulosCards"
          :key="mod.key"
          class="modulo-card mb-3"
          :style="{ borderLeft: `4px solid ${mod.cor}` }"
          @click="moduloAtivo = mod.key === moduloAtivo ? null : mod.key"
        >
          <div class="modulo-card-header">
            <div class="d-flex align-center" style="gap: 8px">
              <v-icon :color="mod.cor" size="20">{{ mod.icone }}</v-icon>
              <span class="modulo-label" :style="{ color: mod.cor }">{{ mod.label }}</span>
            </div>
            <v-icon size="18" color="rgba(255,255,255,0.4)">
              {{ moduloAtivo === mod.key ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
          </div>

          <!-- Stats roupas -->
          <div v-if="mod.key === 'roupas' && resumo.roupas" class="stats-inline">
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.roupas.total_pessoas }}</span>
              <span class="stat-chip-lbl">Pessoas</span>
            </div>
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.roupas.total_pecas_doadas }}</span>
              <span class="stat-chip-lbl">Peças</span>
            </div>
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.roupas.movimentacoes_ultimo_mes }}</span>
              <span class="stat-chip-lbl">Últ. 30d</span>
            </div>
          </div>

          <!-- Stats familias -->
          <div v-else-if="mod.key === 'familias' && resumo.familias" class="stats-inline">
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.familias.total_familias }}</span>
              <span class="stat-chip-lbl">Famílias</span>
            </div>
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.familias.pessoas_vinculadas }}</span>
              <span class="stat-chip-lbl">Pessoas</span>
            </div>
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.familias.alunos_vinculados }}</span>
              <span class="stat-chip-lbl">Alunos</span>
            </div>
          </div>

          <!-- Stats esportes -->
          <div v-else-if="mod.key === 'esportes' && resumo.esportes" class="stats-inline">
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.esportes.total_atividades }}</span>
              <span class="stat-chip-lbl">Modalidades</span>
            </div>
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.esportes.total_alunos }}</span>
              <span class="stat-chip-lbl">Alunos</span>
            </div>
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.esportes.media_frequencia }}%</span>
              <span class="stat-chip-lbl">Frequência</span>
            </div>
          </div>

          <!-- Stats artes -->
          <div v-else-if="mod.key === 'artes' && resumo.artes" class="stats-inline">
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.artes.total_atividades }}</span>
              <span class="stat-chip-lbl">Técnicas</span>
            </div>
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.artes.total_alunos }}</span>
              <span class="stat-chip-lbl">Alunos</span>
            </div>
            <div class="stat-chip">
              <span class="stat-chip-val">{{ resumo.artes.media_frequencia }}%</span>
              <span class="stat-chip-lbl">Frequência</span>
            </div>
          </div>

          <!-- Expandido: recentes -->
          <div v-if="moduloAtivo === mod.key" class="modulo-recentes">
            <div class="recentes-title">Atividade recente</div>

            <template v-if="mod.key === 'roupas'">
              <div v-if="recentes.roupas?.length">
                <div v-for="item in recentes.roupas" :key="item.id" class="recente-row">
                  <span class="recente-nome">{{ item.pessoa_nome }}</span>
                  <span class="recente-meta">{{ item.total_pecas }} peças · {{ formatDate(item.data) }}</span>
                </div>
              </div>
              <div v-else class="recentes-empty">Nenhuma movimentação</div>
            </template>

            <template v-else-if="mod.key === 'familias'">
              <div v-if="recentes.familias?.length">
                <div v-for="item in recentes.familias" :key="item.id" class="recente-row">
                  <span class="recente-nome">{{ item.nome }}</span>
                  <span class="recente-meta">{{ formatDate(item.data) }}</span>
                </div>
              </div>
              <div v-else class="recentes-empty">Nenhuma família</div>
            </template>

            <template v-else-if="mod.key === 'esportes' || mod.key === 'artes'">
              <div v-if="chamadasDoModulo(mod.key).length">
                <div v-for="item in chamadasDoModulo(mod.key)" :key="item.id" class="recente-row">
                  <span class="recente-nome">{{ item.atividade_nome }}</span>
                  <span class="recente-meta">{{ item.total_presentes }} presentes · {{ formatDate(item.data) }}</span>
                </div>
              </div>
              <div v-else class="recentes-empty">Nenhuma chamada</div>
            </template>
          </div>
        </div>
      </div>

      <!-- Usuários -->
      <div class="px-4 mt-2">
        <div class="d-flex align-center justify-space-between mb-3">
          <div class="page-subtitle mb-0">Usuários do sistema</div>
          <v-btn size="small" variant="flat" color="#F44336" rounded="lg" class="text-none" prepend-icon="mdi-plus" @click="abrirCriar">
            Novo
          </v-btn>
        </div>
        <div v-for="u in usuarios" :key="u.id" class="usuario-row">
          <div class="usuario-info">
            <v-avatar size="34" :style="{ background: corDoModulo(u.modulo) }">
              <v-icon size="18" color="white">mdi-account</v-icon>
            </v-avatar>
            <div>
              <div class="usuario-nome">{{ u.nome }}</div>
              <div class="usuario-login">{{ u.login }}</div>
            </div>
          </div>
          <div class="d-flex align-center" style="gap: 4px">
            <v-chip size="x-small" :color="corDoModulo(u.modulo)" variant="tonal">{{ u.modulo ?? '—' }}</v-chip>
            <v-btn icon size="x-small" variant="text" color="rgba(255,255,255,0.4)" @click="abrirEditar(u)">
              <v-icon size="15">mdi-pencil-outline</v-icon>
            </v-btn>
            <v-btn icon size="x-small" variant="text" color="rgba(255,255,255,0.4)" @click="abrirSenha(u)">
              <v-icon size="15">mdi-lock-outline</v-icon>
            </v-btn>
            <v-btn icon size="x-small" variant="text" color="error" @click="abrirDeletar(u)">
              <v-icon size="15">mdi-delete-outline</v-icon>
            </v-btn>
          </div>
        </div>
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
  </div>
</template>

<script setup>
import { ref, onMounted, defineAsyncComponent } from 'vue'
import { adminApi } from '@/api/admin.api'
import { useSnackbarStore } from '@/stores/snackbar.store'

const UsuarioFormDialog = defineAsyncComponent(() => import('@/components/UsuarioFormDialog.vue'))

const snackbar = useSnackbarStore()

const loading = ref(false)
const moduloAtivo = ref(null)
const resumo = ref({})
const recentes = ref({})
const usuarios = ref([])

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

const modulosCards = [
  { key: 'roupas',   label: 'Roupas',   cor: '#1565C0', icone: 'mdi-hanger' },
  { key: 'familias', label: 'Famílias', cor: '#4DB6AC', icone: 'mdi-home-heart' },
  { key: 'esportes', label: 'Esportes', cor: '#FF9800', icone: 'mdi-trophy-outline' },
  { key: 'artes',    label: 'Artes',    cor: '#9C27B0', icone: 'mdi-palette-outline' },
]

function chamadasDoModulo(modulo) {
  return (recentes.value.chamadas ?? []).filter(c => c.modulo === modulo)
}

function corDoModulo(modulo) {
  const map = { roupas: '#1565C0', familias: '#4DB6AC', esportes: '#FF9800', artes: '#9C27B0', admin: '#F44336' }
  return map[modulo] ?? '#757575'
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

onMounted(loadData)
</script>

<style scoped>
.admin-page {
  background: #121212;
  min-height: 100vh;
}

.loading-center {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 60vh;
}

.page-subtitle {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: rgba(255,255,255,0.35);
}

.modulo-card {
  background: #1e1e1e;
  border-radius: 10px;
  padding: 14px;
  cursor: pointer;
}

.modulo-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.modulo-label {
  font-size: 14px;
  font-weight: 600;
}

.stats-inline {
  display: flex;
  gap: 12px;
}

.stat-chip {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(255,255,255,0.05);
  border-radius: 8px;
  padding: 6px 12px;
  min-width: 60px;
}

.stat-chip-val {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
}

.stat-chip-lbl {
  font-size: 10px;
  color: rgba(255,255,255,0.4);
  margin-top: 2px;
}

.modulo-recentes {
  margin-top: 14px;
  border-top: 1px solid rgba(255,255,255,0.06);
  padding-top: 12px;
}

.recentes-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: rgba(255,255,255,0.3);
  margin-bottom: 8px;
}

.recente-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px solid rgba(255,255,255,0.04);
}

.recente-row:last-child {
  border-bottom: none;
}

.recente-nome {
  font-size: 13px;
  color: #fff;
}

.recente-meta {
  font-size: 12px;
  color: rgba(255,255,255,0.4);
}

.recentes-empty {
  font-size: 12px;
  color: rgba(255,255,255,0.25);
  text-align: center;
  padding: 8px 0;
}

.usuario-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}

.usuario-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.usuario-nome {
  font-size: 14px;
  color: #fff;
  font-weight: 500;
}

.usuario-login {
  font-size: 12px;
  color: rgba(255,255,255,0.4);
}
</style>
