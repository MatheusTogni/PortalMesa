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
import ListItemCard from '@/components/ListItemCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import { modulosConfig } from '@/config/modulos.js'

const { notify } = useNotify()
const confirm = useConfirm()

const pessoas = ref([])
const loading = ref(false)
const search = ref('')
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
    rejectProps: { label: 'Cancelar', severity: 'secondary' },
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
      <h1 class="page-title">Consultar Pessoas</h1>
    </div>

    <IconField class="mb-4">
      <InputIcon class="pi pi-search" />
      <InputText v-model="search" placeholder="Buscar pessoa..." fluid @input="onSearchInput" />
    </IconField>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="pessoas.length === 0" icon="pi pi-user" message="Nenhuma pessoa encontrada" />

    <div v-else class="pessoas-grid">
      <ListItemCard
        v-for="p in pessoas"
        :key="p.id"
        clickable
        :initials="initials(p.nome)"
        :accent-color="modulosConfig.familias.cor"
        @click="openDetalhe(p)"
      >
        <template #title>{{ p.nome }}</template>
        <template v-if="p.telefone || p.bairro" #subtitle>
          <span v-if="p.telefone">{{ p.telefone }}</span>
          <span v-if="p.telefone && p.bairro"> · </span>
          <span v-if="p.bairro">{{ p.bairro }}</span>
        </template>
      </ListItemCard>
    </div>

    <Dialog v-model:visible="detalheOpen" modal :draggable="false" :style="{ width: '480px' }">
      <template #header>
        <div v-if="pessoaSelecionada" class="header-row">
          <div class="avatar-gradient">{{ initials(pessoaSelecionada.nome) }}</div>
          <span class="font-bold">{{ pessoaSelecionada.nome }}</span>
        </div>
      </template>
      <template #closebutton>
        <IconButton icon="pi pi-times" @click="detalheOpen = false" />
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
        <Button label="Apagar" icon="pi pi-trash" severity="danger" @click="confirmDelete" />
        <Button label="Editar" icon="pi pi-pencil" @click="detalheOpen = false; editOpen = true" />
      </template>
    </Dialog>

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
  justify-content: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 26px;
  font-weight: 800;
  text-align: center;
}

.pessoas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

.avatar-gradient {
  width: 46px;
  height: 46px;
  border-radius: 10px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: v-bind('modulosConfig.familias.avatarGradient');
  color: white;
  font-weight: 700;
  font-size: 16px;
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
  font-size: 16px;
}

.detalhe-item.full {
  grid-column: 1 / -1;
}

.no-detalhe {
  text-align: center;
  color: var(--p-text-muted-color);
  font-size: 16px;
  padding: 8px 0;
}
</style>
