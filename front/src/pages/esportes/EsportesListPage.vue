<template>
  <div class="px-5 pt-4" style="padding-bottom: 96px">

    <div style="display: flex; flex-wrap: nowrap; align-items: center; gap: 10px; margin-bottom: 16px">
      <div style="flex: 1; min-width: 0">
        <v-text-field
          v-model="search"
          :placeholder="`Buscar ${moduloLabel.toLowerCase()}...`"
          prepend-inner-icon="mdi-magnify"
          clearable
          variant="outlined"
          rounded="xl"
          density="comfortable"
          hide-details
          bg-color="#1E2A3A"
          @update:model-value="debouncedSearch"
          @click:clear="onClear"
        />
      </div>
      <v-btn
        variant="flat"
        :color="moduloIconColor"
        rounded="lg"
        style="height: 48px; width: 48px; min-width: 48px; flex-shrink: 0"
        @click="novaAtividadeOpen = true"
        elevation="2"
      >
        <v-icon color="white">mdi-plus</v-icon>
      </v-btn>
    </div>

    <div v-if="loading" class="d-flex justify-center py-10">
      <v-progress-circular indeterminate color="warning" size="48" />
    </div>

    <div v-else-if="atividades.length === 0" class="text-center py-10">
      <v-icon size="56" color="grey" class="mb-3">{{ moduloIcon }}</v-icon>
      <p class="text-body-1 font-weight-bold">Nenhum {{ moduloLabel.toLowerCase() }} cadastrado</p>
      <p class="text-body-2 text-medium-emphasis">Toque em + para adicionar</p>
    </div>

    <div v-else>
      <v-card
        v-for="atividade in atividades"
        :key="atividade.id"
        rounded="xl"
        class="atividade-card mb-3"
        @click="openDetalhe(atividade)"
        ripple
      >
        <div style="display: flex; align-items: center; gap: 14px; padding: 16px; flex-wrap: nowrap">
          <div class="atividade-icon-wrap" :style="{ background: moduloIconBg }">
            <v-icon size="26" :color="moduloIconColor">{{ moduloIcon }}</v-icon>
          </div>
          <div style="flex: 1; min-width: 0">
            <div class="text-body-1 font-weight-bold text-truncate">{{ atividade.nome }}</div>
            <div v-if="atividade.horario" class="text-caption text-medium-emphasis d-flex align-center" style="gap: 4px">
              <v-icon size="11">mdi-clock-outline</v-icon> {{ atividade.horario }}
            </div>
            <div v-if="atividade.local" class="text-caption text-medium-emphasis d-flex align-center" style="gap: 4px">
              <v-icon size="11">mdi-map-marker-outline</v-icon> {{ atividade.local }}
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px; flex-shrink: 0">
            <v-chip size="x-small" rounded="lg" color="warning" variant="tonal">
              {{ atividade.total_alunos }} aluno{{ atividade.total_alunos !== 1 ? 's' : '' }}
            </v-chip>
            <v-chip v-if="!atividade.ativo" size="x-small" rounded="lg" color="error" variant="tonal">Inativo</v-chip>
          </div>
        </div>
      </v-card>
    </div>

    <!-- Dialog detalhe -->
    <v-dialog persistent v-model="detalheOpen" max-width="440">
      <v-card rounded="xl" style="background-color: #141E2B; border: 1.5px solid #FF9800">
        <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">{{ atividadeSelecionada?.nome }}</span>
          <v-btn icon="mdi-close" variant="text" size="large" @click="detalheOpen = false" style="margin-right: -8px" />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-5">
          <div v-if="atividadeSelecionada?.descricao" class="mb-3">
            <div class="text-caption text-medium-emphasis mb-1">Descrição</div>
            <div class="text-body-2">{{ atividadeSelecionada.descricao }}</div>
          </div>
          <div v-if="atividadeSelecionada?.local" class="mb-3 d-flex align-center" style="gap: 8px">
            <v-icon size="16" color="#FFB74D">mdi-map-marker-outline</v-icon>
            <span class="text-body-2">{{ atividadeSelecionada.local }}</span>
          </div>
          <div v-if="atividadeSelecionada?.horario" class="mb-4 d-flex align-center" style="gap: 8px">
            <v-icon size="16" color="#FFB74D">mdi-clock-outline</v-icon>
            <span class="text-body-2">{{ atividadeSelecionada.horario }}</span>
          </div>
          <div class="d-flex align-center" style="gap: 8px">
            <v-icon size="16" color="#FFB74D">mdi-account-group</v-icon>
            <span class="text-body-2">{{ atividadeSelecionada?.total_alunos ?? 0 }} aluno(s) vinculado(s)</span>
          </div>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4" style="gap: 8px; flex-wrap: wrap">
          <v-btn variant="flat" color="warning" rounded="lg" class="text-none flex-grow-1" prepend-icon="mdi-link-variant" @click="openVincular">
            Vínculos
          </v-btn>
          <v-btn variant="flat" color="secondary" rounded="lg" class="text-none flex-grow-1" prepend-icon="mdi-pencil-outline" @click="openEditar">
            Editar
          </v-btn>
          <v-btn variant="flat" color="error" rounded="lg" class="text-none flex-grow-1" prepend-icon="mdi-delete-outline" :loading="loadingDelete" @click="deleteConfirmOpen = true">
            Excluir
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Confirm delete -->
    <v-dialog v-model="deleteConfirmOpen" max-width="340" persistent>
      <v-card rounded="xl" style="background-color: #141E2B; border: 1.5px solid #EF5350">
        <v-card-text class="pa-6 text-center">
          <v-icon size="44" color="error" class="mb-3">mdi-alert-outline</v-icon>
          <p class="text-body-1 font-weight-bold mb-1">Excluir {{ moduloLabel.toLowerCase() }}?</p>
          <p class="text-body-2 text-medium-emphasis">Esta ação não pode ser desfeita.</p>
        </v-card-text>
        <v-card-actions class="pa-4" style="gap: 8px">
          <v-btn variant="flat" color="secondary" rounded="lg" class="flex-grow-1 text-none" @click="deleteConfirmOpen = false">Cancelar</v-btn>
          <v-btn variant="flat" color="error" rounded="lg" class="flex-grow-1 text-none" :loading="loadingDelete" @click="deleteAtividade">Excluir</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <EsporteFormDialog v-model="novaAtividadeOpen" :modulo="modulo" @saved="onSaved" />
    <EsporteFormDialog v-model="editarOpen" :atividade="atividadeSelecionada" :modulo="modulo" @saved="onSaved" />
    <VincularAlunoDialog
      v-if="atividadeSelecionada"
      v-model="vincularOpen"
      :atividade-id="atividadeSelecionada.id"
      :atividade-nome="atividadeSelecionada.nome"
      modulo="esportes"
      @changed="carregarAtividades"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { atividadesApi, type Atividade } from '@/api/atividades.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
