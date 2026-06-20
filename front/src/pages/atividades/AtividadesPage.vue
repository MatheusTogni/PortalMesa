<template>
  <div class="px-5 pt-6" style="padding-bottom: 96px">

    <v-card rounded="xl" class="action-card" :style="{ border: `1.5px solid ${cfg.cor}` }" @click="novaAtividadeOpen = true" ripple>
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" :style="{ background: `rgba(${cfg.corRgb},0.2)`, flexShrink: 0 }">
          <v-icon size="32" :color="cfg.cor">{{ cfg.icone }}</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">{{ cfg.novaAtividadeLabel }}</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Adicionar nova {{ cfg.labelAtividade.toLowerCase() }}</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <v-card rounded="xl" class="action-card mt-4" :style="{ border: `1.5px solid ${cfg.cor}` }" @click="abrirLista" ripple>
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" :style="{ background: `rgba(${cfg.corRgb},0.2)`, flexShrink: 0 }">
          <v-icon size="32" :color="cfg.cor">mdi-clipboard-list-outline</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Lista de {{ cfg.labelAtividades }}</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Ver e gerenciar {{ cfg.labelAtividades.toLowerCase() }}</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Dialog lista -->
    <v-dialog v-model="listaOpen" max-width="500" scrollable>
      <v-card rounded="xl" :style="{ backgroundColor: '#141E2B', border: `1.5px solid ${cfg.cor}`, maxHeight: '85vh', display: 'flex', flexDirection: 'column' }">
        <v-card-title class="px-4 pt-4 pb-2" style="display: flex; align-items: center; justify-content: space-between; flex-shrink: 0">
          <span class="text-subtitle-1 font-weight-bold">{{ cfg.labelAtividades }}</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="listaOpen = false" style="margin-right: -8px" />
        </v-card-title>
        <div class="px-4 pb-3" style="flex-shrink: 0">
          <div style="display: flex; flex-wrap: nowrap; align-items: center; gap: 10px">
            <div style="flex: 1; min-width: 0">
              <v-text-field
                v-model="search"
                :placeholder="`Buscar ${cfg.labelAtividade.toLowerCase()}...`"
                prepend-inner-icon="mdi-magnify"
                clearable
                variant="outlined"
                rounded="xl"
                density="comfortable"
                hide-details
                bg-color="#1E2A3A"
                @update:model-value="debouncedSearch"
                @click:clear="onClear"
              />
            </div>
            <v-btn variant="flat" :color="cfg.cor" rounded="lg" style="height: 48px; width: 48px; min-width: 48px; flex-shrink: 0" @click="novaAtividadeOpen = true" elevation="2">
              <v-icon color="white">mdi-plus</v-icon>
            </v-btn>
          </div>
        </div>
        <v-divider />
        <v-card-text class="pa-4" :style="loading ? 'display: flex; justify-content: center; align-items: center; min-height: 200px' : 'overflow-y: auto'">
          <div v-if="loading">
            <v-progress-circular indeterminate :color="cfg.cor" size="40" />
          </div>
          <div v-else-if="atividades.length === 0" class="text-center py-8">
            <v-icon size="48" color="grey" class="mb-2">{{ cfg.icone }}</v-icon>
            <p class="text-body-2 text-medium-emphasis">Nenhuma {{ cfg.labelAtividade.toLowerCase() }} cadastrada</p>
          </div>
          <div v-else>
            <v-card
              v-for="atividade in atividades"
              :key="atividade.id"
              rounded="xl"
              class="atividade-card mb-3"
              :style="{ border: `1.5px solid ${cfg.cor}` }"
              @click="openDetalhe(atividade)"
              ripple
            >
              <div style="display: flex; align-items: center; gap: 14px; padding: 14px 16px; flex-wrap: nowrap">
                <div class="atividade-icon-wrap" :style="{ background: `rgba(${cfg.corRgb},0.18)` }">
                  <v-icon size="24" :color="cfg.cor">{{ cfg.icone }}</v-icon>
                </div>
                <div style="flex: 1; min-width: 0">
                  <div class="text-body-2 font-weight-bold text-truncate">{{ atividade.nome }}</div>
                  <div v-if="atividade.horario" class="text-caption text-medium-emphasis d-flex align-center" style="gap: 4px">
                    <v-icon size="11">mdi-clock-outline</v-icon> {{ atividade.horario }}
                  </div>
                </div>
                <v-chip size="x-small" rounded="lg" :color="cfg.cor" variant="tonal" style="flex-shrink: 0">
                  {{ atividade.total_alunos }} aluno{{ atividade.total_alunos !== 1 ? 's' : '' }}
                </v-chip>
              </div>
            </v-card>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Dialog detalhe -->
    <v-dialog persistent v-model="detalheOpen" max-width="440">
      <v-card rounded="xl" :style="{ backgroundColor: '#141E2B', border: `1.5px solid ${cfg.cor}` }">
        <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">{{ atividadeSelecionada?.nome }}</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="detalheOpen = false" style="margin-right: -8px" />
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
          <p class="text-body-1 font-weight-bold mb-1">Excluir {{ cfg.labelAtividade.toLowerCase() }}?</p>
          <p class="text-body-2 text-medium-emphasis">Esta ação não pode ser desfeita.</p>
        </v-card-text>
        <v-card-actions class="pa-4" style="gap: 8px">
          <v-btn variant="flat" color="secondary" rounded="lg" class="flex-grow-1 text-none" @click="deleteConfirmOpen = false">Cancelar</v-btn>
          <v-btn variant="flat" color="error" rounded="lg" class="flex-grow-1 text-none" :loading="loadingDelete" @click="deleteAtividade">Excluir</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <EsporteFormDialog v-model="novaAtividadeOpen" :modulo="modulo" @saved="onSaved" />
    <EsporteFormDialog v-model="editarOpen" :atividade="atividadeSelecionada" :modulo="modulo" @saved="onSaved" />
    <VincularAlunoDialog
      v-if="atividadeSelecionada && vincularOpen"
      v-model="vincularOpen"
      :atividade-id="atividadeSelecionada.id"
      :atividade-nome="atividadeSelecionada.nome"
      :modulo="modulo"
      @changed="carregarAtividades"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { atividadesApi } from '@/api/atividades.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { modulosConfig } from '@/config/modulos.js'
