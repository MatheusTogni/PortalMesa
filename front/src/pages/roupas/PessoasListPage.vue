<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import { pessoasApi } from '@/api/pessoas.api'
import { useDebounce } from '@/composables/useDebounce'

const router = useRouter()

const loading = ref(false)
const pessoas = ref([])
const search = ref('')
const buscou = ref(false)

function initials(nome) {
  return nome.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}

async function loadPessoas() {
  const termo = (search.value ?? '').trim()
  if (!termo) return
  loading.value = true
  buscou.value = true
  try {
    const { data } = await pessoasApi.list(termo)
    pessoas.value = data
  } finally {
    loading.value = false
  }
}

const debouncedLoadPessoas = useDebounce(loadPessoas)

function onSearchInput() {
  const termo = (search.value ?? '').trim()
  if (!termo) {
    buscou.value = false
    pessoas.value = []
    return
  }
  debouncedLoadPessoas()
}
</script>

<template>
  <div class="pessoas-list-page">
    <h1 class="page-title">Pessoas</h1>

    <IconField class="mb-4">
      <InputIcon class="pi pi-search" />
      <InputText v-model="search" placeholder="Buscar por nome..." fluid @input="onSearchInput" />
    </IconField>

    <div v-if="loading" class="state-center">
      <i class="pi pi-spin pi-spinner" style="font-size: 2.5rem" />
    </div>

    <div v-else-if="!buscou" class="state-card">
      <i class="pi pi-search" style="font-size: 3rem; opacity: 0.3" />
      <p class="state-title">Buscar pessoas</p>
      <p class="state-sub">Digite um nome para pesquisar</p>
    </div>

    <div v-else-if="pessoas.length === 0" class="state-card">
      <i class="pi pi-user" style="font-size: 3rem; opacity: 0.3" />
      <p class="state-title">Nenhuma pessoa encontrada</p>
    </div>

    <div v-else class="pessoas-grid">
      <div
        v-for="pessoa in pessoas"
        :key="pessoa.id"
        class="pessoa-card"
        @click="router.push(`/roupas/pessoas/${pessoa.id}`)"
      >
        <div class="avatar-gradient">{{ initials(pessoa.nome) }}</div>
        <div class="pessoa-info">
          <div class="pessoa-nome">{{ pessoa.nome }}</div>
          <div v-if="pessoa.telefone" class="pessoa-detail"><i class="pi pi-phone" /> {{ pessoa.telefone }}</div>
          <div v-if="pessoa.bairro" class="pessoa-detail"><i class="pi pi-map-marker" /> {{ pessoa.bairro }}</div>
        </div>
        <i class="pi pi-chevron-right nav-chevron" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.pessoas-list-page {
  display: flex;
  flex-direction: column;
}

.page-title {
  font-size: 26px;
  font-weight: 800;
  margin-bottom: 16px;
  text-align: center;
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

.state-title {
  font-size: 18px;
  font-weight: 600;
  margin-top: 8px;
}

.state-sub {
  font-size: 16px;
  color: var(--p-text-muted-color);
}

.pessoas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 14px;
}

.pessoa-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px;
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 16px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.pessoa-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.avatar-gradient {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #3E7DCA, #576470);
  color: white;
  font-weight: 700;
}

.pessoa-info {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.pessoa-nome {
  font-weight: 600;
  font-size: 19px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pessoa-detail {
  font-size: 16px;
  color: var(--p-text-muted-color);
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav-chevron {
  font-size: 1.2rem;
  opacity: 0.55;
}
</style>
