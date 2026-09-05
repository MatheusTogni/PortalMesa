<template>
  <div class="px-5 pt-6" style="padding-bottom: 96px">

    <v-card rounded="xl" class="action-card" :style="{ border: `1.5px solid ${cfg.cor}` }" @click="chamadaOpen = true" ripple>
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(76,175,125,0.2); flex-shrink: 0">
          <v-icon size="32" color="#4CAF7D">mdi-clipboard-check-outline</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Nova Chamada</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Registrar presença de alunos</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <v-card rounded="xl" class="action-card mt-4" :style="{ border: `1.5px solid ${cfg.cor}` }" @click="verChamadasOpen = true" ripple>
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" :style="{ background: `rgba(${cfg.corRgb},0.2)`, flexShrink: 0 }">
          <v-icon size="32" :color="cfg.cor">mdi-clipboard-list-outline</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Ver Chamadas</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Histórico de frequência</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <ChamadaDialog v-model="chamadaOpen" :modulo="modulo" @saved="onChamadaSalva" />
    <ChamadaDialog v-model="chamadaEditOpen" :chamada="chamadaEditando" :modulo="modulo" @saved="onChamadaEditada" />

    <!-- Modal ver chamadas -->
    <v-dialog v-model="verChamadasOpen" max-width="500" scrollable>
      <v-card rounded="xl" :style="{ backgroundColor: '#141E2B', border: `1.5px solid ${cfg.cor}`, maxHeight: '80vh' }">
        <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Chamadas Registradas</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="verChamadasOpen = false" style="margin-right: -8px" />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4" :style="loadingChamadas ? 'display: flex; justify-content: center; align-items: center; min-height: 200px' : ''">
          <div v-if="loadingChamadas">
            <v-progress-circular indeterminate :color="cfg.cor" size="40" />
          </div>
          <div v-else-if="chamadas.length === 0" class="text-center py-8">
            <v-icon size="48" color="grey" class="mb-2">mdi-clipboard-text-off-outline</v-icon>
            <p class="text-body-2 text-medium-emphasis">Nenhuma chamada registrada</p>
          </div>
          <div v-else>
            <v-card
              v-for="chamada in chamadas"
              :key="chamada.id"
              rounded="xl"
              class="chamada-card mb-3"
              :style="{ border: `1.5px solid rgba(${cfg.corRgb},0.35)` }"
              style="cursor: pointer"
              @click="openDetalhe(chamada)"
            >
              <div style="padding: 14px 16px">
                <div class="d-flex align-center justify-space-between mb-2">
                  <v-chip size="x-small" :color="cfg.cor" variant="tonal" rounded="lg" style="font-weight: 700">
                    {{ chamada.atividade_nome }}
                  </v-chip>
                  <span class="text-caption text-medium-emphasis">{{ formatDate(chamada.data_aula) }}</span>
                </div>
                <div class="d-flex align-center" style="gap: 6px">
                  <v-chip size="x-small" color="success" variant="flat" rounded="lg" style="font-weight: 700; font-size: 10px">
                    <v-icon start size="10">mdi-check-circle-outline</v-icon>
                    {{ chamada.total_presentes }} presentes
                  </v-chip>
                </div>
                <div v-if="chamada.observacoes" class="text-caption mt-2" style="color: rgba(255,255,255,0.6)">
                  {{ chamada.observacoes }}
                </div>
              </div>
            </v-card>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Modal detalhe chamada -->
    <v-dialog v-model="detalheOpen" max-width="460" scrollable>
      <v-card rounded="xl" :style="{ backgroundColor: '#141E2B', border: `1.5px solid ${cfg.cor}`, maxHeight: '85vh' }">
        <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
          <div style="display: flex; flex-direction: column; gap: 2px; padding: 12px 0">
            <span class="text-subtitle-1 font-weight-bold">{{ chamadaSelecionada?.atividade_nome }}</span>
            <span class="text-caption text-medium-emphasis">{{ chamadaSelecionada ? formatDate(chamadaSelecionada.data_aula) : '' }}</span>
          </div>
          <v-btn icon="mdi-close" variant="text" size="large" @click="detalheOpen = false" style="margin-right: -8px; flex-shrink: 0" />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4" :style="loadingDetalhe ? 'display: flex; justify-content: center; align-items: center; min-height: 200px' : ''">
          <div v-if="loadingDetalhe">
            <v-progress-circular indeterminate :color="cfg.cor" size="40" />
          </div>
          <div v-else-if="detalhe">
            <div v-if="detalhe.observacoes" class="mb-4 pa-3" style="background: rgba(255,255,255,0.05); border-radius: 10px">
              <span class="text-caption text-medium-emphasis">Observações: </span>
              <span class="text-caption">{{ detalhe.observacoes }}</span>
            </div>
            <div class="mb-1 text-body-2 font-weight-bold d-flex align-center" style="gap: 6px">
              <v-icon size="16" color="success">mdi-check-circle-outline</v-icon>
              Presentes ({{ detalhe.frequencias.filter(f => f.presente).length }})
            </div>
            <div v-if="detalhe.frequencias.filter(f => f.presente).length === 0" class="text-caption text-medium-emphasis mb-4 pl-1">Nenhum presente</div>
            <div v-else style="display: flex; flex-wrap: wrap; gap: 6px" class="mb-4">
              <v-chip v-for="f in detalhe.frequencias.filter(f => f.presente)" :key="f.aluno_id" size="small" color="success" variant="tonal" rounded="lg">
                {{ f.aluno_nome }}
              </v-chip>
            </div>
            <div class="mb-1 text-body-2 font-weight-bold d-flex align-center" style="gap: 6px">
              <v-icon size="16" color="error">mdi-close-circle-outline</v-icon>
              Faltas ({{ detalhe.frequencias.filter(f => !f.presente).length }})
            </div>
            <div v-if="detalhe.frequencias.filter(f => !f.presente).length === 0" class="text-caption text-medium-emphasis pl-1">Nenhuma falta</div>
            <div v-else style="display: flex; flex-wrap: wrap; gap: 6px">
              <v-chip v-for="f in detalhe.frequencias.filter(f => !f.presente)" :key="f.aluno_id" size="small" color="error" variant="tonal" rounded="lg">
                {{ f.aluno_nome }}
              </v-chip>
            </div>
          </div>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4" style="gap: 8px">
          <v-btn variant="flat" :color="cfg.cor" style="color: white" prepend-icon="mdi-pencil-outline" rounded="lg" class="flex-grow-1 text-none" @click="editarChamada">Editar</v-btn>
          <v-btn variant="flat" color="secondary" rounded="lg" class="flex-grow-1 text-none" @click="detalheOpen = false">Fechar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { atividadesApi } from '@/api/atividades.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { modulosConfig } from '@/config/modulos.js'
