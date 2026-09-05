<template>
  <div class="px-5 pt-6" style="padding-bottom: 96px">

    <v-card rounded="xl" class="action-card" :style="{ border: `1.5px solid ${cfg.cor}` }" @click="novoAlunoOpen = true" ripple>
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" :style="{ background: `rgba(${cfg.corRgb},0.2)`, flexShrink: 0 }">
          <v-icon size="32" :color="cfg.cor">mdi-account-plus</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Cadastrar Aluno</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Adicionar novo aluno</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <v-card rounded="xl" class="action-card mt-4" :style="{ border: `1.5px solid ${cfg.cor}` }" @click="abrirLista" ripple>
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" :style="{ background: `rgba(${cfg.corRgb},0.2)`, flexShrink: 0 }">
          <v-icon size="32" :color="cfg.cor">mdi-account-group</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Lista de Alunos</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Ver, editar e vincular alunos</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Dialog lista de alunos -->
    <v-dialog v-model="listaOpen" max-width="500">
      <v-card rounded="xl" :style="{ backgroundColor: '#141E2B', border: `1.5px solid ${cfg.cor}`, minHeight: '340px', maxHeight: '85vh', display: 'flex', flexDirection: 'column' }">
        <v-card-title class="px-4 pt-4 pb-2" style="display: flex; align-items: center; justify-content: space-between; flex-shrink: 0">
          <span class="text-subtitle-1 font-weight-bold">Alunos</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="listaOpen = false" style="margin-right: -8px" />
        </v-card-title>
        <div class="px-4 pb-3" style="flex-shrink: 0">
          <div style="display: flex; flex-wrap: nowrap; align-items: center; gap: 10px">
            <div style="flex: 1; min-width: 0">
              <v-text-field
                v-model="search"
                placeholder="Buscar aluno..."
                prepend-inner-icon="mdi-magnify"
                clearable
                variant="outlined"
                rounded="xl"
                density="comfortable"
                hide-details
                bg-color="#1E2A3A"
                @click:clear="onClear"
              />
            </div>
            <v-btn variant="flat" :color="cfg.cor" rounded="lg" style="height: 48px; width: 48px; min-width: 48px; flex-shrink: 0" @click="novoAlunoOpen = true" elevation="2">
              <v-icon color="white">mdi-plus</v-icon>
            </v-btn>
          </div>
        </div>
        <v-divider />
        <v-card-text class="pa-4" :style="loading ? 'display: flex; justify-content: center; align-items: center; min-height: 200px' : 'overflow-y: auto; flex: 1; display: flex; flex-direction: column'">
          <div v-if="loading">
            <v-progress-circular indeterminate :color="cfg.cor" size="40" />
          </div>
          <div v-else-if="alunosFiltrados.length === 0" class="text-center py-8">
            <v-icon size="48" color="grey" class="mb-2">mdi-account-off-outline</v-icon>
            <p class="text-body-2 text-medium-emphasis">Nenhum aluno cadastrado</p>
          </div>
          <div v-else>
            <v-card
              v-for="aluno in alunosFiltrados"
              :key="aluno.id"
              rounded="xl"
              class="aluno-card mb-3"
              :style="{ border: `1.5px solid ${cfg.cor}` }"
              @click="openDetalhe(aluno)"
              ripple
            >
              <div style="display: flex; align-items: center; gap: 14px; padding: 14px 16px; flex-wrap: nowrap">
                <v-avatar size="40" rounded="lg" :style="{ flexShrink: 0, background: cfg.avatarGradient }">
                  <span class="text-white font-weight-bold text-subtitle-2">{{ initials(aluno.nome) }}</span>
                </v-avatar>
                <div style="flex: 1; min-width: 0; overflow: hidden">
                  <div class="font-weight-semibold text-body-2 text-truncate">{{ aluno.nome }}</div>
                  <div v-if="aluno.telefone" class="text-caption text-medium-emphasis d-flex align-center" style="gap: 4px">
                    <v-icon size="11">mdi-phone</v-icon> {{ aluno.telefone }}
                  </div>
                </div>
                <v-icon size="18" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
              </div>
            </v-card>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Dialog detalhe aluno -->
    <v-dialog persistent v-model="detalheOpen" max-width="440">
      <v-card rounded="xl" :style="{ backgroundColor: '#141E2B', border: `1.5px solid ${cfg.cor}` }">
        <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold text-truncate">{{ alunoSelecionado?.nome }}</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="detalheOpen = false" style="margin-right: -8px; flex-shrink: 0" />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-5">
          <div v-if="alunoSelecionado?.telefone" class="d-flex align-center mb-3" style="gap: 8px">
            <v-icon size="16" :color="cfg.cor">mdi-phone-outline</v-icon>
            <span class="text-body-2">{{ alunoSelecionado.telefone }}</span>
          </div>
          <div v-if="alunoSelecionado?.data_nascimento" class="d-flex align-center mb-3" style="gap: 8px">
            <v-icon size="16" :color="cfg.cor">mdi-cake-variant-outline</v-icon>
            <span class="text-body-2">{{ formatDate(alunoSelecionado.data_nascimento) }}</span>
          </div>
          <div v-if="alunoSelecionado?.bairro" class="d-flex align-center mb-3" style="gap: 8px">
            <v-icon size="16" :color="cfg.cor">mdi-map-marker-outline</v-icon>
            <span class="text-body-2">{{ alunoSelecionado.bairro }}</span>
          </div>
          <div v-if="alunoSelecionado?.responsavel" class="d-flex align-center mb-3" style="gap: 8px">
            <v-icon size="16" :color="cfg.cor">mdi-account-supervisor-outline</v-icon>
            <span class="text-body-2">{{ alunoSelecionado.responsavel }}</span>
            <span v-if="alunoSelecionado.telefone_responsavel" class="text-caption text-medium-emphasis">({{ alunoSelecionado.telefone_responsavel }})</span>
          </div>
          <div v-if="alunoSelecionado?.observacoes" class="d-flex align-start mb-3" style="gap: 8px">
            <v-icon size="16" color="grey" style="margin-top: 2px">mdi-note-text-outline</v-icon>
            <span class="text-body-2" style="color: rgba(255,255,255,0.7)">{{ alunoSelecionado.observacoes }}</span>
          </div>
          <div class="mt-3">
            <div class="text-caption text-medium-emphasis mb-2">Oficinas vinculadas</div>
            <div v-if="loadingAtividades" class="d-flex justify-center py-2">
              <v-progress-circular indeterminate :color="cfg.cor" size="24" />
            </div>
            <div v-else-if="atividadesDoAluno.length === 0" class="text-caption" style="color: rgba(255,255,255,0.5)">Nenhuma oficina vinculada</div>
            <div v-else style="display: flex; flex-wrap: wrap; gap: 6px">
              <v-chip v-for="e in atividadesDoAluno" :key="e.id" size="small" :color="e.modulo === 'esportes' ? '#FF9800' : '#9C27B0'" variant="tonal" rounded="lg" :prepend-icon="e.modulo === 'esportes' ? 'mdi-trophy-outline' : 'mdi-palette-outline'">{{ e.nome }}</v-chip>
            </div>
          </div>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4" style="gap: 8px; flex-wrap: wrap">
          <v-btn variant="flat" color="secondary" rounded="lg" class="text-none flex-grow-1" prepend-icon="mdi-pencil-outline" @click="openEditar">Editar</v-btn>
          <v-btn variant="flat" color="error" rounded="lg" class="text-none flex-grow-1" prepend-icon="mdi-delete-outline" :loading="loadingDelete" @click="deleteConfirmOpen = true">Excluir</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Confirm delete -->
    <v-dialog v-model="deleteConfirmOpen" max-width="340" persistent>
      <v-card rounded="xl" style="background-color: #141E2B; border: 1.5px solid #EF5350">
        <v-card-text class="pa-6 text-center">
          <v-icon size="44" color="error" class="mb-3">mdi-alert-outline</v-icon>
          <p class="text-body-1 font-weight-bold mb-1">Remover aluno?</p>
          <p class="text-body-2 text-medium-emphasis">O aluno será desativado do sistema.</p>
        </v-card-text>
        <v-card-actions class="pa-4" style="gap: 8px">
          <v-btn variant="flat" color="secondary" rounded="lg" class="flex-grow-1 text-none" @click="deleteConfirmOpen = false">Cancelar</v-btn>
          <v-btn variant="flat" color="error" rounded="lg" class="flex-grow-1 text-none" :loading="loadingDelete" @click="deleteAluno">Remover</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <AlunoFormDialog v-model="novoAlunoOpen" :modulo="modulo" @saved="onAlunoSalvo" />
    <AlunoFormDialog v-model="editarOpen" :aluno="alunoSelecionado" :modulo="modulo" @saved="onAlunoEditado" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { atividadesApi } from '@/api/atividades.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { modulosConfig } from '@/config/modulos.js'
