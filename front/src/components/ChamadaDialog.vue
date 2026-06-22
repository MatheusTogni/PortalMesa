<template>
  <v-dialog persistent v-model="dialog" max-width="480">
    <v-card rounded="xl" class="chamada-card" style="background-color: #141E2B" :style="{ border: `1.5px solid ${props.modulo === 'artes' ? '#9C27B0' : '#FF9800'}` }">
      <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
        <div style="display: flex; align-items: center; gap: 8px">
          <span class="text-subtitle-1 font-weight-bold">{{ tituloStep }}</span>
        </div>
        <v-btn icon="mdi-close" variant="text" size="large" :disabled="loading" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>

      <!-- Indicador de steps -->
      <div class="px-6 pb-3 pt-1" style="display: flex; align-items: center; gap: 6px">
        <div v-for="s in 3" :key="s" :style="`height: 3px; flex: 1; border-radius: 4px; background: ${step >= s ? moduloCor : 'rgba(255,255,255,0.15)'}; transition: background 0.3s`" />
      </div>

      <v-divider />

      <!-- Step 1: Atividade, data e observação -->
      <v-card-text v-if="step === 1" class="pa-5">
        <v-form ref="formRef">
          <v-autocomplete
            v-model="form.atividade_id"
            :items="atividades"
            item-title="nome"
            item-value="id"
            label="Atividade *"
            prepend-inner-icon="mdi-trophy-outline"
            :rules="[v => !!v || 'Selecione uma atividade']"
            :disabled="isEditing"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
            class="mb-3"
          >
            <template #item="{ item, props: iProps }">
              <v-list-item v-bind="iProps">
                <template #prepend>
                  <v-icon size="18" :color="item.modulo === 'esportes' ? '#FF9800' : '#9C27B0'" class="mr-2">
                    {{ item.modulo === 'esportes' ? 'mdi-trophy-outline' : 'mdi-palette-outline' }}
                  </v-icon>
                </template>
                <template #append>
                  <v-chip size="x-small" :color="item.modulo === 'esportes' ? 'warning' : 'purple'" variant="tonal" rounded="lg">
                    {{ item.modulo === 'esportes' ? 'Esporte' : 'Arte' }}
                  </v-chip>
                </template>
              </v-list-item>
            </template>
          </v-autocomplete>

          <v-text-field
            v-model="form.data_aula"
            label="Data da aula *"
            prepend-inner-icon="mdi-calendar"
            type="date"
            :rules="[v => !!v || 'Data é obrigatória']"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
            class="mb-3"
          />

          <v-textarea
            v-model="form.observacoes"
            label="Observações"
            prepend-inner-icon="mdi-note-text-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
            rows="2"
            auto-grow
          />
        </v-form>
      </v-card-text>

      <!-- Step 2: Chamada dos alunos -->
      <v-card-text v-else-if="step === 2" class="pa-5" style="display: flex; flex-direction: column">
        <div class="d-flex align-center justify-space-between mb-3">
          <span class="text-body-2 font-weight-bold" style="color: rgba(255,255,255,0.85)">
            Marque os alunos presentes
          </span>
          <span class="text-caption" style="color: rgba(255,255,255,0.5)">
            {{ presentes.length }}/{{ alunos.length }} presentes
          </span>
        </div>

        <div v-if="loadingAlunos" class="d-flex justify-center align-center" style="min-height: 160px">
          <v-progress-circular indeterminate color="primary" size="36" />
        </div>

        <div v-else-if="alunos.length === 0" class="text-center py-6">
          <v-icon size="40" color="grey" class="mb-2">mdi-account-off-outline</v-icon>
          <p class="text-body-2 text-medium-emphasis">Nenhum aluno vinculado a esta atividade</p>
        </div>

        <div v-else class="alunos-list">
          <!-- Marcar todos -->
          <div class="aluno-row mb-1" style="border-color: rgba(255,255,255,0.2)" @click="toggleTodos">
            <div style="display: flex; align-items: center; gap: 10px; flex: 1">
              <v-icon size="20" :color="moduloCor">mdi-account-group-outline</v-icon>
              <span class="text-body-2 font-weight-semibold">{{ todosPresentes ? 'Desmarcar todos' : 'Marcar todos' }}</span>
            </div>
            <v-checkbox-btn
              :model-value="todosPresentes"
              :color="moduloCor"
              density="comfortable"
              style="flex-shrink: 0"
              @click.stop="toggleTodos"
            />
          </div>

          <v-divider class="mb-2" />

          <div
            v-for="aluno in alunos"
            :key="aluno.id"
            class="aluno-row"
            :class="{ presente: presentes.includes(aluno.id) }"
            @click="togglePresenca(aluno.id)"
          >
            <div style="display: flex; align-items: center; gap: 10px; flex: 1">
              <v-avatar size="34" rounded="lg" style="flex-shrink: 0; background: linear-gradient(135deg, #3E7DCA, #576470)">
                <span class="text-white font-weight-bold" style="font-size: 11px">{{ initials(aluno.nome) }}</span>
              </v-avatar>
              <span class="text-body-2 text-truncate">{{ aluno.nome }}</span>
            </div>
            <v-checkbox-btn
              :model-value="presentes.includes(aluno.id)"
              :color="moduloCor"
              density="comfortable"
              style="flex-shrink: 0"
              @click.stop="togglePresenca(aluno.id)"
            />
          </div>
        </div>
      </v-card-text>

      <!-- Step 3: Revisão -->
      <v-card-text v-else class="pa-5">
        <v-card rounded="lg" :style="`background: #1E2A3A; border: 1.5px solid ${moduloCor}`" class="pa-4 mb-4">
          <div class="d-flex align-center mb-2" style="gap: 8px">
            <v-icon size="18" :color="moduloCor">{{ props.modulo === 'esportes' ? 'mdi-trophy-outline' : 'mdi-palette-outline' }}</v-icon>
            <span class="text-body-2 font-weight-bold">{{ atividadeNome }}</span>
          </div>
          <div class="d-flex align-center mb-2" style="gap: 8px">
            <v-icon size="18" :color="moduloCor">mdi-calendar</v-icon>
            <span class="text-body-2">{{ formatDate(form.data_aula) }}</span>
          </div>
          <div class="d-flex align-center" style="gap: 8px">
            <v-icon size="18" color="success">mdi-check-circle-outline</v-icon>
            <span class="text-body-2">{{ presentes.length }} de {{ alunos.length }} presentes</span>
          </div>
          <div v-if="form.observacoes" class="d-flex align-start mt-2" style="gap: 8px">
            <v-icon size="18" color="grey">mdi-note-text-outline</v-icon>
            <span class="text-body-2" style="color: rgba(255,255,255,0.7)">{{ form.observacoes }}</span>
          </div>
        </v-card>

        <div class="text-body-2 font-weight-bold mb-2" style="color: rgba(255,255,255,0.85)">Presentes:</div>
        <div v-if="presentes.length === 0" class="text-body-2 text-medium-emphasis mb-3">Nenhum aluno presente</div>
        <div v-else style="display: flex; flex-wrap: wrap; gap: 6px" class="mb-3">
          <v-chip v-for="id in presentes" :key="id" size="small" color="success" variant="tonal" rounded="lg">
            {{ alunoNome(id) }}
          </v-chip>
        </div>

        <div v-if="alunos.length - presentes.length > 0">
          <div class="text-body-2 font-weight-bold mb-2" style="color: rgba(255,255,255,0.85)">Faltas:</div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px">
            <v-chip
              v-for="aluno in alunos.filter(a => !presentes.includes(a.id))"
              :key="aluno.id"
              size="small" color="error" variant="tonal" rounded="lg"
            >{{ aluno.nome }}</v-chip>
          </div>
        </div>
      </v-card-text>

      <v-divider />
      <v-card-actions class="pa-4" style="gap: 8px">
        <!-- Step 1 -->
        <template v-if="step === 1">
          <v-btn variant="flat" color="error" @click="dialog = false" class="flex-grow-1 text-none" rounded="lg">Cancelar</v-btn>
          <v-btn
            :color="moduloCor"
            variant="flat"
            :disabled="!form.atividade_id || !form.data_aula"
            :loading="loadingAlunos"
            @click="irParaChamada"
            class="flex-grow-1 text-none font-weight-bold"
            rounded="lg"
            prepend-icon="mdi-clipboard-check-outline"
          >Fazer Chamada</v-btn>
        </template>

        <!-- Step 2 -->
        <template v-else-if="step === 2">
          <v-btn variant="flat" color="secondary" @click="step = 1" class="flex-grow-1 text-none" rounded="lg">Voltar</v-btn>
          <v-btn
            :color="moduloCor"
            variant="flat"
            :disabled="alunos.length === 0"
            @click="step = 3"
            class="flex-grow-1 text-none font-weight-bold"
            rounded="lg"
            prepend-icon="mdi-eye-outline"
          >Revisar</v-btn>
        </template>

        <!-- Step 3 -->
        <template v-else>
          <v-btn variant="flat" color="secondary" @click="step = 2" class="flex-grow-1 text-none" rounded="lg">Voltar</v-btn>
          <v-btn color="success" variant="flat" :loading="loading" @click="save" class="flex-grow-1 text-none font-weight-bold" rounded="lg" prepend-icon="mdi-check">
            Confirmar
          </v-btn>
        </template>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { atividadesApi } from '@/api/atividades.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
