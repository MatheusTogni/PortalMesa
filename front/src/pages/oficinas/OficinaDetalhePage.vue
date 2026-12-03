<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import SelectButton from 'primevue/selectbutton'
import AutoComplete from 'primevue/autocomplete'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import ToggleSwitch from 'primevue/toggleswitch'
import { oficinasApi } from '@/api/oficinas.api'
import { criancasApi } from '@/api/criancas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { useNotify } from '@/composables/useNotify'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import IconButton from '@/components/IconButton.vue'
import OficinaFormDialog from '@/components/OficinaFormDialog.vue'
import { formatDate, idade } from '@/utils/date'

const route = useRoute()
const router = useRouter()
const { notify } = useNotify()
const confirm = useConfirm()

const oficinaId = computed(() => route.params.id)
const oficina = ref(null)
const inscricoes = ref([])
const loading = ref(false)
const mostrarEncerradas = ref(false)
const search = ref('')
const formOpen = ref(false)

const filtradas = computed(() => {
  const termo = search.value.trim().toLowerCase()
  if (!termo) return inscricoes.value
  return inscricoes.value.filter((i) => i.nome.toLowerCase().includes(termo))
})

async function loadInscricoes() {
  const { data } = await oficinasApi.listInscricoes(oficinaId.value, mostrarEncerradas.value)
  inscricoes.value = data
}

async function load() {
  loading.value = true
  try {
    const [{ data }] = await Promise.all([oficinasApi.get(oficinaId.value), loadInscricoes()])
    oficina.value = data
  } catch {
    notify('Erro ao carregar a oficina', 'error')
    router.push('/oficinas')
  } finally {
    loading.value = false
  }
}

watch(mostrarEncerradas, () => loadInscricoes().catch(() => notify('Erro ao carregar inscritos', 'error')))

function onOficinaSalva(salva) {
  notify('Oficina atualizada!')
  oficina.value = salva
}

// ---- Inscrever ----
const TIPOS_ALUNO = [
  { label: 'Criança', value: 'crianca' },
  { label: 'Adulto', value: 'adulto' },
]
const inscreverOpen = ref(false)
const tipoAluno = ref('crianca')
const alunoBusca = ref(null)
const sugestoes = ref([])
const inscrevendo = ref(false)
const candidatos = { crianca: [], adulto: [] }

async function abrirInscrever() {
  tipoAluno.value = 'crianca'
  alunoBusca.value = null
  inscreverOpen.value = true
  try {
    const [criancas, pessoas] = await Promise.all([criancasApi.list(), pessoasApi.list()])
    candidatos.crianca = criancas.data
    candidatos.adulto = pessoas.data
  } catch {
    notify('Erro ao carregar cadastros', 'error')
  }
}

watch(tipoAluno, () => {
  alunoBusca.value = null
})

const normalizar = (s) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

function buscarAluno(event) {
  const termo = normalizar(event.query)
  const inscritos = new Set(
    inscricoes.value
      .filter((i) => !i.data_fim)
      .map((i) => (tipoAluno.value === 'crianca' ? i.crianca_id : i.pessoa_id)),
  )
  sugestoes.value = candidatos[tipoAluno.value]
    .filter((c) => !inscritos.has(c.id) && normalizar(c.nome).includes(termo))
    .slice(0, 15)
}

async function confirmarInscricao() {
  const aluno = alunoBusca.value
  if (!aluno?.id) {
    notify('Escolha a pessoa na lista de sugestões', 'info')
    return
  }
  inscrevendo.value = true
  try {
    await oficinasApi.inscrever(
      oficinaId.value,
      tipoAluno.value === 'crianca' ? { crianca_id: aluno.id } : { pessoa_id: aluno.id },
    )
    notify(`${aluno.nome} inscrito(a)!`)
    alunoBusca.value = null
    await loadInscricoes()
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao inscrever', 'error')
  } finally {
    inscrevendo.value = false
  }
}

function confirmarSaida(inscricao) {
  confirm.require({
    message: `Tirar "${inscricao.nome}" da oficina? Se já houver chamada com essa pessoa, o histórico de presença é mantido.`,
    header: 'Remover da oficina',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Remover', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await oficinasApi.removerInscricao(inscricao.id)
        notify('Removido(a) da oficina')
        loadInscricoes()
      } catch {
        notify('Erro ao remover da oficina', 'error')
      }
    },
  })
}

onMounted(load)
</script>