import EsporteFormDialog from '@/components/EsporteFormDialog.vue'
import VincularAlunoDialog from '@/components/VincularAlunoDialog.vue'

const route = useRoute()
const snackbar = useSnackbarStore()

const modulo = computed<'esportes' | 'artes'>(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return user.modulo ?? 'esportes'
})

const moduloLabel = computed(() => modulo.value === 'esportes' ? 'Esporte' : 'Arte')
const moduloIcon = computed(() => modulo.value === 'esportes' ? 'mdi-trophy-outline' : 'mdi-palette-outline')
const moduloIconColor = computed(() => modulo.value === 'esportes' ? '#FF9800' : '#CE93D8')
const moduloIconBg = computed(() => modulo.value === 'esportes' ? 'rgba(255,152,0,0.18)' : 'rgba(206,147,216,0.18)')

const loading = ref(false)
const loadingDelete = ref(false)
const atividades = ref<Atividade[]>([])
const search = ref('')
const detalheOpen = ref(false)
const novaAtividadeOpen = ref(false)
const editarOpen = ref(false)
const vincularOpen = ref(false)
const deleteConfirmOpen = ref(false)
const atividadeSelecionada = ref<Atividade | null>(null)

let searchTimer: ReturnType<typeof setTimeout>

onMounted(carregarAtividades)

async function carregarAtividades() {
  loading.value = true
  try {
    const { data } = await atividadesApi.listAtividades(modulo.value)
    const q = search.value.toLowerCase()
    atividades.value = q ? data.filter((e) => e.nome.toLowerCase().includes(q)) : data
  } finally {
    loading.value = false
  }
}

function debouncedSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(carregarAtividades, 400)
}

function onClear() {
  search.value = ''
  carregarAtividades()
}

function openDetalhe(atividade: Atividade) {
  atividadeSelecionada.value = atividade
  detalheOpen.value = true
}

function openEditar() {
  detalheOpen.value = false
  editarOpen.value = true
}

function openVincular() {
  detalheOpen.value = false
  vincularOpen.value = true
}

async function deleteAtividade() {
  if (!atividadeSelecionada.value) return
  loadingDelete.value = true
  try {
    await atividadesApi.removeAtividade(atividadeSelecionada.value.id)
    snackbar.notify(`${moduloLabel.value} excluído`, 'success')
    deleteConfirmOpen.value = false
    detalheOpen.value = false
    await carregarAtividades()
  } finally {
    loadingDelete.value = false
  }
}

async function onSaved() {
  snackbar.notify(`${moduloLabel.value} salvo com sucesso!`, 'success')
  await carregarAtividades()
}
</script>

<style scoped>
.atividade-card {
  background-color: #1E2A3A !important;
  border: 2px solid #FF9800 !important;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.atividade-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 152, 0, 0.25) !important;
}

.atividade-icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
</style>
