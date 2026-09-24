<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import { pessoasApi } from '@/api/pessoas.api'
import { useDebounce } from '@/composables/useDebounce'
import ListItemCard from '@/components/ListItemCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import { modulosConfig } from '@/config/modulos.js'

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

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="!buscou" icon="pi pi-search" message="Digite um nome para pesquisar" />

    <EmptyState v-else-if="pessoas.length === 0" icon="pi pi-user" message="Nenhuma pessoa encontrada" />

    <div v-else class="pessoas-grid">
      <ListItemCard
        v-for="pessoa in pessoas"
        :key="pessoa.id"
        clickable
        :initials="initials(pessoa.nome)"
        :accent-color="modulosConfig.roupas.cor"
        @click="router.push(`/roupas/pessoas/${pessoa.id}`)"
      >
        <template #title>{{ pessoa.nome }}</template>
        <template v-if="pessoa.telefone || pessoa.bairro" #subtitle>
          <span v-if="pessoa.telefone"><i class="pi pi-phone" /> {{ pessoa.telefone }}</span>
          <span v-if="pessoa.telefone && pessoa.bairro"> · </span>
          <span v-if="pessoa.bairro"><i class="pi pi-map-marker" /> {{ pessoa.bairro }}</span>
        </template>
      </ListItemCard>
    </div>
  </div>
</template>

<style scoped>
.pessoas-list-page {
  display: flex;
  flex-direction: column;
}

.page-title {
  font-family: var(--font-heading);
  font-size: 24px;
  font-weight: 800;
  margin-bottom: 16px;
  color: var(--text-h);
}

.pessoas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 12px;
}
</style>
