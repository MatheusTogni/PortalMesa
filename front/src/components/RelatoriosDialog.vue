<template>
  <v-dialog persistent v-model="dialog" max-width="520" scrollable>
    <v-card rounded="xl" style="background-color: #141E2B; border: 2px solid #3E7DCA; max-height: 88vh">
      <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between; min-height: 56px">
        <div style="display: flex; align-items: center; gap: 10px">
          <v-icon color="#7EB8FF" size="20">mdi-chart-bar</v-icon>
          <span class="text-subtitle-1 font-weight-bold">Relatórios Personalizados</span>
        </div>
        <v-btn icon="mdi-close" variant="text" size="large" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-4" style="overflow-y: auto">

        <div v-if="loading" class="d-flex justify-center align-center py-12">
          <v-progress-circular indeterminate color="primary" size="48" />
        </div>

        <template v-else>

          <!-- Bairros -->
          <p class="report-title mb-3">
            <v-icon size="13" color="#7EB8FF" style="margin-right: 5px">mdi-map-marker</v-icon>
            Bairros com mais doações
          </p>
          <div v-if="bairroRanking.length === 0" class="empty-report">Sem dados registrados</div>
          <div v-for="(item, i) in bairroRanking" :key="item.bairro" class="ranking-row mb-2">
            <span class="rank-num" :style="{ color: rankColor(i) }">{{ i + 1 }}º</span>
            <span class="rank-name">{{ item.bairro }}</span>
            <span class="rank-value">{{ item.total }} peças</span>
          </div>

          <v-divider class="my-4" style="opacity: 0.12" />

          <!-- Pessoas -->
          <p class="report-title mb-3">
            <v-icon size="13" color="#7EB8FF" style="margin-right: 5px">mdi-account-group</v-icon>
            Pessoas que mais buscaram
          </p>
          <div v-if="pessoaRanking.length === 0" class="empty-report">Sem dados registrados</div>
          <div v-for="(item, i) in pessoaRanking" :key="item.nome + i" class="ranking-row mb-2">
            <span class="rank-num" :style="{ color: rankColor(i) }">{{ i + 1 }}º</span>
            <span class="rank-name">{{ item.nome }}</span>
            <span class="rank-value">{{ item.total }} peças</span>
          </div>

          <v-divider class="my-4" style="opacity: 0.12" />

          <!-- Distribuição de peças -->
          <p class="report-title mb-3">
            <v-icon size="13" color="#7EB8FF" style="margin-right: 5px">mdi-hanger</v-icon>
            Distribuição de peças
          </p>
          <div v-if="totalPecas === 0" class="empty-report">Sem dados registrados</div>
          <template v-else>
            <div v-for="item in pecasBreakdown" :key="item.label" class="mb-3">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px">
                <div style="display: flex; align-items: center; gap: 6px">
                  <v-icon size="14" :color="item.color">{{ item.icon }}</v-icon>
                  <span style="font-size: 13px; color: rgba(255,255,255,0.8)">{{ item.label }}</span>
                </div>
                <span style="font-size: 13px; font-weight: 600; color: white">{{ item.value }} <span style="color: rgba(255,255,255,0.4); font-weight: 400">({{ item.pct }}%)</span></span>
              </div>
              <v-progress-linear :model-value="item.pct" :color="item.color" bg-color="rgba(255,255,255,0.07)" rounded height="7" />
            </div>
          </template>

          <v-divider class="my-4" style="opacity: 0.12" />

          <!-- Visitas por pessoa (frequência) -->
          <p class="report-title mb-3">
            <v-icon size="13" color="#7EB8FF" style="margin-right: 5px">mdi-calendar-check</v-icon>
            Frequência de visitas
          </p>
          <div v-if="visitasRanking.length === 0" class="empty-report">Sem dados registrados</div>
          <div v-for="(item, i) in visitasRanking" :key="item.nome + 'v' + i" class="ranking-row mb-2">
            <span class="rank-num" :style="{ color: rankColor(i) }">{{ i + 1 }}º</span>
            <span class="rank-name">{{ item.nome }}</span>
            <span class="rank-value">{{ item.visitas }} {{ item.visitas === 1 ? 'visita' : 'visitas' }}</span>
          </div>

        </template>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { roupasApi } from '@/api/roupas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
