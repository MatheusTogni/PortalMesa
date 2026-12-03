<script setup>
import { ref, watch, onMounted } from 'vue'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import { oficinasApi } from '@/api/oficinas.api'
import { useNotify } from '@/composables/useNotify'
import EmptyState from '@/components/EmptyState.vue'
import { formatDate, toISODate } from '@/utils/date'

// A partir de quantas faltas seguidas o aluno merece atenção (procurar a família).
const ALERTA_FALTAS_SEGUIDAS = 3

const { notify } = useNotify()

const hoje = new Date()
const oficinas = ref([])
const oficinaId = ref(null)
const inicio = ref(new Date(hoje.getFullYear(), hoje.getMonth(), 1))
const fim = ref(new Date())
const resultado = ref(null)
const carregando = ref(false)

async function carregarOficinas() {
  try {
    const { data } = await oficinasApi.list()
    oficinas.value = data
    oficinaId.value = data.find((o) => o.ativa)?.id ?? data[0]?.id ?? null
  } catch {
    notify('Erro ao carregar oficinas', 'error')
  }
}

async function carregar() {
  if (!oficinaId.value || !inicio.value || !fim.value) return
  if (inicio.value > fim.value) {
    notify('A data inicial é depois da final', 'info')
    return
  }
  carregando.value = true
  try {
    const { data } = await oficinasApi.frequencia(oficinaId.value, toISODate(inicio.value), toISODate(fim.value))
    resultado.value = data
  } catch {
    notify('Erro ao carregar a frequência', 'error')
  } finally {
    carregando.value = false
  }
}

watch([oficinaId, inicio, fim], carregar)

function severidade(percentual) {
  if (percentual == null) return 'secondary'
  if (percentual >= 75) return 'success'
  if (percentual >= 50) return 'warn'
  return 'danger'
}

onMounted(async () => {
  await carregarOficinas()
  carregar()
})
</script>

<template>
  <div class="frequencia-page">
    <EmptyState v-if="!oficinas.length && !carregando" icon="pi pi-palette" message="Nenhuma oficina disponível" />

    <template v-else>
      <div class="filtros">
        <FloatLabel variant="in" class="filtro-oficina">
          <IconField>
            <CampoIcone campo="oficina" />
            <Select v-model="oficinaId" inputId="freq-oficina" :options="oficinas" optionLabel="nome" optionValue="id" fluid />
          </IconField>
          <label for="freq-oficina">Oficina</label>
        </FloatLabel>
        <FloatLabel variant="in" class="filtro-data">
          <IconField>
            <CampoIcone campo="data" />
            <DatePicker v-model="inicio" inputId="freq-inicio" dateFormat="dd/mm/yy" showIcon iconDisplay="input" fluid />
          </IconField>
          <label for="freq-inicio">De</label>
        </FloatLabel>
        <FloatLabel variant="in" class="filtro-data">
          <IconField>
            <CampoIcone campo="data" />
            <DatePicker v-model="fim" inputId="freq-fim" dateFormat="dd/mm/yy" showIcon iconDisplay="input" fluid />
          </IconField>
          <label for="freq-fim">Até</label>
        </FloatLabel>
      </div>

      <EmptyState v-if="carregando" loading />

      <template v-else-if="resultado">
        <p class="resumo">
          {{ resultado.total_aulas }} {{ resultado.total_aulas === 1 ? 'aula registrada' : 'aulas registradas' }}
          entre {{ formatDate(toISODate(inicio)) }} e {{ formatDate(toISODate(fim)) }}
        </p>

        <EmptyState v-if="resultado.alunos.length === 0" icon="pi pi-users" message="Nenhum aluno inscrito no período" />

        <DataTable v-else :value="resultado.alunos" :paginator="resultado.alunos.length > 20" :rows="20" dataKey="id" sortMode="single">
          <Column field="nome" header="Aluno" sortable>
            <template #body="{ data }">
              {{ data.nome }}
              <span v-if="data.data_fim" class="muted"> (saiu em {{ formatDate(data.data_fim) }})</span>
            </template>
          </Column>
          <Column field="aulas" header="Aulas" sortable />
          <Column field="presentes" header="Presenças" sortable />
          <Column field="faltas" header="Faltas" sortable />
          <Column field="percentual" header="Frequência" sortable>
            <template #body="{ data }">
              <Tag :value="data.percentual == null ? '—' : `${data.percentual}%`" :severity="severidade(data.percentual)" />
            </template>
          </Column>
          <Column field="faltas_seguidas" header="Faltas seguidas" sortable>
            <template #body="{ data }">
              <Tag
                v-if="data.faltas_seguidas >= ALERTA_FALTAS_SEGUIDAS"
                :value="`${data.faltas_seguidas} seguidas`"
                severity="danger"
                icon="pi pi-exclamation-triangle"
              />
              <span v-else>{{ data.faltas_seguidas }}</span>
            </template>
          </Column>
          <Column header="Contato">
            <template #body="{ data }">
              {{ [data.tipo === 'crianca' ? data.responsavel_nome : null, data.telefone].filter(Boolean).join(' · ') || '—' }}
            </template>
          </Column>
        </DataTable>
      </template>
    </template>
  </div>
</template>

<style scoped>
.frequencia-page {
  display: flex;
  flex-direction: column;
}

.filtros {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.filtro-oficina {
  flex: 2 1 240px;
}

.filtro-data {
  flex: 1 1 150px;
}

.resumo {
  color: var(--p-text-muted-color);
  margin: 0 0 12px;
}

.muted {
  color: var(--p-text-muted-color);
  font-size: 13px;
}
</style>
