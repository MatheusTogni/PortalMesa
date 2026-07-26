<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import FloatLabel from 'primevue/floatlabel'
import { familiasApi } from '@/api/familias.api'
import { useDebounce } from '@/composables/useDebounce'
import { useNotify } from '@/composables/useNotify'
import IconButton from '@/components/IconButton.vue'

const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
const familias = ref([])
const search = ref('')

const familiaFormOpen = ref(false)
const familiaFormNome = ref('')
const saving = ref(false)

function formatDate(str) {
  if (!str) return ''
  return new Date(str).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

async function loadFamilias() {
  loading.value = true
  try {
    const { data } = await familiasApi.list(search.value || undefined)
    familias.value = data
  } catch {
    notify('Erro ao carregar famílias', 'error')
  } finally {
    loading.value = false
  }
}

const debouncedSearch = useDebounce(() => loadFamilias())

function onSearchInput() {
  debouncedSearch()
}

function onSearchClear() {
  search.value = ''
  loadFamilias()
}

function openNovaFamilia() {
  familiaFormNome.value = ''
  familiaFormOpen.value = true
}

async function salvarFamilia() {
  if (!familiaFormNome.value.trim()) return
  saving.value = true
  try {
    await familiasApi.create({ nome: familiaFormNome.value.trim() })
    notify('Família cadastrada!')
    familiaFormOpen.value = false
    await loadFamilias()
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar família', 'error')
  } finally {
    saving.value = false
  }
}

onMounted(loadFamilias)
</script>

<template>
  <div class="familias-page">
    <div class="topbar">
      <h1 class="page-title">Famílias</h1>
      <div class="topbar-actions">
        <Button label="Pessoas de Acompanhamento" icon="pi pi-users" outlined @click="router.push('/familias-pessoas')" />
        <Button label="Nova Família" icon="pi pi-plus" severity="success" @click="openNovaFamilia" />
      </div>
    </div>

    <IconField class="mb-4">
      <InputIcon class="pi pi-search" />
      <InputText v-model="search" placeholder="Buscar família..." fluid @input="onSearchInput" />
    </IconField>

    <div v-if="loading" class="state-center">
      <i class="pi pi-spin pi-spinner" style="font-size: 2.5rem" />
    </div>

    <div v-else-if="familias.length === 0" class="state-card">
      <i class="pi pi-home" style="font-size: 3rem; opacity: 0.3" />
      <p class="state-title">Nenhuma família cadastrada</p>
      <Button label="Cadastrar família" outlined @click="openNovaFamilia" />
    </div>

    <div v-else class="familias-grid">
      <div
        v-for="f in familias"
        :key="f.id"
        class="familia-card"
        @click="router.push(`/familias/${f.id}`)"
      >
        <div class="familia-avatar"><i class="pi pi-heart" /></div>
        <div class="familia-body">
          <span class="familia-nome">{{ f.nome }}</span>
          <span class="familia-data">Desde {{ formatDate(f.created_at) }}</span>
        </div>
        <i class="pi pi-chevron-right" style="opacity: 0.3" />
      </div>
    </div>

    <Dialog v-model:visible="familiaFormOpen" modal :draggable="false" :style="{ width: '400px' }">
      <template #header><span class="font-bold">Nova Família</span></template>
      <template #closebutton>
        <IconButton icon="pi pi-times" size="small" @click="familiaFormOpen = false" />
      </template>
      <FloatLabel variant="on" class="mb-1">
        <InputText id="familiaNome" v-model="familiaFormNome" fluid autofocus @keyup.enter="salvarFamilia" />
        <label for="familiaNome">Nome da família</label>
      </FloatLabel>
      <div class="actions-row">
        <Button label="Cancelar" severity="secondary" outlined class="flex-1" @click="familiaFormOpen = false" />
        <Button label="Salvar" severity="success" class="flex-1" :loading="saving" :disabled="!familiaFormNome.trim()" @click="salvarFamilia" />
      </div>
    </Dialog>
  </div>
</template>

<style scoped>
.familias-page {
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

.topbar-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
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
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.state-title {
  font-size: 16px;
  font-weight: 600;
}

.familias-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

.familia-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 14px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.familia-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
}

.familia-avatar {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(77, 182, 172, 0.12);
  color: #4DB6AC;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.familia-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.familia-nome {
  font-size: 14px;
  font-weight: 600;
}

.familia-data {
  font-size: 11px;
  color: var(--p-text-muted-color);
  margin-top: 3px;
}

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.flex-1 {
  flex: 1;
}
</style>