const snackbar = useSnackbarStore()

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue'])

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)
const movements = ref([])
const pessoas = ref([])

watch(dialog, async (open) => {
  if (!open) return
  loading.value = true
  try {
    const [movsRes, pessoasRes] = await Promise.all([roupasApi.list(), pessoasApi.list()])
    movements.value = movsRes.data
    pessoas.value = pessoasRes.data
  } catch {
    snackbar.notify('Erro ao carregar relatório', 'error')
  } finally {
    loading.value = false
  }
})

function rankColor(i) {
  if (i === 0) return '#FFD700'
  if (i === 1) return '#C0C0C0'
  if (i === 2) return '#CD7F32'
  return 'rgba(255,255,255,0.4)'
}

const bairroRanking = computed(() => {
  const map = new Map()
  for (const mov of movements.value) {
    const pessoa = pessoas.value.find((p) => p.id === mov.pessoa_id)
    const bairro = pessoa?.bairro?.trim() || 'Não informado'
    const total = mov.qtd_roupas + mov.qtd_calcados + mov.qtd_acessorios
    map.set(bairro, (map.get(bairro) || 0) + total)
  }
  return [...map.entries()]
    .map(([bairro, total]) => ({ bairro, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5)
})

const pessoaRanking = computed(() => {
  const map = new Map()
  for (const mov of movements.value) {
    const total = mov.qtd_roupas + mov.qtd_calcados + mov.qtd_acessorios
    const curr = map.get(mov.pessoa_id)
    if (curr) {
      curr.total += total
    } else {
      map.set(mov.pessoa_id, { nome: mov.pessoa_nome || '', total })
    }
  }
  return [...map.values()]
    .sort((a, b) => b.total - a.total)
    .slice(0, 5)
})

const visitasRanking = computed(() => {
  const diasPorPessoa = new Map()
  const nomes = new Map()
  for (const mov of movements.value) {
    const dia = mov.data_movimentacao.split('T')[0]
    if (!diasPorPessoa.has(mov.pessoa_id)) diasPorPessoa.set(mov.pessoa_id, new Set())
    diasPorPessoa.get(mov.pessoa_id).add(dia)
    nomes.set(mov.pessoa_id, mov.pessoa_nome || '')
  }
  return [...diasPorPessoa.entries()]
    .map(([id, dias]) => ({ nome: nomes.get(id) || '', visitas: dias.size }))
    .sort((a, b) => b.visitas - a.visitas)
    .slice(0, 5)
})

const totalPecas = computed(() =>
  movements.value.reduce((s, m) => s + m.qtd_roupas + m.qtd_calcados + m.qtd_acessorios, 0)
)

const pecasBreakdown = computed(() => {
  const roupas = movements.value.reduce((s, m) => s + m.qtd_roupas, 0)
  const calcados = movements.value.reduce((s, m) => s + m.qtd_calcados, 0)
  const acessorios = movements.value.reduce((s, m) => s + m.qtd_acessorios, 0)
  const total = totalPecas.value || 1
  return [
    { label: 'Roupas', value: roupas, pct: Math.round((roupas / total) * 100), icon: 'mdi-hanger', color: '#7EB8FF' },
    { label: 'Calçados', value: calcados, pct: Math.round((calcados / total) * 100), icon: 'mdi-shoe-formal', color: '#FF9800' },
    { label: 'Acessórios', value: acessorios, pct: Math.round((acessorios / total) * 100), icon: 'mdi-star', color: '#4CAF7D' },
  ]
})
</script>

<style scoped>
.report-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.45);
  display: flex;
  align-items: center;
}

.ranking-row {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 10px;
  padding: 10px 14px;
}

.rank-num {
  font-size: 13px;
  font-weight: 700;
  width: 24px;
  flex-shrink: 0;
}

.rank-name {
  flex: 1;
  font-size: 13px;
  color: white;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-value {
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.5);
  flex-shrink: 0;
}

.empty-report {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.3);
  text-align: center;
  padding: 12px;
}
</style>
