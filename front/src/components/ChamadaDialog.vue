<template>
  <v-dialog persistent v-model="dialog" max-width="480">
    <v-card rounded="xl" class="chamada-card">
      <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
        <span class="text-subtitle-1 font-weight-bold">
          {{ step === 1 ? 'Nova Chamada' : 'Confirmar Chamada' }}
        </span>
        <v-btn icon="mdi-close" variant="text" size="large" :disabled="loading" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>
      <v-divider />

      <!-- Step 1 -->
      <v-card-text v-if="step === 1" class="pa-5">
        <v-form ref="formRef">
          <v-select
            v-model="form.atividade_id"
            :items="atividades"
            item-title="nome"
            item-value="id"
            label="Atividade *"
            prepend-inner-icon="mdi-trophy-outline"
            :rules="[(v: string) => !!v || 'Selecione uma atividade']"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#47535F"
            class="mb-3"
            @update:model-value="onAtividadeChange"
          >
            <template #item="{ item, props: iProps }">
              <v-list-item v-bind="iProps">
                <template #prepend>
                  <v-icon size="18" :color="(item as any).raw.modulo === 'esportes' ? '#FF9800' : '#CE93D8'" class="mr-2">
                    {{ (item as any).raw.modulo === 'esportes' ? 'mdi-trophy-outline' : 'mdi-palette-outline' }}
                  </v-icon>
                </template>
                <template #append>
                  <v-chip size="x-small" :color="(item as any).raw.modulo === 'esportes' ? 'warning' : 'purple'" variant="tonal" rounded="lg">
                    {{ (item as any).raw.modulo === 'esportes' ? 'Esporte' : 'Arte' }}
                  </v-chip>
                </template>
              </v-list-item>
            </template>
          </v-select>

          <v-text-field
            v-model="form.data_aula"
            label="Data da aula *"
            prepend-inner-icon="mdi-calendar"
            type="date"
            :rules="[(v: string) => !!v || 'Data é obrigatória']"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#47535F"
            class="mb-3"
          />
          <v-textarea
            v-model="form.observacoes"
            label="Observações"
            prepend-inner-icon="mdi-note-text-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#47535F"
            rows="2"
            auto-grow
            class="mb-4"
          />

          <div v-if="form.atividade_id">
            <div class="text-body-2 font-weight-bold mb-3" style="color: rgba(255,255,255,0.85)">
              Chamada dos alunos
              <span class="text-caption" style="color: rgba(255,255,255,0.5); margin-left: 6px">
                ({{ presentes.length }}/{{ alunos.length }} presentes)
              </span>
            </div>

            <div v-if="loadingAlunos" class="d-flex justify-center py-4">
              <v-progress-circular indeterminate color="primary" size="32" />
            </div>

            <div v-else-if="alunos.length === 0" class="text-center py-4">
              <v-icon size="36" color="grey" class="mb-1">mdi-account-off-outline</v-icon>
              <p class="text-body-2 text-medium-emphasis">Nenhum aluno vinculado a esta atividade</p>
            </div>

            <div v-else class="alunos-list">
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
                <v-chip
                  size="x-small"
                  rounded="lg"
                  :color="presentes.includes(aluno.id) ? 'success' : 'error'"
                  variant="flat"
                  style="font-weight: 700; font-size: 10px; flex-shrink: 0"
                >
                  {{ presentes.includes(aluno.id) ? 'Presente' : 'Faltou' }}
                </v-chip>
              </div>
            </div>
          </div>
        </v-form>
      </v-card-text>

      <!-- Step 2: Confirmação -->
      <v-card-text v-else class="pa-5">
        <v-card rounded="lg" :style="`background: #47535F; border: 1.5px solid ${moduloCor}`" class="pa-4 mb-4">
          <div class="d-flex align-center mb-2" style="gap: 8px">
            <v-icon size="18" :color="moduloCor">mdi-trophy-outline</v-icon>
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
        <div v-if="presentes.length === 0" class="text-body-2 text-medium-emphasis">Nenhum aluno presente</div>
        <div v-else style="display: flex; flex-wrap: wrap; gap: 6px">
          <v-chip v-for="id in presentes" :key="id" size="small" color="success" variant="tonal" rounded="lg">
            {{ alunoNome(id) }}
          </v-chip>
        </div>

        <div v-if="alunos.length - presentes.length > 0" class="mt-3">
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
        <template v-if="step === 1">
          <v-btn variant="flat" color="error" @click="dialog = false" class="flex-grow-1 text-none" rounded="lg">Cancelar</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            :disabled="!form.atividade_id || !form.data_aula"
            @click="goConfirm"
            class="flex-grow-1 text-none font-weight-bold"
            rounded="lg"
          >Revisar</v-btn>
        </template>
        <template v-else>
          <v-btn variant="flat" color="secondary" @click="step = 1" class="flex-grow-1 text-none" rounded="lg">Voltar</v-btn>
          <v-btn color="success" variant="flat" :loading="loading" @click="save" class="flex-grow-1 text-none font-weight-bold" rounded="lg">
            Confirmar
          </v-btn>
        </template>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import { atividadesApi, type Atividade, type Aluno } from '@/api/atividades.api'