<template>
  <div class="oficina-detalhe">
    <EmptyState v-if="loading && !oficina" loading />

    <template v-else-if="oficina">
      <div class="cabecalho">
        <div class="cabecalho-info">
          <h2 class="titulo">
            {{ oficina.nome }}
            <Tag v-if="!oficina.ativa" value="Encerrada" severity="secondary" />
          </h2>
          <p class="info-linha">
            <span v-if="oficina.dias_horario"><i class="pi pi-clock" /> {{ oficina.dias_horario }}</span>
            <span><i class="pi pi-user" /> {{ oficina.professores.map((p) => p.nome).join(', ') || 'Sem professor' }}</span>
          </p>
          <p v-if="oficina.descricao" class="descricao">{{ oficina.descricao }}</p>
        </div>
        <div class="cabecalho-acoes">
          <Button label="Voltar" icon="pi pi-arrow-left" severity="secondary" class="btn-soft" @click="router.push('/oficinas')" />
          <Button label="Editar" icon="pi pi-pencil" severity="success" class="btn-soft" @click="formOpen = true" />
          <Button label="Chamada" icon="pi pi-check-square" class="btn-soft" @click="router.push({ path: '/oficinas/chamada', query: { oficina: oficina.id } })" />
        </div>
      </div>

      <ListToolbar v-model:search="search" search-placeholder="Buscar inscrito...">
        <template #filters>
          <label class="toggle-encerradas" for="mostrar-encerradas">
            <ToggleSwitch v-model="mostrarEncerradas" inputId="mostrar-encerradas" />
            <span>Mostrar quem saiu</span>
          </label>
        </template>
        <template #actions>
          <Button label="Inscrever" icon="pi pi-user-plus" severity="success" @click="abrirInscrever" />
        </template>
      </ListToolbar>

      <EmptyState v-if="filtradas.length === 0" icon="pi pi-users" message="Nenhum inscrito nesta oficina" />

      <DataTable v-else :value="filtradas" dataKey="id">
        <Column header="Nome">
          <template #body="{ data }">
            {{ data.nome }}
            <Tag v-if="data.tipo === 'adulto'" value="adulto" severity="secondary" class="tag-inline" />
          </template>
        </Column>
        <Column header="Idade">
          <template #body="{ data }">{{ data.data_nascimento ? `${idade(data.data_nascimento)} anos` : '—' }}</template>
        </Column>
        <Column header="Responsável / contato">
          <template #body="{ data }">
            {{ [data.tipo === 'crianca' ? data.responsavel_nome : null, data.telefone].filter(Boolean).join(' · ') || '—' }}
          </template>
        </Column>
        <Column header="Desde">
          <template #body="{ data }">
            {{ formatDate(data.data_inicio) }}
            <span v-if="data.data_fim" class="muted"> até {{ formatDate(data.data_fim) }}</span>
          </template>
        </Column>
        <Column header="Ações">
          <template #body="{ data }">
            <IconButton v-if="!data.data_fim" icon="pi pi-user-minus" aria-label="Remover da oficina" @click="confirmarSaida(data)" />
          </template>
        </Column>
      </DataTable>
    </template>

    <OficinaFormDialog v-model="formOpen" :oficina="oficina" @saved="onOficinaSalva" />

    <Dialog v-model:visible="inscreverOpen" modal :draggable="false" :style="{ width: '440px' }" :breakpoints="{ '480px': '95vw' }">
      <template #header><span class="font-bold">Inscrever na oficina</span></template>
      <template #closebutton>
        <IconButton icon="pi pi-times" aria-label="Fechar" @click="inscreverOpen = false" />
      </template>

      <div class="inscrever-form">
        <SelectButton v-model="tipoAluno" :options="TIPOS_ALUNO" optionLabel="label" optionValue="value" :allowEmpty="false" fluid />
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="pessoa" />
            <AutoComplete
              v-model="alunoBusca"
              inputId="aluno-busca"
              :suggestions="sugestoes"
              optionLabel="nome"
              forceSelection
              fluid
              @complete="buscarAluno"
            />
          </IconField>
          <label for="aluno-busca">{{ tipoAluno === 'crianca' ? 'Nome da criança' : 'Nome do adulto' }}</label>
        </FloatLabel>
        <p class="muted ajuda">
          Não encontrou? Cadastre antes em
          <router-link :to="tipoAluno === 'crianca' ? '/social/criancas' : '/social/pessoas'" class="link">
            Social &gt; {{ tipoAluno === 'crianca' ? 'Crianças' : 'Pessoas' }}
          </router-link>.
        </p>
        <div class="actions-row">
          <Button label="Fechar" severity="secondary" class="flex-1 btn-soft" @click="inscreverOpen = false" />
          <Button label="Inscrever" severity="success" class="flex-1" :loading="inscrevendo" @click="confirmarInscricao" />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<style scoped>
.oficina-detalhe {
  display: flex;
  flex-direction: column;
}

.cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.titulo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 6px;
}

.muted {
  color: var(--p-text-muted-color);
}

.info-linha {
  color: var(--p-text-muted-color);
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  margin: 0;
}

.info-linha i {
  margin-right: 4px;
}

.descricao {
  margin: 8px 0 0;
  max-width: 640px;
}

.cabecalho-acoes {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.toggle-encerradas {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  white-space: nowrap;
}

.tag-inline {
  margin-left: 6px;
}

.inscrever-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ajuda {
  font-size: 13px;
  display: block;
}

.link {
  color: var(--p-primary-color);
}

.actions-row {
  display: flex;
  gap: 8px;
}

.flex-1 {
  flex: 1;
}
</style>
