<template>
  <div class="px-5 pt-6" style="padding-bottom: 96px">

    <v-card
      rounded="xl"
      class="action-card"
      @click="chamadaOpen = true"
      ripple
    >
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

    <v-card
      rounded="xl"
      class="action-card mt-4"
      @click="verChamadasOpen = true"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(206,147,216,0.18); flex-shrink: 0">
          <v-icon size="32" color="#CE93D8">mdi-clipboard-list-outline</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Ver Chamadas</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Histórico de frequência</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <ChamadaDialog v-model="chamadaOpen" modulo="artes" @saved="onChamadaSalva" />

    <!-- Modal ver chamadas -->
    <v-dialog v-model="verChamadasOpen" max-width="500" scrollable>
      <v-card rounded="xl" style="background-color: #3B4855; border: 1.5px solid #CE93D8; max-height: 80vh">
        <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Chamadas Registradas</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="verChamadasOpen = false" style="margin-right: -8px" />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <div v-if="loadingChamadas" class="d-flex justify-center py-8">
            <v-progress-circular indeterminate color="purple" size="40" />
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
            >
              <div style="padding: 14px 16px">
                <div class="d-flex align-center justify-space-between mb-2">
                  <v-chip size="x-small" color="purple" variant="tonal" rounded="lg" style="font-weight: 700">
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
  </div>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'
import { atividadesApi, type Chamada } from '@/api/atividades.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
import ChamadaDialog from '@/components/ChamadaDialog.vue'

const snackbar = useSnackbarStore()
const chamadaOpen = ref(false)
const verChamadasOpen = ref(false)
const loadingChamadas = ref(false)
const chamadas = ref<Chamada[]>([])

watch(verChamadasOpen, (val) => {
  if (val) carregarChamadas()
})

async function carregarChamadas() {
  loadingChamadas.value = true
  try {
    const { data } = await atividadesApi.listChamadas(undefined, 'artes')
    chamadas.value = data
  } finally {
    loadingChamadas.value = false
  }
}

function onChamadaSalva() {
  snackbar.notify('Chamada registrada com sucesso!', 'success')
}

function formatDate(str: string) {
  if (!str) return ''
  const [y, m, d] = str.split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}
</script>

<style scoped>
.action-card {
  cursor: pointer;
  border: 3px solid #9C27B0;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(206, 147, 216, 0.25) !important;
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
  background-color: #47535F !important;
  border: 1.5px solid rgba(206, 147, 216, 0.35) !important;
}
</style>