import AlunoFormDialog from '@/components/AlunoFormDialog.vue'

const snackbar = useSnackbarStore()

const modulo = computed(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return user.modulo ?? 'esportes'
})
const cfg = computed(() => modulosConfig[modulo.value] ?? modulosConfig.esportes)

const listaOpen = ref(false)
const loading = ref(false)
const loadingDelete = ref(false)
const loadingAtividades = ref(false)
const alunos = ref([])
const atividadesDoAluno = ref([])
const search = ref('')
const detalheOpen = ref(false)
const novoAlunoOpen = ref(false)
const editarOpen = ref(false)
const deleteConfirmOpen = ref(false)
const alunoSelecionado = ref(null)

const alunosFiltrados = computed(() => {
  if (!search.value) return alunos.value
  const q = search.value.toLowerCase()
  return alunos.value.filter(a => a.nome.toLowerCase().includes(q))
})

function abrirLista() {
  listaOpen.value = true
  carregarAlunos()
}

async function carregarAlunos() {
  loading.value = true
  try {
    const { data } = await atividadesApi.listAlunos()
    alunos.value = data
  } finally {
    loading.value = false
  }
}

function onClear() {
  search.value = ''
}

async function openDetalhe(aluno) {
  alunoSelecionado.value = aluno
  detalheOpen.value = true
  loadingAtividades.value = true
  try {
    const { data } = await atividadesApi.atividadesByAluno(aluno.id)
    atividadesDoAluno.value = data
  } finally {
    loadingAtividades.value = false
  }
}

function openEditar() {
  detalheOpen.value = false
  editarOpen.value = true
}

async function deleteAluno() {
  if (!alunoSelecionado.value) return
  loadingDelete.value = true
  try {
    await atividadesApi.removeAluno(alunoSelecionado.value.id)
    snackbar.notify('Aluno removido', 'success')
    deleteConfirmOpen.value = false
    detalheOpen.value = false
    await carregarAlunos()
  } finally {
    loadingDelete.value = false
  }
}

function onAlunoSalvo() {
  snackbar.notify('Aluno cadastrado com sucesso!', 'success')
  if (listaOpen.value) carregarAlunos()
}

function onAlunoEditado() {
  snackbar.notify('Aluno atualizado!', 'success')
  detalheOpen.value = false
  carregarAlunos()
}

function initials(nome) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

function formatDate(str) {
  if (!str) return ''
  return new Date(str).toLocaleDateString('pt-BR')
}
</script>

<style scoped>
.action-card {
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.action-card:hover {
  transform: translateY(-2px);
}
.action-icon-wrap {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.aluno-card {
  background-color: #1E2A3A !important;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.aluno-card:hover {
  transform: translateY(-2px);
}
</style>
