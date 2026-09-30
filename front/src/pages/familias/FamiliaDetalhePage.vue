<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import FloatLabel from 'primevue/floatlabel'
import { familiasApi } from '@/api/familias.api'
import { useDebounce } from '@/composables/useDebounce'
import { useNotify } from '@/composables/useNotify'
import PessoaAcompanhamentoFormDialog from '@/components/PessoaAcompanhamentoFormDialog.vue'
import IconButton from '@/components/IconButton.vue'
import ListItemCard from '@/components/ListItemCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import { modulosConfig } from '@/config/modulos.js'

const route = useRoute()
const router = useRouter()
const { notify } = useNotify()
const confirm = useConfirm()

const familia = ref(null)
const membros = ref([])
const loading = ref(false)
const loadingMembros = ref(false)

const editOpen = ref(false)
const editNome = ref('')
const saving = ref(false)

const vincularOpen = ref(false)
const vincularSearch = ref('')
const vincularResultados = ref([])
const loadingVincular = ref(false)
const pessoaFormOpen = ref(false)

const deleting = ref(false)

function formatDate(str) {
  if (!str) return ''
  return new Date(str).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function initials(nome) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}

async function load() {
  loading.value = true
  try {
    const [familiaRes, membrosRes] = await Promise.all([
      familiasApi.get(route.params.id),
      familiasApi.getMembros(route.params.id),
    ])
    familia.value = familiaRes.data
    editNome.value = familia.value.nome
    membros.value = membrosRes.data
  } catch {
    notify('Erro ao carregar família', 'error')
  } finally {
    loading.value = false
  }
}

async function buscarMembros() {
  loadingVincular.value = true
  try {
    const { data } = await familiasApi.buscarMembros(vincularSearch.value)
    vincularResultados.value = data
  } catch {
    notify('Erro ao buscar membros', 'error')
  } finally {
    loadingVincular.value = false
  }
}

const debouncedVincular = useDebounce(() => {
  if (vincularSearch.value.length < 2) {
    vincularResultados.value = []
    return
  }
  buscarMembros()
})

function onVincularSearchInput() {
  debouncedVincular()
}

function closeVincular() {
  vincularOpen.value = false
  vincularSearch.value = ''
  vincularResultados.value = []
}

async function salvarEdit() {
  if (!editNome.value.trim()) return
  saving.value = true
  try {
    await familiasApi.update(familia.value.id, { nome: editNome.value.trim() })
    familia.value = { ...familia.value, nome: editNome.value.trim() }
    notify('Família atualizada!')
    editOpen.value = false
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao atualizar família', 'error')
  } finally {
    saving.value = false
  }
}

async function vincularMembro(membro) {
  try {
    await familiasApi.vincular(familia.value.id, membro.id)
    notify(`${membro.nome} vinculado!`)
    closeVincular()
    const { data } = await familiasApi.getMembros(familia.value.id)
    membros.value = data
  } catch {
    notify('Erro ao vincular', 'error')
  }
}

async function onPessoaCriada(pessoa) {
  notify(`${pessoa.nome} cadastrado e vinculado!`)
  pessoaFormOpen.value = false
  closeVincular()
  const { data } = await familiasApi.getMembros(familia.value.id)
  membros.value = data
}

function confirmDesvincular(membro) {
  confirm.require({
    message: `Deseja desvincular ${membro.nome} desta família?`,
    header: 'Desvincular membro',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Desvincular', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary' },
    accept: () => desvincular(membro),
  })
}

async function desvincular(membro) {
  try {
    await familiasApi.desvincular(membro.id)
    membros.value = membros.value.filter((m) => m.id !== membro.id)
    notify(`${membro.nome} desvinculado`)
  } catch {
    notify('Erro ao desvincular', 'error')
  }
}

function confirmDeleteFamilia() {
  confirm.require({
    message: 'Os membros não serão apagados, apenas desvinculados.',
    header: 'Apagar família?',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Apagar', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary' },
    accept: deletar,
  })
}

