<template>
  <div class="px-4 pt-5 pb-6">
    <!-- Busca -->
    <v-text-field
      v-model="search"
      placeholder="Buscar por nome..."
      prepend-inner-icon="mdi-magnify"
      clearable
      variant="outlined"
      rounded="xl"
      density="comfortable"
      class="mb-4"
      hide-details
      bg-color="#1E2A3A"
      @update:model-value="debouncedSearch"
      @click:clear="onClear"
    />

    <!-- Loading -->
    <div v-if="loading" style="position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 10">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <!-- Estado inicial (sem busca) -->
    <v-card v-else-if="!buscou" rounded="xl" class="pa-10 text-center" style="background-color: #1E2A3A; border: 1.5px solid #3E7DCA">
      <v-icon size="64" color="grey-lighten-1" class="mb-3">mdi-magnify</v-icon>
      <p class="text-h6 font-weight-medium mb-1">Buscar pessoas</p>
      <p class="text-body-2 text-medium-emphasis">Digite um nome para pesquisar</p>
    </v-card>

    <!-- Vazio -->
    <v-card v-else-if="pessoas.length === 0" rounded="xl" class="pa-10 text-center" style="background-color: #1E2A3A; border: 1.5px solid #3E7DCA">
      <v-icon size="64" color="grey-lighten-1" class="mb-3">mdi-account-off-outline</v-icon>
      <p class="text-h6 font-weight-medium mb-1">Nenhuma pessoa encontrada</p>
    </v-card>

    <!-- Lista -->
    <template v-else>
      <v-card
        v-for="pessoa in pessoas"
        :key="pessoa.id"
        rounded="xl"
        class="mb-3 pessoa-card"
        :to="`/pessoas/${pessoa.id}`"
        ripple
      >
        <div style="display: flex; align-items: center; gap: 12px; padding: 16px; flex-wrap: nowrap">
            <v-avatar
              class="avatar-gradient"
              size="50"
              style="flex-shrink: 0"
            >
              <span class="text-white font-weight-bold text-subtitle-1">
                {{ initials(pessoa.nome) }}
              </span>
            </v-avatar>

            <div style="flex: 1; min-width: 0; overflow: hidden">
              <div class="font-weight-semibold text-body-1 text-truncate">{{ pessoa.nome }}</div>
              <div
                v-if="pessoa.telefone"
                class="text-caption text-medium-emphasis d-flex align-center"
                style="gap: 4px"
              >
                <v-icon size="12">mdi-phone</v-icon>
                {{ pessoa.telefone }}
              </div>
              <div
                v-if="pessoa.bairro"
                class="text-caption text-medium-emphasis d-flex align-center"
                style="gap: 4px"
              >
                <v-icon size="12">mdi-map-marker</v-icon>
                {{ pessoa.bairro }}
              </div>
            </div>

            <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
          </div>
      </v-card>
    </template>

    <!-- Dialog -->
    <PessoaFormDialog
      v-model="formOpen"
      :pessoa="editingPessoa"
      @saved="onSaved"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { pessoasApi } from '@/api/pessoas.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import { useDebounce } from '@/composables/useDebounce'

const snackbar = useSnackbarStore()

const loading = ref(false)
const pessoas = ref([])
const search = ref('')
const buscou = ref(false)
const formOpen = ref(false)
const editingPessoa = ref(null)

const debouncedLoadPessoas = useDebounce(loadPessoas)

function debouncedSearch() {
  const termo = (search.value ?? '').trim()
  if (!termo) {
    buscou.value = false
    pessoas.value = []
    return
  }
  debouncedLoadPessoas()
}

function onClear() {
  search.value = ''
  buscou.value = false
  pessoas.value = []
}

function initials(nome) {
  return nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

function openForm(pessoa) {
  editingPessoa.value = pessoa ?? null
  formOpen.value = true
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

function onSaved() {
  snackbar.notify('Pessoa salva com sucesso!')
  if (buscou.value) loadPessoas()
}
</script>

<style scoped>
.pessoa-card {
  background-color: #1E2A3A !important;
  border: 1.5px solid #3E7DCA !important;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.pessoa-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(62, 125, 202, 0.3) !important;
}

.avatar-gradient {
  background: linear-gradient(135deg, #3E7DCA, #576470) !important;
}
</style>
