<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import Textarea from 'primevue/textarea'
import Message from 'primevue/message'
import { oficinasApi } from '@/api/oficinas.api'
import { useNotify } from '@/composables/useNotify'
import EmptyState from '@/components/EmptyState.vue'
import { formatDateTime, idade, toISODate } from '@/utils/date'

const route = useRoute()
const { notify } = useNotify()
const confirm = useConfirm()

const hoje = new Date()
const oficinas = ref([])
const oficinaId = ref(null)
const data = ref(new Date())
const aula = ref(null)
const alunos = ref([])
const observacao = ref('')
const carregando = ref(false)
const salvando = ref(false)

const marcados = computed(() => alunos.value.filter((a) => a.presente !== null).length)
const presentes = computed(() => alunos.value.filter((a) => a.presente === true).length)

async function carregarOficinas() {
  try {
    const { data: lista } = await oficinasApi.list()
    oficinas.value = lista.filter((o) => o.ativa)
    const daQuery = typeof route.query.oficina === 'string' ? route.query.oficina : null
    oficinaId.value = oficinas.value.find((o) => o.id === daQuery)?.id ?? oficinas.value[0]?.id ?? null
  } catch {
    notify('Erro ao carregar oficinas', 'error')
  }
}

async function carregarChamada() {
  if (!oficinaId.value || !data.value) return
  carregando.value = true
  try {
    const { data: chamada } = await oficinasApi.getChamada(oficinaId.value, toISODate(data.value))
    aplicar(chamada)
  } catch {
    notify('Erro ao carregar a chamada', 'error')
  } finally {
    carregando.value = false
  }
}

function aplicar(chamada) {
  aula.value = chamada.aula
  observacao.value = chamada.aula?.observacao ?? ''
  alunos.value = chamada.alunos.map((a) => ({ ...a, presente: a.presente ?? null }))
}

watch([oficinaId, data], carregarChamada)

function marcarTodos() {
  alunos.value.forEach((a) => {
    a.presente = true
  })
}

async function salvar() {
  const faltam = alunos.value.length - marcados.value
  if (faltam > 0) {
    notify(`Marque presença ou falta de todos (${faltam === 1 ? 'falta 1 aluno' : `faltam ${faltam} alunos`})`, 'info')
    return
  }
  salvando.value = true
  try {
    const { data: chamada } = await oficinasApi.salvarChamada(oficinaId.value, {
      data: toISODate(data.value),
      observacao: observacao.value.trim() || null,
      presencas: alunos.value.map((a) => ({ inscricao_id: a.id, presente: a.presente })),
    })
    aplicar(chamada)
    notify('Chamada salva!')
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar a chamada', 'error')
  } finally {
    salvando.value = false
  }
}

function confirmarExclusao() {
  confirm.require({
    message: 'Excluir a chamada deste dia? Use quando a aula não aconteceu.',
    header: 'Excluir chamada',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await oficinasApi.removerChamada(oficinaId.value, toISODate(data.value))
        notify('Chamada excluída')
        carregarChamada()
      } catch {
        notify('Erro ao excluir a chamada', 'error')
      }
    },
  })
}

onMounted(async () => {
  await carregarOficinas()
  carregarChamada()
})
</script>