async function deletar() {
  deleting.value = true
  try {
    await familiasApi.remove(familia.value.id)
    notify('Família apagada')
    router.push('/familias')
  } catch {
    notify('Erro ao apagar família', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(load)
</script>

<template>
  <EmptyState v-if="loading" loading />

  <div v-else-if="familia" class="familia-detalhe-page">
    <div class="familia-header">
      <div class="familia-avatar-lg"><i class="pi pi-heart" /></div>
      <div class="familia-header-info">
        <h2 class="familia-nome">{{ familia.nome }}</h2>
        <span class="familia-data">Cadastrada em {{ formatDate(familia.created_at) }}</span>
      </div>
    </div>

    <div class="acoes-row">
      <Button label="Editar" icon="pi pi-pencil" @click="editOpen = true" />
      <Button label="Apagar" icon="pi pi-trash" severity="danger" @click="confirmDeleteFamilia" />
      <Button label="Vincular" severity="success" icon="pi pi-user-plus" @click="vincularOpen = true" />
    </div>

    <div class="section-header">
      <span class="section-title">Membros</span>
      <span class="section-count">{{ membros.length }}</span>
    </div>

    <EmptyState v-if="loadingMembros" loading />

    <EmptyState v-else-if="membros.length === 0" icon="pi pi-users" message="Nenhum membro vinculado" />

    <div v-else class="membros-grid">
      <ListItemCard
        v-for="m in membros"
        :key="m.id"
        :initials="initials(m.nome)"
        :accent-color="modulosConfig.familias.cor"
      >
        <template #title>{{ m.nome }}</template>
        <template v-if="m.telefone" #subtitle>{{ m.telefone }}</template>
        <template #actions>
          <Button label="Desvincular" icon="pi pi-link" severity="secondary" @click="confirmDesvincular(m)" />
        </template>
      </ListItemCard>
    </div>

    <Dialog v-model:visible="editOpen" modal :draggable="false" :style="{ width: '400px' }">
      <template #header><span class="font-bold">Editar Família</span></template>
      <template #closebutton>
        <IconButton icon="pi pi-times" @click="editOpen = false" />
      </template>
      <FloatLabel variant="on" class="mb-1">
        <InputText id="editNome" v-model="editNome" fluid autofocus @keyup.enter="salvarEdit" />
        <label for="editNome">Nome da família</label>
      </FloatLabel>
      <div class="actions-row">
        <Button label="Cancelar" severity="danger" class="flex-1" @click="editOpen = false" />
        <Button label="Salvar" class="flex-1" :loading="saving" :disabled="!editNome.trim()" @click="salvarEdit" />
      </div>
    </Dialog>

    <PessoaAcompanhamentoFormDialog
      v-model="pessoaFormOpen"
      :pessoa="null"
      :nome-inicial="vincularSearch"
      :familia-id="familia?.id"
      @saved="onPessoaCriada"
    />

    <Dialog v-model:visible="vincularOpen" modal :draggable="false" :style="{ width: '460px' }">
      <template #header><span class="font-bold">Vincular Membro</span></template>
      <template #closebutton>
        <IconButton icon="pi pi-times" @click="closeVincular" />
      </template>
      <FloatLabel variant="on" class="mb-1">
        <InputText id="vincularSearch" v-model="vincularSearch" fluid autofocus @input="onVincularSearchInput" />
        <label for="vincularSearch">Buscar por nome</label>
      </FloatLabel>

      <EmptyState v-if="loadingVincular" loading />
      <div v-else-if="vincularResultados.length > 0" class="vincular-list">
        <div
          v-for="r in vincularResultados"
          :key="r.id"
          class="vincular-item"
          :class="{ 'ja-vinculado': r.familia_id }"
          @click="!r.familia_id && vincularMembro(r)"
        >
          <div class="avatar-gradient">{{ initials(r.nome) }}</div>
          <div class="vincular-info">
            <span class="vincular-nome">{{ r.nome }}</span>
            <span v-if="r.telefone" class="vincular-tel">{{ r.telefone }}</span>
          </div>
          <span v-if="r.familia_id" class="ja-vinculado-tag">já vinculado</span>
        </div>
      </div>
      <div v-else-if="vincularSearch.length > 1" class="no-results">
        <p class="mb-2">Nenhuma pessoa encontrada</p>
        <Button label="Cadastrar nova pessoa" severity="success" icon="pi pi-user-plus" @click="pessoaFormOpen = true" />
      </div>
    </Dialog>
  </div>
</template>

<style scoped>
.familia-detalhe-page {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-width: 700px;
}

.familia-header {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 16px;
}

.familia-avatar-lg {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background: color-mix(in srgb, v-bind('modulosConfig.familias.cor') 15%, transparent);
  color: v-bind('modulosConfig.familias.cor');
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 1.6rem;
}

.familia-nome {
  font-size: 22px;
  font-weight: 700;
  margin: 0;
}

.familia-data {
  font-size: 16px;
  color: var(--p-text-muted-color);
}

.acoes-row {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--p-text-muted-color);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.section-count {
  font-size: 16px;
  color: var(--p-text-muted-color);
  background: var(--p-content-hover-background);
  border-radius: 20px;
  padding: 4px 12px;
}

.membros-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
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

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.flex-1 {
  flex: 1;
}

.vincular-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 12px;
}

.vincular-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--p-content-hover-background);
  border: 1px solid var(--p-content-border-color);
  cursor: pointer;
}

.vincular-item:hover:not(.ja-vinculado) {
  border-color: v-bind('modulosConfig.familias.cor');
}

.vincular-item.ja-vinculado {
  opacity: 0.45;
  cursor: default;
}

.vincular-info {
  flex: 1;
  min-width: 0;
}

.vincular-nome {
  display: block;
  font-size: 16px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vincular-tel {
  display: block;
  font-size: 16px;
  color: var(--p-text-muted-color);
}

.ja-vinculado-tag {
  font-size: 16px;
  color: var(--p-text-muted-color);
  white-space: nowrap;
}

.no-results {
  text-align: center;
  margin-top: 16px;
}
</style>
