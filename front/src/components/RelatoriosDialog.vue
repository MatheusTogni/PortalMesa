<script setup>
import { ref, computed, watch } from 'vue'
import Dialog from 'primevue/dialog'
import ProgressBar from 'primevue/progressbar'
import IconButton from '@/components/IconButton.vue'
import { roupasApi } from '@/api/roupas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { useNotify } from '@/composables/useNotify'
import { modulosConfig } from '@/config/modulos.js'

const { notify } = useNotify()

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
    notify('Erro ao carregar relatório', 'error')
  } finally {
    loading.value = false
  }
})

function rankColor(i) {
  if (i === 0) return '#FFD700'
  if (i === 1) return '#C0C0C0'
  if (i === 2) return '#CD7F32'
  return 'var(--p-text-muted-color)'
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
    { label: 'Roupas', value: roupas, pct: Math.round((roupas / total) * 100), icon: 'pi pi-shopping-bag', color: modulosConfig.roupas.cor },
    { label: 'Calçados', value: calcados, pct: Math.round((calcados / total) * 100), icon: 'pi pi-box', color: '#FF9800' },
    { label: 'Acessórios', value: acessorios, pct: Math.round((acessorios / total) * 100), icon: 'pi pi-star', color: '#4CAF7D' },
  ]
})
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '520px' }">
    <template #header>
      <div class="header-row">
        <i class="pi pi-chart-bar" :style="{ color: modulosConfig.roupas.cor }" />
        <span class="font-bold">Relatórios Personalizados</span>
      </div>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" @click="dialog = false" />
    </template>

    <div v-if="loading" class="loading-box">
      <i class="pi pi-spin pi-spinner" style="font-size: 2.5rem" />
    </div>

    <template v-else>
      <p class="report-title mb-3"><i class="pi pi-map-marker" :style="{ color: modulosConfig.roupas.cor }" /> Bairros com mais doações</p>
      <div v-if="bairroRanking.length === 0" class="empty-report">Sem dados registrados</div>
      <div v-for="(item, i) in bairroRanking" :key="item.bairro" class="ranking-row mb-2">
        <span class="rank-num" :style="{ color: rankColor(i) }">{{ i + 1 }}º</span>
        <span class="rank-name">{{ item.bairro }}</span>
        <span class="rank-value">{{ item.total }} peças</span>
      </div>

      <div class="section-divider" />

      <p class="report-title mb-3"><i class="pi pi-users" :style="{ color: modulosConfig.roupas.cor }" /> Pessoas que mais buscaram</p>
      <div v-if="pessoaRanking.length === 0" class="empty-report">Sem dados registrados</div>
      <div v-for="(item, i) in pessoaRanking" :key="item.nome + i" class="ranking-row mb-2">
        <span class="rank-num" :style="{ color: rankColor(i) }">{{ i + 1 }}º</span>
        <span class="rank-name">{{ item.nome }}</span>
        <span class="rank-value">{{ item.total }} peças</span>
      </div>

      <div class="section-divider" />

      <p class="report-title mb-3"><i class="pi pi-shopping-bag" :style="{ color: modulosConfig.roupas.cor }" /> Distribuição de peças</p>
      <div v-if="totalPecas === 0" class="empty-report">Sem dados registrados</div>
      <template v-else>
        <div v-for="item in pecasBreakdown" :key="item.label" class="mb-3">
          <div class="breakdown-row">
            <div class="breakdown-label">
              <i :class="item.icon" :style="{ color: item.color }" />
              <span>{{ item.label }}</span>
            </div>
            <span class="breakdown-value">{{ item.value }} <span class="breakdown-pct">({{ item.pct }}%)</span></span>
          </div>
          <ProgressBar :value="item.pct" :showValue="false" style="height: 7px" />
        </div>
      </template>

      <div class="section-divider" />

      <p class="report-title mb-3"><i class="pi pi-calendar" :style="{ color: modulosConfig.roupas.cor }" /> Frequência de visitas</p>
      <div v-if="visitasRanking.length === 0" class="empty-report">Sem dados registrados</div>
      <div v-for="(item, i) in visitasRanking" :key="item.nome + 'v' + i" class="ranking-row mb-2">
        <span class="rank-num" :style="{ color: rankColor(i) }">{{ i + 1 }}º</span>
        <span class="rank-name">{{ item.nome }}</span>
        <span class="rank-value">{{ item.visitas }} {{ item.visitas === 1 ? 'visita' : 'visitas' }}</span>
      </div>
    </template>
  </Dialog>
</template>

<style scoped>
.header-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.loading-box {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
}

.report-title {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--p-text-muted-color);
  display: flex;
  align-items: center;
  gap: 6px;
}

.section-divider {
  height: 1px;
  background: var(--p-content-border-color);
  margin: 16px 0;
}

.ranking-row {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--p-content-hover-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 10px;
  padding: 12px 16px;
}

.rank-num {
  font-size: 16px;
  font-weight: 700;
  width: 28px;
  flex-shrink: 0;
}

.rank-name {
  flex: 1;
  font-size: 16px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--p-text-muted-color);
  flex-shrink: 0;
}

.empty-report {
  font-size: 16px;
  color: var(--p-text-muted-color);
  text-align: center;
  padding: 12px;
}

.breakdown-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.breakdown-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
}

.breakdown-value {
  font-size: 16px;
  font-weight: 600;
}

.breakdown-pct {
  color: var(--p-text-muted-color);
  font-weight: 400;
}
</style>
