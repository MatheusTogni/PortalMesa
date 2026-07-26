<script setup>
import { ref, computed, onMounted } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import { pessoasAcompanhamentoApi } from '@/api/pessoasAcompanhamento.api'
import { useDebounce } from '@/composables/useDebounce'
import { useNotify } from '@/composables/useNotify'
import PessoaAcompanhamentoFormDialog from '@/components/PessoaAcompanhamentoFormDialog.vue'
import IconButton from '@/components/IconButton.vue'

const { notify } = useNotify()
const confirm = useConfirm()

const pessoas = ref([])
const loading = ref(false)
const search = ref('')
const formOpen = ref(false)
const detalheOpen = ref(false)
const editOpen = ref(false)
const pessoaSelecionada = ref(null)

const temAlgumDetalhe = computed(() => {
  const p = pessoaSelecionada.value
  if (!p) return false
  return !!(p.telefone || p.documento || p.genero || p.data_nascimento || p.nacionalidade || p.endereco || p.bairro || p.observacoes)
})

function initials(nome) {
  return nome?.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase() ?? ''
}

function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('pt-BR')
}

async function load(q) {
  loading.value = true
  try {
    const { data } = await pessoasAcompanhamentoApi.list(q || undefined)
    pessoas.value = data
  } finally {
    loading.value = false
  }
}

const debouncedSearch = useDebounce((v) => load(v), 400)

function onSearchInput() {
  debouncedSearch(search.value)
}

function openDetalhe(p) {
  pessoaSelecionada.value = p
  detalheOpen.value = true
}

function confirmDelete() {
  confirm.require({
    message: 'Esta ação não pode ser desfeita.',
    header: 'Apagar pessoa?',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Apagar', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', outlined: true },
    accept: deletar,
  })
}

async function deletar() {
  try {
    await pessoasAcompanhamentoApi.remove(pessoaSelecionada.value.id)
    notify('Pessoa apagada!')
    detalheOpen.value = false
    pessoaSelecionada.value = null
    await load(search.value)
  } catch {
    notify('Erro ao apagar pessoa', 'error')
  }
}

function onSaved() {
  notify('Pessoa cadastrada!')
  load(search.value)
}

function onEdited() {
  notify('Pessoa atualizada!')
  editOpen.value = false
  load(search.value)
}

onMounted(() => load(''))
</script>

<template>
  <div class="pessoas-acomp-page">
    <div class="topbar">
      <h1 class="page-title">Pessoas de Acompanhamento</h1>
      <Button label="Nova Pessoa" icon="pi pi-user-plus" severity="success" @click="formOpen = true" />
    </div>

    <IconField class="mb-4">
      <InputIcon class="pi pi-search" />
      <InputText v-model="search" placeholder="Buscar pessoa..." fluid @input="onSearchInput" />
    </IconField>

    <div v-if="loading" class="state-center">
      <i class="pi pi-spin pi-spinner" style="font-size: 2.5rem" />
    </div>

    <div v-else-if="pessoas.length === 0" class="state-card">
      <i class="pi pi-user" style="font-size: 3rem; opacity: 0.3" />
      <p>Nenhuma pessoa encontrada</p>
    </div>

    <div v-else class="pessoas-grid">
      <div v-for="p in pessoas" :key="p.id" class="pessoa-card" @click="openDetalhe(p)">
        <div class="avatar-gradient">{{ initials(p.nome) }}</div>
        <div class="pessoa-info">
          <span class="pessoa-nome">{{ p.nome }}</span>
          <span v-if="p.telefone" class="pessoa-detalhe">{{ p.telefone }}</span>
          <span v-if="p.bairro" class="pessoa-detalhe">{{ p.bairro }}</span>
        </div>
        <i class="pi pi-chevron-right" style="opacity: 0.3" />
      </div>
    </div>

    <Dialog v-model:visible="detalheOpen" modal :draggable="false" :style="{ width: '480px' }">
      <template #header>
        <div v-if="pessoaSelecionada" class="header-row">
          <div class="avatar-gradient">{{ initials(pessoaSelecionada.nome) }}</div>
          <span class="font-bold">{{ pessoaSelecionada.nome }}</span>
        </div>
      </template>
      <template #closebutton>
        <IconButton icon="pi pi-times" size="small" @click="detalheOpen = false" />
      </template>

      <div v-if="pessoaSelecionada" class="detalhe-grid">
        <div v-if="pessoaSelecionada.telefone" class="detalhe-item"><i class="pi pi-phone" /> <span>{{ pessoaSelecionada.telefone }}</span></div>
        <div v-if="pessoaSelecionada.documento" class="detalhe-item"><i class="pi pi-id-card" /> <span>{{ pessoaSelecionada.documento }}</span></div>
        <div v-if="pessoaSelecionada.genero" class="detalhe-item"><i class="pi pi-user" /> <span>{{ pessoaSelecionada.genero }}</span></div>
        <div v-if="pessoaSelecionada.data_nascimento" class="detalhe-item"><i class="pi pi-calendar" /> <span>{{ formatDate(pessoaSelecionada.data_nascimento) }}</span></div>
        <div v-if="pessoaSelecionada.nacionalidade" class="detalhe-item"><i class="pi pi-flag" /> <span>{{ pessoaSelecionada.nacionalidade }}</span></div>
        <div v-if="pessoaSelecionada.endereco" class="detalhe-item full"><i class="pi pi-home" /> <span>{{ pessoaSelecionada.endereco }}</span></div>
        <div v-if="pessoaSelecionada.bairro" class="detalhe-item"><i class="pi pi-map-marker" /> <span>{{ pessoaSelecionada.bairro }}</span></div>
        <div v-if="pessoaSelecionada.observacoes" class="detalhe-item full"><i class="pi pi-file" /> <span>{{ pessoaSelecionada.observacoes }}</span></div>
      </div>
      <p v-if="pessoaSelecionada && !temAlgumDetalhe" class="no-detalhe">Nenhuma informação adicional</p>

      <template #footer>
        <Button label="Apagar" icon="pi pi-trash" severity="danger" outlined @click="confirmDelete" />
        <Button label="Editar" icon="pi pi-pencil" severity="success" @click="detalheOpen = false; editOpen = true" />
      </template>
    </Dialog>

    <PessoaAcompanhamentoFormDialog v-model="formOpen" :pessoa="null" @saved="onSaved" />
    <PessoaAcompanhamentoFormDialog v-model="editOpen" :pessoa="pessoaSelecionada" @saved="onEdited" />
  </div>
</template>

<style scoped>
.pessoas-acomp-page {
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.page-title {
  font-size: 22px;
  font-weight: 800;
}

.state-center {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

.state-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 16px;
  padding: 48px 24px;
  text-align: center;
}

.pessoas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 10px;
}

.pessoa-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 14px;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.pessoa-card:hover {
  transform: translateY(-2px);
}

.avatar-gradient {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #3E7DCA, #576470);
  color: white;
  font-weight: 700;
  font-size: 13px;
}

.pessoa-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.pessoa-nome {
  font-size: 14px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pessoa-detalhe {
  font-size: 12px;
  color: var(--p-text-muted-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.detalhe-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.detalhe-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
}

.detalhe-item.full {
  grid-column: 1 / -1;
}

.no-detalhe {
  text-align: center;
  color: var(--p-text-muted-color);
  font-size: 13px;
  padding: 8px 0;
}
</style>