import ChamadaDialog from '@/components/ChamadaDialog.vue'

const snackbar = useSnackbarStore()

const modulo = computed(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return user.modulo ?? 'esportes'
})
const cfg = computed(() => modulosConfig[modulo.value] ?? modulosConfig.esportes)

const chamadaOpen = ref(false)
const verChamadasOpen = ref(false)
const loadingChamadas = ref(false)
const chamadas = ref([])
const detalheOpen = ref(false)
const loadingDetalhe = ref(false)
const chamadaSelecionada = ref(null)
const detalhe = ref(null)
const chamadaEditOpen = ref(false)
const chamadaEditando = ref(null)

watch(verChamadasOpen, (val) => {
  if (val) carregarChamadas()
})

async function carregarChamadas() {
  loadingChamadas.value = true
  try {
    const { data } = await atividadesApi.listChamadas(undefined, modulo.value)
    chamadas.value = data
  } finally {
    loadingChamadas.value = false
  }
}

async function openDetalhe(chamada) {
  chamadaSelecionada.value = chamada
  detalhe.value = null
  detalheOpen.value = true
  loadingDetalhe.value = true
  try {
    const { data } = await atividadesApi.getChamada(chamada.id)
    detalhe.value = data
  } finally {
    loadingDetalhe.value = false
  }
}

function onChamadaSalva() {
  snackbar.notify('Chamada registrada com sucesso!', 'success')
  if (verChamadasOpen.value) carregarChamadas()
}

function editarChamada() {
  chamadaEditando.value = detalhe.value ?? chamadaSelecionada.value
  detalheOpen.value = false
  chamadaEditOpen.value = true
}

function onChamadaEditada() {
  snackbar.notify('Chamada atualizada!', 'success')
  if (verChamadasOpen.value) carregarChamadas()
}

function formatDate(str) {
  if (!str) return ''
  const [y, m, d] = str.split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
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
.chamada-card {
  background-color: #1E2A3A !important;
}
</style>
