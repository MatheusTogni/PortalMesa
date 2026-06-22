<template>
  <v-dialog persistent v-model="dialog" max-width="560" scrollable>
    <v-card rounded="xl" class="relatorio-card" style="background-color: #141E2B; max-height: 85vh" :style="{ border: `1.5px solid ${props.moduloInicial === 'artes' ? '#9C27B0' : '#FF9800'}` }">
      <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
        <span class="text-subtitle-1 font-weight-bold">Relatório de Frequência</span>
        <v-btn icon="mdi-close" variant="text" size="large" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-5" style="overflow-y: auto">
        <!-- Filtros -->
        <v-autocomplete
          v-model="filtroAtividade"
          :items="[{ id: '', nome: 'Todas as atividades' }, ...atividadesFiltradas]"
          item-title="nome"
          item-value="id"
          label="Atividade"
          :prepend-inner-icon="filtroModulo === 'esportes' ? 'mdi-trophy-outline' : 'mdi-palette-outline'"
          variant="outlined"
          rounded="lg"
          density="comfortable"
          bg-color="#1E2A3A"
          hide-details
          class="mb-3"
          @update:model-value="carregarRelatorio"
        />
        <v-autocomplete
          v-model="filtroAluno"
          :items="[{ id: '', nome: 'Todos os alunos' }, ...alunos]"
          item-title="nome"
          item-value="id"
          label="Aluno"
          prepend-inner-icon="mdi-account-group"
          variant="outlined"
          rounded="lg"
          density="comfortable"
          bg-color="#1E2A3A"
          hide-details
          class="mb-4"
          @update:model-value="carregarRelatorio"
        />

        <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 160px">
          <v-progress-circular indeterminate color="primary" size="44" />
        </div>

        <div v-else-if="relatorio.length === 0" class="text-center py-8">
          <v-icon size="48" color="grey" class="mb-2">mdi-chart-line-variant</v-icon>
          <p class="text-body-2 text-medium-emphasis">Nenhum dado encontrado</p>
        </div>

        <div v-else>
          <div class="resumo-grid mb-4">
            <div class="resumo-card">
              <v-icon size="22" color="#7EB8FF" class="mb-1">mdi-account-group</v-icon>
              <span class="resumo-num">{{ alunosUnicos }}</span>
              <span class="resumo-label">Alunos</span>
            </div>
            <div class="resumo-card">
              <v-icon size="22" color="#FF9800" class="mb-1">mdi-whistle-outline</v-icon>
              <span class="resumo-num">{{ totalAulas }}</span>
              <span class="resumo-label">Aulas</span>
            </div>
            <div class="resumo-card">
              <v-icon size="22" color="success" class="mb-1">mdi-check-circle-outline</v-icon>
              <span class="resumo-num">{{ mediaFrequencia }}%</span>
              <span class="resumo-label">Freq. média</span>
            </div>
          </div>

          <div class="freq-list">
            <div
              v-for="(row, i) in relatorioOrdenado"
              :key="`${row.aluno_id}-${row.atividade_id}`"
              class="freq-row fade-in"
              :style="{ animationDelay: `${i * 40}ms` }"
            >
              <div style="display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0">
                <v-avatar size="36" rounded="lg" style="flex-shrink: 0; background: linear-gradient(135deg, #3E7DCA, #576470)">
                  <span class="text-white font-weight-bold" style="font-size: 11px">{{ initials(row.aluno_nome) }}</span>
                </v-avatar>
                <div style="flex: 1; min-width: 0">
                  <div class="text-body-2 font-weight-bold text-truncate">{{ row.aluno_nome }}</div>
                  <div style="display: flex; align-items: center; gap: 4px">
                    <v-icon size="11" :color="row.modulo === 'esportes' ? '#FF9800' : '#9C27B0'">
                      {{ row.modulo === 'esportes' ? 'mdi-trophy-outline' : 'mdi-palette-outline' }}
                    </v-icon>
                    <span class="text-caption text-medium-emphasis">{{ row.atividade_nome }}</span>
                  </div>
                </div>
              </div>
              <div style="flex-shrink: 0; text-align: right">
                <div class="text-body-2 font-weight-bold" :style="{ color: freqColor(row.percentual_frequencia) }">
                  {{ row.percentual_frequencia }}%
                </div>
                <div class="text-caption" style="color: rgba(255,255,255,0.55)">
                  {{ row.total_presencas }}/{{ row.total_aulas }} aulas
                </div>
              </div>
            </div>
          </div>
        </div>
      </v-card-text>

      <v-divider />
      <v-card-actions class="pa-4">
        <v-btn variant="flat" color="error" @click="dialog = false" class="flex-grow-1 text-none" rounded="lg">Fechar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { atividadesApi } from '@/api/atividades.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
