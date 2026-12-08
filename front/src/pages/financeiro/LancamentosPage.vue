<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import SelectButton from 'primevue/selectbutton'
import Select from 'primevue/select'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import { financeiroApi } from '@/api/financeiro.api'
import { formatDate } from '@/utils/date'
import { formatCurrency } from '@/utils/currency'
import { calcularPeriodo } from '@/utils/periodo'
import { useNotify } from '@/composables/useNotify'
import { useDebounce } from '@/composables/useDebounce'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import CampoIcone from '@/components/CampoIcone.vue'
import FiltroPeriodoFinanceiroDialog from '@/components/FiltroPeriodoFinanceiroDialog.vue'

const { notify } = useNotify()
const router = useRouter()

const periodo = ref(calcularPeriodo('mes_atual'))
const periodoOpen = ref(false)
const tipo = ref('todos')
const contaId = ref(null)
const search = ref('')

const tipos = [
  { label: 'Todos', value: 'todos' },
  { label: 'Entradas', value: 'entrada' },
  { label: 'Saídas', value: 'saida' },
]

const contas = ref([])
const opcoesConta = computed(() => [
  { label: 'Todas as contas', value: null },
  ...contas.value.map((c) => ({ label: `Ag. ${c.agencia} · C/C ${c.conta}`, value: c.id })),
])

const loading = ref(false)
const lancamentos = ref([])
const resumo = ref({ entradas: 0, saidas: 0, saldo: 0, quantidade: 0 })

const kpis = computed(() => [
  { label: 'Entradas', valor: formatCurrency(resumo.value.entradas), icon: 'pi pi-arrow-down-left', classe: 'entrada' },
  { label: 'Saídas', valor: formatCurrency(Math.abs(resumo.value.saidas)), icon: 'pi pi-arrow-up-right', classe: 'saida' },
  { label: 'Saldo do período', valor: formatCurrency(resumo.value.saldo), icon: 'pi pi-wallet', classe: resumo.value.saldo < 0 ? 'saida' : '' },
  { label: 'Lançamentos', valor: resumo.value.quantidade, icon: 'pi pi-list', classe: '' },
])

let requisicao = 0

async function loadData() {
  const atual = ++requisicao
  const params = {
    inicio: periodo.value.inicio,
    fim: periodo.value.fim,
    ...(tipo.value !== 'todos' && { tipo: tipo.value }),
    ...(contaId.value && { conta_id: contaId.value }),
    ...(search.value.trim() && { search: search.value.trim() }),
  }
  loading.value = true
  try {
    const [lista, totais] = await Promise.all([financeiroApi.lancamentos(params), financeiroApi.resumo(params)])
    if (atual !== requisicao) return
    lancamentos.value = lista.data
    resumo.value = totais.data
  } catch {
    if (atual === requisicao) notify('Erro ao carregar os lançamentos', 'error')
  } finally {
    if (atual === requisicao) loading.value = false
  }
}

const buscarComAtraso = useDebounce(loadData)

watch(search, buscarComAtraso)
watch([tipo, contaId], loadData)

function aplicarPeriodo(novo) {
  periodo.value = novo
  loadData()
}

async function loadContas() {
  try {
    const { data } = await financeiroApi.contas()
    contas.value = data
  } catch {
    contas.value = []
  }
}

onMounted(() => {
  loadContas()
  loadData()
})
</script>

<template>
  <div class="lancamentos-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar por nome ou histórico...">
      <template #filters>
        <Button
          :label="periodo.label"
          icon="pi pi-filter"
          class="btn-soft"
          :aria-label="`Filtrar período: ${periodo.label}`"
          @click="periodoOpen = true"
        />
      </template>
      <template #actions>
        <Button label="Importar OFX" icon="pi pi-upload" severity="success" class="btn-soft" @click="router.push('/financeiro/importar')" />
      </template>
    </ListToolbar>

    <div class="filtros-linha">
      <SelectButton v-model="tipo" :options="tipos" optionLabel="label" optionValue="value" :allowEmpty="false" />
      <FloatLabel v-if="contas.length > 1" variant="in" class="filtro-conta">
        <IconField>
          <CampoIcone campo="conta_bancaria" />
          <Select id="filtroConta" v-model="contaId" :options="opcoesConta" optionLabel="label" optionValue="value" fluid />
        </IconField>
        <label for="filtroConta">Conta</label>
      </FloatLabel>
    </div>

    <div class="kpi-grid">
      <div v-for="k in kpis" :key="k.label" class="card kpi-card">
        <div class="kpi-head">
          <span class="kpi-label">{{ k.label }}</span>
          <span class="kpi-icon" :class="k.classe"><i :class="k.icon" /></span>
        </div>
        <span class="kpi-valor" :class="k.classe">{{ k.valor }}</span>
      </div>
    </div>

    <DataTable
      v-if="lancamentos.length"
      :value="lancamentos"
      dataKey="id"
      :loading="loading"
      :paginator="lancamentos.length > 20"
      :rows="20"
    >
      <Column field="data" header="Data" sortable>
        <template #body="{ data }">{{ formatDate(data.data) }}</template>
      </Column>
      <Column field="descricao" header="Descrição">
        <template #body="{ data }">{{ data.descricao ?? '—' }}</template>
      </Column>
      <Column field="historico" header="Histórico">
        <template #body="{ data }"><span class="historico">{{ data.historico ?? '—' }}</span></template>
      </Column>
      <Column field="documento" header="Documento">
        <template #body="{ data }">{{ data.documento ?? '—' }}</template>
      </Column>
      <Column field="valor" header="Valor" sortable class="col-valor">
        <template #body="{ data }">
          <span class="valor" :class="data.valor < 0 ? 'saida' : 'entrada'">{{ formatCurrency(data.valor) }}</span>
        </template>
      </Column>
    </DataTable>
    <EmptyState v-else :loading="loading" icon="pi pi-wallet" message="Nenhum lançamento neste período">
      <template v-if="!contas.length" #action>
        <Button label="Importar OFX" icon="pi pi-upload" severity="success" @click="router.push('/financeiro/importar')" />
      </template>
    </EmptyState>

    <FiltroPeriodoFinanceiroDialog v-model="periodoOpen" :opcao="periodo.opcao" @apply="aplicarPeriodo" />
  </div>
</template>

<style scoped>
.lancamentos-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.lancamentos-page :deep(.list-toolbar) {
  margin-bottom: 0;
}

.filtros-linha {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.filtro-conta {
  min-width: 260px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  padding: 20px;
  min-width: 0;
}

.kpi-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.kpi-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kpi-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}

.kpi-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--brand) 12%, transparent);
  color: var(--brand);
}

.kpi-icon.entrada {
  background: color-mix(in srgb, var(--p-green-600) 12%, transparent);
  color: var(--p-green-600);
}

.kpi-icon.saida {
  background: color-mix(in srgb, var(--p-red-600) 12%, transparent);
  color: var(--p-red-600);
}

.kpi-valor {
  font-family: var(--font-heading);
  font-size: 26px;
  font-weight: 800;
  line-height: 1.1;
  color: var(--text-h);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.kpi-valor.entrada,
.valor.entrada {
  color: var(--p-green-600);
}

.kpi-valor.saida,
.valor.saida {
  color: var(--p-red-600);
}

.valor {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.historico {
  font-size: 13px;
  color: var(--p-text-muted-color);
}

:deep(.col-valor) {
  text-align: right;
}

@media (max-width: 1024px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .kpi-grid {
    gap: 10px;
  }

  .kpi-valor {
    font-size: 20px;
  }

  .filtro-conta {
    min-width: 0;
    width: 100%;
  }
}
</style>