const snackbar = useSnackbarStore()

const props = defineProps({
  modelValue: Boolean,
  atividadeInicial: { type: Object, default: null },
  chamada: { type: Object, default: null },
  modulo: String,
})

const isEditing = computed(() => !!props.chamada)

const emit = defineEmits(['update:modelValue', 'saved'])

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const moduloCor = computed(() => props.modulo === 'artes' ? '#9C27B0' : '#FF9800')

const tituloStep = computed(() => {
  if (step.value === 1) return isEditing.value ? 'Editar Chamada' : 'Nova Chamada'
  if (step.value === 2) return 'Chamada'
  return isEditing.value ? 'Salvar Chamada' : 'Confirmar Chamada'
})

const formRef = ref()
const loading = ref(false)
const loadingAlunos = ref(false)
const step = ref(1)
const atividades = ref([])
const alunos = ref([])
const presentes = ref([])

const form = ref({
  atividade_id: '',
  data_aula: new Date().toISOString().split('T')[0],
  observacoes: '',
})

const atividadeNome = computed(
  () => atividades.value.find((e) => e.id === form.value.atividade_id)?.nome ?? '',
)

const todosPresentes = computed(() => alunos.value.length > 0 && presentes.value.length === alunos.value.length)

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return

    step.value = 1
    presentes.value = []
    alunos.value = []

    const { data } = await atividadesApi.listAtividades(props.modulo)
    atividades.value = data.filter((e) => e.ativo)

    if (isEditing.value) {
      form.value = {
        atividade_id: props.chamada.atividade_id,
        data_aula: props.chamada.data_aula.split('T')[0],
        observacoes: props.chamada.observacoes ?? '',
      }
      const detalhe = await atividadesApi.getChamada(props.chamada.id)
      const alunosRes = await atividadesApi.alunosByAtividade(props.chamada.atividade_id)
      alunos.value = alunosRes.data
      presentes.value = detalhe.data.frequencias.filter((f) => f.presente).map((f) => f.aluno_id)
      step.value = 2
    } else {
      form.value = {
        atividade_id: props.atividadeInicial?.id ?? '',
        data_aula: new Date().toISOString().split('T')[0],
        observacoes: '',
      }
    }
  },
)

