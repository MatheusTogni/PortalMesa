<template>
  <v-dialog persistent v-model="dialog" max-width="440">
    <v-card rounded="xl" style="background-color: #3B4855" :style="{ border: `1.5px solid ${props.modulo === 'artes' ? '#CE93D8' : '#FF9800'}` }">
      <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
        <span class="text-subtitle-1 font-weight-bold">{{ isEditing ? 'Editar Aluno' : 'Novo Aluno' }}</span>
        <v-btn icon="mdi-close" variant="text" size="large" :disabled="loading" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-5" style="max-height: 70vh; overflow-y: auto">
        <v-form ref="formRef" @submit.prevent="save">
          <v-text-field
            v-model="form.nome"
            label="Nome completo *"
            prepend-inner-icon="mdi-account-outline"
            :rules="[(v: string) => !!v || 'Nome é obrigatório']"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#47535F"
            class="mb-3"
            autofocus
          />
          <v-text-field
            v-model="form.telefone"
            label="Telefone"
            prepend-inner-icon="mdi-phone-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#47535F"
            class="mb-3"
            type="text"
            inputmode="numeric"
          />
          <v-text-field
            v-model="form.data_nascimento"
            label="Data de nascimento"
            prepend-inner-icon="mdi-cake-variant-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#47535F"
            class="mb-3"
            type="date"
          />
          <v-text-field
            v-model="form.endereco"
            label="Endereço"
            prepend-inner-icon="mdi-home-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#47535F"
            class="mb-3"
          />
          <v-select
            v-model="bairroSelecionado"
            :items="bairros"
            label="Bairro"
            prepend-inner-icon="mdi-map-marker-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#47535F"
            clearable
            :class="bairroSelecionado === 'Outro' ? 'mb-1' : 'mb-3'"
          />
          <v-text-field
            v-if="bairroSelecionado === 'Outro'"
            v-model="bairroOutro"
            label="Qual bairro?"
            prepend-inner-icon="mdi-map-marker-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#47535F"
            class="mb-3"
            autofocus
          />
          <v-text-field
            v-model="form.responsavel"
            label="Responsável"
            prepend-inner-icon="mdi-account-supervisor-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#47535F"
            class="mb-3"
          />
          <v-text-field
            v-model="form.telefone_responsavel"
            label="Telefone do responsável"
            prepend-inner-icon="mdi-phone-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#47535F"
            class="mb-3"
            type="text"
            inputmode="numeric"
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
          />
        </v-form>
      </v-card-text>

      <v-divider />
      <v-card-actions class="pa-4" style="gap: 8px">
        <v-btn variant="flat" color="error" @click="dialog = false" class="flex-grow-1 text-none" rounded="lg">
          Cancelar
        </v-btn>
        <v-btn
          color="success"
          variant="flat"
          :loading="loading"
          @click="save"
          class="flex-grow-1 text-none font-weight-bold"
          rounded="lg"
        >
          {{ isEditing ? 'Salvar' : 'Cadastrar' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import { atividadesApi, type Aluno } from '@/api/atividades.api'

const props = defineProps<{
  modelValue: boolean
  aluno?: Aluno | null
  modulo?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'saved', aluno?: Aluno): void
}>()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const formRef = ref()
const loading = ref(false)
const isEditing = computed(() => !!props.aluno)
const moduloCor = computed(() => props.modulo === 'artes' ? '#CE93D8' : '#FF9800')
const bairroSelecionado = ref('')
const bairroOutro = ref('')

const bairros = [
  'Jardim Maria Terezinha',
  'Bela Vista',
  'Boa Vista (1, 2 e 3)',
  'Panorama',
  'São José',
  'Santo Antônio',
  'Pioneiro',
  'Nova Divinéia',
  'Efacip',
  'Centro',
  'Primavera',
  'Outro',
]

const form = ref({
  nome: '',
  telefone: '',
  endereco: '',
  bairro: '',
  data_nascimento: '',
  responsavel: '',
  telefone_responsavel: '',
  observacoes: '',
})

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      const bairroSalvo = props.aluno?.bairro ?? ''
      const isBairroLista = bairros.includes(bairroSalvo)
      bairroSelecionado.value = bairroSalvo && !isBairroLista ? 'Outro' : bairroSalvo
      bairroOutro.value = bairroSalvo && !isBairroLista ? bairroSalvo : ''
      form.value = {
        nome: props.aluno?.nome ?? '',
        telefone: props.aluno?.telefone ?? '',
        endereco: props.aluno?.endereco ?? '',
        bairro: bairroSalvo,
        data_nascimento: props.aluno?.data_nascimento ? props.aluno.data_nascimento.split('T')[0] : '',
        responsavel: props.aluno?.responsavel ?? '',
        telefone_responsavel: props.aluno?.telefone_responsavel ?? '',
        observacoes: props.aluno?.observacoes ?? '',
      }
    }
  },
)

async function save() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  loading.value = true
  try {
    const bairroFinal = bairroSelecionado.value === 'Outro'
      ? (bairroOutro.value.trim() || undefined)
      : (bairroSelecionado.value || undefined)

    const data = {
      nome: form.value.nome.trim(),
      telefone: form.value.telefone || undefined,
      endereco: form.value.endereco || undefined,
      bairro: bairroFinal,
      data_nascimento: form.value.data_nascimento || undefined,
      responsavel: form.value.responsavel || undefined,
      telefone_responsavel: form.value.telefone_responsavel || undefined,
      observacoes: form.value.observacoes || undefined,
    }

    if (isEditing.value) {
      const { data: atualizado } = await atividadesApi.updateAluno(props.aluno!.id, data)
      emit('saved', atualizado)
    } else {
      const { data: criado } = await atividadesApi.createAluno(data)
      emit('saved', criado)
    }
    dialog.value = false
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.aluno-card.v-card {
  border: 1.5px solid v-bind(moduloCor) !important;
  background-color: #3B4855 !important;
}
</style>