import EsporteFormDialog from '@/components/EsporteFormDialog.vue'
import VincularAlunoDialog from '@/components/VincularAlunoDialog.vue'

const snackbar = useSnackbarStore()

const modulo = computed(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return user.modulo ?? 'esportes'
})
const cfg = computed(() => modulosConfig[modulo.value] ?? modulosConfig.esportes)

const listaOpen = ref(false)
const loading = ref(false)
const loadingDelete = ref(false)
const atividades = ref([])
const search = ref('')
const detalheOpen = ref(false)
const novaAtividadeOpen = ref(false)
const editarOpen = ref(false)
const vincularOpen = ref(false)
const deleteConfirmOpen = ref(false)
const atividadeSelecionada = ref(null)
let searchTimer = null

function abrirLista() {
  listaOpen.value = true
  carregarAtividades()
}

async function carregarAtividades() {
  loading.value = true
  try {
    const { data } = await atividadesApi.listAtividades(modulo.value)
    const q = search.value.toLowerCase()
    atividades.value = q ? data.filter(e => e.nome.toLowerCase().includes(q)) : data
  } finally {
    loading.value = false
  }
}

function debouncedSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(carregarAtividades, 400)
}

function onClear() {
  search.value = ''
  carregarAtividades()
}

function openDetalhe(atividade) {
  atividadeSelecionada.value = atividade
  detalheOpen.value = true
}

function openEditar() {
  detalheOpen.value = false
  editarOpen.value = true
}

function openVincular() {
  detalheOpen.value = false
  vincularOpen.value = true
}

async function deleteAtividade() {
  if (!atividadeSelecionada.value) return
  loadingDelete.value = true
  try {
    await atividadesApi.removeAtividade(atividadeSelecionada.value.id)
    snackbar.notify(`${cfg.value.labelAtividade} excluída`, 'success')
    deleteConfirmOpen.value = false
    detalheOpen.value = false
    await carregarAtividades()
  } finally {
    loadingDelete.value = false
  }
}

async function onSaved() {
  snackbar.notify(cfg.value.atividadeSalvaMsg, 'success')
  if (listaOpen.value) await carregarAtividades()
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
.atividade-card {
  background-color: #1E2A3A !important;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.atividade-card:hover {
  transform: translateY(-2px);
}
.atividade-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
</style>
