<template>
  <v-dialog persistent v-model="dialog" max-width="440">
    <v-card rounded="xl" class="vincular-card" style="background-color: #141E2B" :style="{ border: `1.5px solid ${props.modulo === 'artes' ? '#CE93D8' : '#FF9800'}` }">
      <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
        <span class="text-subtitle-1 font-weight-bold">Vincular Aluno</span>
        <v-btn icon="mdi-close" variant="text" size="large" :disabled="loading" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-5">
        <p class="text-body-2 mb-1" style="color: rgba(255,255,255,0.7)">
          Atividade: <strong>{{ atividadeNome }}</strong>
        </p>
        <p class="text-caption text-medium-emphasis mb-4">Selecione os alunos que participam desta atividade</p>

        <v-text-field
          v-model="search"
          placeholder="Buscar aluno..."
          prepend-inner-icon="mdi-magnify"
          clearable
          variant="outlined"
          rounded="lg"
          density="comfortable"
          bg-color="#1E2A3A"
          hide-details
          class="mb-4"
          @click:clear="onClear"
        />

        <div v-if="loadingAlunos" style="display: flex; justify-content: center; align-items: center; min-height: 160px">
          <v-progress-circular indeterminate color="primary" size="36" />
        </div>

        <div v-else-if="alunosFiltrados.length === 0" class="text-center py-4">
          <v-icon size="40" color="grey" class="mb-2">mdi-account-off-outline</v-icon>
          <p class="text-body-2 text-medium-emphasis">Nenhum aluno encontrado</p>
        </div>

        <div v-else class="alunos-list">
          <div
            v-for="aluno in alunosFiltrados"
            :key="aluno.id"
            class="aluno-row"
            :class="{ vinculado: vinculadosIds.includes(aluno.id) }"
            @click="toggleVinculo(aluno)"
          >
            <div style="display: flex; align-items: center; gap: 10px; flex: 1">
              <v-avatar size="36" rounded="lg" style="flex-shrink: 0; background: linear-gradient(135deg, #3E7DCA, #576470)">
                <span class="text-white font-weight-bold" style="font-size: 12px">{{ initials(aluno.nome) }}</span>
              </v-avatar>
              <div style="flex: 1; min-width: 0">
                <div class="text-body-2 font-weight-semibold text-truncate">{{ aluno.nome }}</div>
                <div v-if="aluno.telefone" class="text-caption text-medium-emphasis">{{ aluno.telefone }}</div>
              </div>
            </div>
            <v-icon
              :color="vinculadosIds.includes(aluno.id) ? 'success' : 'grey'"
              size="22"
              style="flex-shrink: 0"
            >
              {{ vinculadosIds.includes(aluno.id) ? 'mdi-checkbox-marked-circle' : 'mdi-checkbox-blank-circle-outline' }}
            </v-icon>
          </div>
        </div>
      </v-card-text>
      <v-divider />
      <v-card-actions class="pa-4">
        <v-btn variant="flat" color="error" @click="dialog = false" class="flex-grow-1 text-none" rounded="lg">
          Fechar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted } from 'vue'
import { atividadesApi, type Aluno } from '@/api/atividades.api'
import { useSnackbarStore } from '@/stores/snackbar.store'

const props = defineProps<{
  modelValue: boolean
  atividadeId: string
  atividadeNome: string
  modulo?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'changed'): void
}>()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const moduloCor = computed(() => props.modulo === 'artes' ? '#CE93D8' : '#FF9800')

const snackbar = useSnackbarStore()
const loadingAlunos = ref(false)
const loading = ref(false)
const search = ref('')
const todosAlunos = ref<Aluno[]>([])
const vinculadosIds = ref<string[]>([])

const alunosFiltrados = computed(() => {
  if (!search.value) return todosAlunos.value
  const q = search.value.toLowerCase()
  return todosAlunos.value.filter((a) => a.nome.toLowerCase().includes(q))
})

onMounted(() => {
  search.value = ''
  carregarDados()
})

watch(
  () => props.modelValue,
  async (open) => {
    if (open) {
      search.value = ''
      await carregarDados()
    }
  },
)

async function carregarDados() {
  loadingAlunos.value = true
  try {
    const [todosRes, vinculadosRes] = await Promise.all([
      atividadesApi.listAlunos(),
      atividadesApi.alunosByAtividade(props.atividadeId),
    ])
    todosAlunos.value = todosRes.data
    vinculadosIds.value = vinculadosRes.data.map((a) => a.id)
  } catch (e) {
    snackbar.notify('Erro ao carregar alunos', 'error')
    console.error(e)
  } finally {
    loadingAlunos.value = false
  }
}

async function toggleVinculo(aluno: Aluno) {
  if (loading.value) return
  loading.value = true
  try {
    if (vinculadosIds.value.includes(aluno.id)) {
      await atividadesApi.desvincular(aluno.id, props.atividadeId)
      vinculadosIds.value = vinculadosIds.value.filter((id) => id !== aluno.id)
      snackbar.notify(`${aluno.nome} desvinculado`, 'info')
    } else {
      await atividadesApi.vincular(aluno.id, props.atividadeId)
      vinculadosIds.value.push(aluno.id)
      snackbar.notify(`${aluno.nome} vinculado!`, 'success')
    }
    emit('changed')
  } finally {
    loading.value = false
  }
}

function onClear() {
  search.value = ''
}

function initials(nome: string) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}
</script>

<style scoped>
.vincular-card.v-card {
  border: 1.5px solid v-bind(moduloCor) !important;
  background-color: #141E2B !important;
}

.alunos-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 320px;
  overflow-y: auto;
}

.aluno-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #1E2A3A;
  border: 1.5px solid rgba(255, 255, 255, 0.08);
  cursor: pointer;
  transition: all 0.15s ease;
}

.aluno-row:hover {
  border-color: rgba(62, 125, 202, 0.5);
  filter: brightness(1.1);
}

.aluno-row.vinculado {
  border-color: rgba(76, 175, 125, 0.4);
  background: rgba(48, 80, 57, 0.3);
}
</style>