const props = defineProps<{
  modelValue: boolean
  atividadeInicial?: Atividade | null
  modulo?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'saved'): void
}>()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const moduloCor = computed(() => props.modulo === 'artes' ? '#9C27B0' : '#FF9800')

const formRef = ref()
const loading = ref(false)
const loadingAlunos = ref(false)
const step = ref(1)
const atividades = ref<Atividade[]>([])
const alunos = ref<Aluno[]>([])
const presentes = ref<string[]>([])

const form = ref({
  atividade_id: '',
  data_aula: new Date().toISOString().split('T')[0],
  observacoes: '',
})

const atividadeNome = computed(
  () => atividades.value.find((e) => e.id === form.value.atividade_id)?.nome ?? '',
)

watch(
  () => props.modelValue,
  async (open) => {
    if (open) {
      step.value = 1
      presentes.value = []
      alunos.value = []
      form.value = {
        atividade_id: props.atividadeInicial?.id ?? '',
        data_aula: new Date().toISOString().split('T')[0],
        observacoes: '',
      }
      const { data } = await atividadesApi.listAtividades(props.modulo)
      atividades.value = data.filter((e) => e.ativo)
      if (form.value.atividade_id) {
        await carregarAlunos(form.value.atividade_id)
      }
    }
  },
)

async function onAtividadeChange(id: string) {
  presentes.value = []
  alunos.value = []
  if (id) await carregarAlunos(id)
}

async function carregarAlunos(atividadeId: string) {
  loadingAlunos.value = true
  try {
    const { data } = await atividadesApi.alunosByAtividade(atividadeId)
    alunos.value = data
    presentes.value = data.map((a) => a.id)
  } finally {
    loadingAlunos.value = false
  }
}

function togglePresenca(alunoId: string) {
  const idx = presentes.value.indexOf(alunoId)
  if (idx >= 0) presentes.value.splice(idx, 1)
  else presentes.value.push(alunoId)
}

async function goConfirm() {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  step.value = 2
}

function alunoNome(id: string) {
  return alunos.value.find((a) => a.id === id)?.nome ?? id
}

function initials(nome: string) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}

function formatDate(str: string) {
  if (!str) return ''
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

async function save() {
  loading.value = true
  try {
    await atividadesApi.createChamada({
      atividade_id: form.value.atividade_id,
      data_aula: form.value.data_aula,
      observacoes: form.value.observacoes || undefined,
      alunos_presentes: presentes.value,
    })
    emit('saved')
    dialog.value = false
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.chamada-card {
  border: 1.5px solid v-bind(moduloCor) !important;
  background-color: #3B4855 !important;
}

.alunos-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 280px;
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
  background: #47535F;
  border: 1.5px solid rgba(255, 255, 255, 0.08);
  cursor: pointer;
  transition: all 0.15s ease;
}

.aluno-row:hover { border-color: rgba(62, 125, 202, 0.5); filter: brightness(1.1); }
.aluno-row.presente { border-color: rgba(76, 175, 125, 0.4); background: rgba(48, 80, 57, 0.4); }
</style>