async function irParaChamada() {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  loadingAlunos.value = true
  try {
    const { data } = await atividadesApi.alunosByAtividade(form.value.atividade_id)
    alunos.value = data
    if (!isEditing.value) presentes.value = []
    else presentes.value = presentes.value.filter((id) => data.some((a) => a.id === id))
    step.value = 2
  } catch {
    snackbar.notify('Erro ao carregar alunos', 'error')
  } finally {
    loadingAlunos.value = false
  }
}

function togglePresenca(alunoId) {
  const idx = presentes.value.indexOf(alunoId)
  if (idx >= 0) presentes.value.splice(idx, 1)
  else presentes.value.push(alunoId)
}

function toggleTodos() {
  if (todosPresentes.value) {
    presentes.value = []
  } else {
    presentes.value = alunos.value.map((a) => a.id)
  }
}

function alunoNome(id) {
  return alunos.value.find((a) => a.id === id)?.nome ?? id
}

function initials(nome) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}

function formatDate(str) {
  if (!str) return ''
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

async function save() {
  loading.value = true
  try {
    if (isEditing.value) {
      await atividadesApi.updateChamada(props.chamada.id, {
        data_aula: form.value.data_aula,
        observacoes: form.value.observacoes || undefined,
        alunos_presentes: presentes.value,
      })
    } else {
      await atividadesApi.createChamada({
        atividade_id: form.value.atividade_id,
        data_aula: form.value.data_aula,
        observacoes: form.value.observacoes || undefined,
        alunos_presentes: presentes.value,
      })
    }
    emit('saved')
    dialog.value = false
  } catch {
    snackbar.notify('Erro ao salvar chamada', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.chamada-card.v-card {
  border: 1.5px solid v-bind(moduloCor) !important;
  background-color: #141E2B !important;
}

.alunos-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 320px;
  overflow-y: auto;
  padding-right: 2px;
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

.aluno-row:hover { border-color: rgba(255,255,255,0.2); filter: brightness(1.08); }
.aluno-row.presente { border-color: v-bind(moduloCor); background: rgba(255,255,255,0.05); }
</style>