<template>
  <div class="chamada-page">
    <EmptyState
      v-if="!oficinas.length && !carregando"
      icon="pi pi-palette"
      message="Nenhuma oficina ativa para você. Peça ao social para vincular você como professor de uma oficina."
    />

    <template v-else>
      <div class="filtros">
        <FloatLabel variant="in" class="filtro-oficina">
          <IconField>
            <CampoIcone campo="oficina" />
            <Select v-model="oficinaId" inputId="chamada-oficina" :options="oficinas" optionLabel="nome" optionValue="id" fluid />
          </IconField>
          <label for="chamada-oficina">Oficina</label>
        </FloatLabel>
        <FloatLabel variant="in" class="filtro-data">
          <IconField>
            <CampoIcone campo="data" />
            <DatePicker v-model="data" inputId="chamada-data" dateFormat="dd/mm/yy" :maxDate="hoje" showIcon iconDisplay="input" fluid />
          </IconField>
          <label for="chamada-data">Data da aula</label>
        </FloatLabel>
      </div>

      <Message v-if="aula" severity="info" class="aviso">
        Chamada já registrada{{ aula.usuario_nome ? ` por ${aula.usuario_nome}` : '' }} em {{ formatDateTime(aula.updated_at) }}. Você pode corrigir e salvar de novo.
      </Message>

      <EmptyState v-if="carregando" loading />

      <EmptyState v-else-if="alunos.length === 0" icon="pi pi-users" message="Nenhum aluno inscrito nesta oficina nessa data" />

      <template v-else>
        <div class="resumo">
          <span>{{ presentes }} de {{ alunos.length }} presentes</span>
          <Button label="Todos presentes" icon="pi pi-check" severity="success" class="btn-soft" size="small" @click="marcarTodos" />
        </div>

        <ul class="lista-alunos">
          <li v-for="aluno in alunos" :key="aluno.id" class="aluno" :class="{ presente: aluno.presente === true, falta: aluno.presente === false }">
            <div class="aluno-info">
              <span class="aluno-nome">{{ aluno.nome }}</span>
              <span class="aluno-extra">
                <template v-if="aluno.data_nascimento">{{ idade(aluno.data_nascimento) }} anos</template>
                <template v-if="aluno.observacoes"> · <i class="pi pi-info-circle" /> {{ aluno.observacoes }}</template>
              </span>
            </div>
            <div class="aluno-botoes">
              <button
                type="button"
                class="marca marca-presente"
                :class="{ ativo: aluno.presente === true }"
                :aria-pressed="aluno.presente === true"
                @click="aluno.presente = true"
              >
                <i class="pi pi-check" /> Presente
              </button>
              <button
                type="button"
                class="marca marca-falta"
                :class="{ ativo: aluno.presente === false }"
                :aria-pressed="aluno.presente === false"
                @click="aluno.presente = false"
              >
                <i class="pi pi-times" /> Falta
              </button>
            </div>
          </li>
        </ul>

        <FloatLabel variant="in" class="observacao">
          <IconField>
            <CampoIcone campo="texto" />
            <Textarea id="chamada-obs" v-model="observacao" rows="2" autoResize fluid />
          </IconField>
          <label for="chamada-obs">Observação da aula (opcional)</label>
        </FloatLabel>

        <div class="acoes-final">
          <Button v-if="aula" label="Excluir chamada" icon="pi pi-trash" severity="danger" class="btn-soft" @click="confirmarExclusao" />
          <Button label="Salvar chamada" icon="pi pi-save" severity="success" :loading="salvando" class="btn-salvar" @click="salvar" />
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
.chamada-page {
  display: flex;
  flex-direction: column;
  max-width: 760px;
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
  flex: 1 1 160px;
}

.aviso {
  margin-bottom: 16px;
}

.resumo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  font-weight: 600;
}

.lista-alunos {
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.aluno {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--p-content-border-color);
  border-left: 4px solid var(--p-content-border-color);
  border-radius: 10px;
  background: var(--p-content-background);
}

.aluno.presente {
  border-left-color: var(--p-green-500);
}

.aluno.falta {
  border-left-color: var(--p-red-500);
}

.aluno-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.aluno-nome {
  font-weight: 600;
}

.aluno-extra {
  font-size: 13px;
  color: var(--p-text-muted-color);
}

.aluno-botoes {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.marca {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid var(--p-content-border-color);
  background: transparent;
  color: var(--p-text-muted-color);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.marca-presente.ativo {
  background: var(--p-green-500);
  border-color: var(--p-green-500);
  color: #fff;
}

.marca-falta.ativo {
  background: var(--p-red-500);
  border-color: var(--p-red-500);
  color: #fff;
}

.observacao {
  margin-bottom: 16px;
}

.acoes-final {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: wrap;
}

@media (max-width: 560px) {
  .aluno {
    flex-direction: column;
    align-items: stretch;
  }

  .aluno-botoes .marca {
    flex: 1;
    justify-content: center;
  }

  .btn-salvar {
    flex: 1;
  }
}
</style>
