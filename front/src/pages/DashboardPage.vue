<template>
  <div class="px-5 pt-5 pb-8">

    <!-- 4 Cards 2x2 -->
    <v-row dense class="mb-4">
      <v-col cols="6">
        <v-card rounded="xl" class="stat-card" @click="router.push('/pessoas')">
          <v-card-text class="pa-5 d-flex flex-column align-center text-center">
            <div class="icon-wrap icon-primary mb-3">
              <v-icon size="20" color="primary">mdi-account-group</v-icon>
            </div>
            <div class="text-h3 font-weight-bold text-white mb-1">
              <span v-if="loading">–</span><span v-else>{{ totalPessoas }}</span>
            </div>
            <div class="text-caption text-medium-emphasis">Pessoas</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="6">
        <v-card rounded="xl" class="stat-card">
          <v-card-text class="pa-5 d-flex flex-column align-center text-center">
            <div class="icon-wrap icon-success mb-3">
              <v-icon size="20" color="success">mdi-arrow-down-circle</v-icon>
            </div>
            <div class="text-h3 font-weight-bold text-white mb-1">
              <span v-if="loading">–</span><span v-else>{{ stats.entradas }}</span>
            </div>
            <div class="text-caption text-medium-emphasis">Entradas</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="6">
        <v-card rounded="xl" class="stat-card">
          <v-card-text class="pa-5 d-flex flex-column align-center text-center">
            <div class="icon-wrap icon-warning mb-3">
              <v-icon size="20" color="warning">mdi-arrow-up-circle</v-icon>
            </div>
            <div class="text-h3 font-weight-bold text-white mb-1">
              <span v-if="loading">–</span><span v-else>{{ stats.saidas }}</span>
            </div>
            <div class="text-caption text-medium-emphasis">Saídas</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="6">
        <v-card rounded="xl" class="stat-card">
          <v-card-text class="pa-5 d-flex flex-column align-center text-center">
            <div class="icon-wrap icon-primary mb-3">
              <v-icon size="20" color="primary">mdi-hanger</v-icon>
            </div>
            <div class="text-h3 font-weight-bold text-white mb-1">
              <span v-if="loading">–</span><span v-else>{{ stats.totalItens }}</span>
            </div>
            <div class="text-caption text-medium-emphasis">Total Itens</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Movimentações Recentes -->
    <p class="section-title mb-2 text-center">Movimentações</p>

    <div v-if="loading" style="position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 10">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <v-card v-else-if="recentMovements.length === 0" rounded="xl" class="stat-card pa-8 text-center">
      <v-icon size="48" color="grey" class="mb-2">mdi-inbox-outline</v-icon>
      <p class="text-body-2 text-medium-emphasis">Nenhuma movimentação registrada ainda</p>
    </v-card>

    <template v-else>
      <div
        v-for="(mov, i) in recentMovements"
        :key="mov.id"
        class="mov-row rounded-xl"
        :class="{ 'mb-3': i < recentMovements.length - 1 }"
        :style="{
          cursor: 'pointer',
          border: mov.tipo === 'entrada' ? '1.5px solid rgba(76,175,125,0.4)' : '1.5px solid rgba(255,82,82,0.4)',
          background: mov.tipo === 'entrada' ? 'rgba(48,80,57,0.3)' : 'rgba(120,20,20,0.3)'
        }"
        @click="router.push(`/pessoas/${mov.pessoa_id}`)"
      >
        <!-- Topo -->
        <div style="display: flex; align-items: center; gap: 10px; padding: 12px 12px 8px; flex-wrap: nowrap">
          <v-avatar :color="mov.tipo === 'entrada' ? 'success' : 'error'" size="36" rounded="lg" style="flex-shrink: 0">
            <v-icon color="white" size="18">
              {{ mov.tipo === 'entrada' ? 'mdi-arrow-down-circle' : 'mdi-arrow-up-circle' }}
            </v-icon>
          </v-avatar>
          <span class="text-body-2 font-weight-bold text-white text-truncate" style="flex: 1; min-width: 0">
            {{ mov.pessoa_nome }}
          </span>
          <v-chip variant="tonal" size="x-small" rounded="lg" style="flex-shrink: 0; white-space: nowrap; background-color: #EC6408;">
            {{ formatDate(mov.data_movimentacao) }}
          </v-chip>
        </div>

        <!-- Divisor -->
        <v-divider :style="{ opacity: 0.15 }" />

        <!-- Rodapé com contagens -->
        <div class="d-flex align-center px-3 py-2" style="gap: 28px">
          <div v-if="mov.qtd_roupas > 0" class="breakdown-chip">
            <v-icon size="10">mdi-hanger</v-icon> {{ mov.qtd_roupas }} Roupas
          </div>
          <div v-if="mov.qtd_calcados > 0" class="breakdown-chip">
            <v-icon size="10">mdi-shoe-formal</v-icon> {{ mov.qtd_calcados }} Calçados
          </div>
          <div v-if="mov.qtd_acessorios > 0" class="breakdown-chip">
            <v-icon size="10">mdi-star</v-icon> {{ mov.qtd_acessorios }} Acessórios
          </div>
        </div>
      </div>
    </template>

  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { pessoasApi } from '@/api/pessoas.api'
import { roupasApi, type Movimentacao } from '@/api/roupas.api'

const router = useRouter()
const loading = ref(false)
const movements = ref<Movimentacao[]>([])
const totalPessoas = ref(0)

const stats = computed(() => ({
  entradas: movements.value.filter((m) => m.tipo === 'entrada').length,
  saidas: movements.value.filter((m) => m.tipo === 'saida').length,
  totalItens: movements.value.reduce((s, m) => s + totalItens(m), 0),
}))

const recentMovements = computed(() => movements.value.slice(0, 8))

function totalItens(mov: Movimentacao) {
  return mov.qtd_roupas + mov.qtd_calcados + mov.qtd_acessorios
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

onMounted(async () => {
  loading.value = true
  try {
    const [movsRes, pessoasRes] = await Promise.all([
      roupasApi.list(),
      pessoasApi.list(),
    ])
    movements.value = movsRes.data
    totalPessoas.value = pessoasRes.data.length
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.stat-card {
  background-color: #3A4147 !important;
  border: 2px solid #305039 !important;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(48, 80, 57, 0.35) !important;
}

.icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.icon-primary {
  background: rgba(48, 80, 57, 0.35);
}

.icon-success {
  background: rgba(76, 175, 125, 0.18);
}

.icon-warning {
  background: rgba(255, 179, 0, 0.18);
}

.mov-row {
  transition: background 0.15s ease;
  background: rgba(255, 255, 255, 0.02);
}

.mov-row:hover {
  background: rgba(48, 80, 57, 0.15);
}

.breakdown-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  font-weight: 600;
  color: white;
  background: #4CAF7D;
  border-radius: 8px;
  padding: 3px 12px;
  margin-right: 12px;
}

.section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.45);
}
</style>
