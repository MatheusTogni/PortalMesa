<template>
  <div class="px-5 pt-4 pb-6">

    <div class="grid-acoes">
      <div class="acao-card" @click="chamadaOpen = true">
        <div class="acao-icon" style="background: rgba(76,175,125,0.18)">
          <v-icon size="28" color="#4CAF7D">mdi-clipboard-check-outline</v-icon>
        </div>
        <div class="text-body-2 font-weight-bold mt-2">Nova Chamada</div>
        <div class="text-caption" style="color: rgba(255,255,255,0.6)">Iniciar chamada de aula</div>
      </div>

      <div class="acao-card" @click="$router.push('/artes-lista')">
        <div class="acao-icon" style="background: rgba(206,147,216,0.18)">
          <v-icon size="28" color="#CE93D8">mdi-palette-outline</v-icon>
        </div>
        <div class="text-body-2 font-weight-bold mt-2">Artes</div>
        <div class="text-caption" style="color: rgba(255,255,255,0.6)">Gerenciar oficinas</div>
      </div>

      <div class="acao-card" @click="$router.push('/artes-alunos')">
        <div class="acao-icon" style="background: rgba(206,147,216,0.18)">
          <v-icon size="28" color="#CE93D8">mdi-account-group</v-icon>
        </div>
        <div class="text-body-2 font-weight-bold mt-2">Alunos</div>
        <div class="text-caption" style="color: rgba(255,255,255,0.6)">Lista de alunos</div>
      </div>

      <div class="acao-card" @click="relatorioOpen = true">
        <div class="acao-icon" style="background: rgba(206,147,216,0.18)">
          <v-icon size="28" color="#CE93D8">mdi-chart-bar</v-icon>
        </div>
        <div class="text-body-2 font-weight-bold mt-2">Relatório</div>
        <div class="text-caption" style="color: rgba(255,255,255,0.6)">Frequência dos alunos</div>
      </div>
    </div>

    <div class="mt-5">
      <div v-if="loading" class="d-flex justify-center py-6">
        <v-progress-circular indeterminate color="purple" size="40" />
      </div>
      <div v-else>
        <p class="section-label">Últimas chamadas</p>
        <div v-if="chamadas.length === 0" class="text-center py-6">
          <v-icon size="48" color="grey" class="mb-2">mdi-clipboard-text-off-outline</v-icon>
          <p class="text-body-2 text-medium-emphasis">Nenhuma chamada registrada</p>
        </div>
        <v-card
          v-for="chamada in chamadas.slice(0, 5)"
          :key="chamada.id"
          rounded="xl"
          class="chamada-card mb-3"
        >
          <div style="padding: 14px 16px">
            <div class="d-flex align-center justify-space-between mb-1">
              <v-chip size="x-small" color="purple" variant="tonal" rounded="lg" style="font-weight: 700">
                {{ chamada.atividade_nome }}
              </v-chip>
              <v-chip size="x-small" variant="tonal" rounded="lg" style="background-color: #EC6408; font-size: 10px">
                {{ formatDate(chamada.data_aula) }}
              </v-chip>
            </div>
            <div class="d-flex align-center mt-2" style="gap: 6px">
              <v-chip size="x-small" color="success" variant="flat" rounded="lg" style="font-weight: 700; font-size: 10px">
                <v-icon start size="10">mdi-check-circle-outline</v-icon>
                {{ chamada.total_presentes }} presentes
              </v-chip>
            </div>
          </div>
        </v-card>
      </div>
    </div>

    <ChamadaDialog v-model="chamadaOpen" modulo="artes" @saved="onChamadaSalva" />
    <RelatorioEsportesDialog v-model="relatorioOpen" modulo-inicial="artes" />
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { atividadesApi, type Chamada } from '@/api/atividades.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
import ChamadaDialog from '@/components/ChamadaDialog.vue'
import RelatorioEsportesDialog from '@/components/RelatorioEsportesDialog.vue'

const snackbar = useSnackbarStore()
const loading = ref(false)
const chamadas = ref<Chamada[]>([])
const chamadaOpen = ref(false)
const relatorioOpen = ref(false)

onMounted(carregarChamadas)

async function carregarChamadas() {
  loading.value = true
  try {
    const { data } = await atividadesApi.listChamadas(undefined, 'artes')
    chamadas.value = data
  } finally {
    loading.value = false
  }
}

function onChamadaSalva() {
  snackbar.notify('Chamada registrada!', 'success')
  carregarChamadas()
}

function formatDate(str: string) {
  if (!str) return ''
  const [y, m, d] = str.split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}
</script>

<style scoped>
.grid-acoes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.acao-card {
  background-color: #47535F;
  border: 2px solid #9C27B0;
  border-radius: 16px;
  padding: 18px 16px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.acao-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(206, 147, 216, 0.25);
}

.acao-icon {
  width: 54px;
  height: 54px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 12px;
}

.chamada-card {
  background-color: #47535F !important;
  border: 1.5px solid rgba(206, 147, 216, 0.35) !important;
}
</style>