const snackbar = useSnackbarStore()

const props = defineProps({
  modelValue: Boolean,
  moduloInicial: String,
})

const moduloCor = computed(() => props.moduloInicial === 'artes' ? '#9C27B0' : '#FF9800')

const emit = defineEmits(['update:modelValue'])

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)
const todasAtividades = ref([])
const alunos = ref([])
const relatorio = ref([])
const filtroModulo = ref('')
const filtroAtividade = ref('')
const filtroAluno = ref('')

const atividadesFiltradas = computed(() =>
  todasAtividades.value.filter((a) => a.modulo === filtroModulo.value),
)

watch(
  () => props.modelValue,
  async (open) => {
    if (open) {
      filtroModulo.value = props.moduloInicial ?? ''
      filtroAtividade.value = ''
      filtroAluno.value = ''
      const [esp, alu] = await Promise.all([
        atividadesApi.listAtividades(),
        atividadesApi.listAlunos(),
      ])
      todasAtividades.value = esp.data
      alunos.value = alu.data
      await carregarRelatorio()
    }
  },
)

async function carregarRelatorio() {
  loading.value = true
  try {
    const { data } = await atividadesApi.relatorioFrequencia(
      filtroAtividade.value || undefined,
      filtroAluno.value || undefined,
      filtroModulo.value || undefined,
    )
    relatorio.value = data
  } catch {
    snackbar.notify('Erro ao carregar relatório', 'error')
  } finally {
    loading.value = false
  }
}

const relatorioOrdenado = computed(() =>
  [...relatorio.value].sort((a, b) => b.percentual_frequencia - a.percentual_frequencia),
)

const alunosUnicos = computed(() => new Set(relatorio.value.map((r) => r.aluno_id)).size)
const totalAulas = computed(() => {
  const max = new Map()
  for (const r of relatorio.value) {
    const cur = max.get(r.atividade_id) ?? 0
    if (r.total_aulas > cur) max.set(r.atividade_id, r.total_aulas)
  }
  return [...max.values()].reduce((s, v) => s + v, 0)
})
const mediaFrequencia = computed(() => {
  if (relatorio.value.length === 0) return 0
  const avg = relatorio.value.reduce((s, r) => s + Number(r.percentual_frequencia), 0) / relatorio.value.length
  return Math.round(avg * 10) / 10
})

function freqColor(pct) {
  if (pct >= 75) return '#4CAF7D'
  if (pct >= 50) return '#FFB300'
  return '#EF5350'
}

function initials(nome) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}
</script>

<style scoped>
.relatorio-card.v-card {
  border: 1.5px solid v-bind(moduloCor) !important;
  background-color: #141E2B !important;
}

.resumo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.resumo-card {
  background: #1E2A3A;
  border: 1.5px solid rgba(62, 125, 202, 0.4);
  border-radius: 12px;
  padding: 12px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.resumo-num { font-size: 20px; font-weight: 700; color: white; line-height: 1; margin-bottom: 2px; }
.resumo-label { font-size: 11px; color: rgba(255, 255, 255, 0.6); }

.freq-list { display: flex; flex-direction: column; gap: 6px; }

.freq-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 10px;
  background: #1E2A3A;
  border: 1.5px solid rgba(62, 125, 202, 0.25);
  animation: fadeSlideUp 0.3s ease both;
}

@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
