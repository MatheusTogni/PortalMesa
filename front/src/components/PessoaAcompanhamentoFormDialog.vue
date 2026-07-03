<template>
  <v-dialog persistent v-model="dialog" max-width="440">
    <v-card rounded="xl" class="pessoa-card">
      <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
        <span class="text-subtitle-1 font-weight-bold">{{ isEditing ? 'Editar Pessoa' : 'Nova Pessoa' }}</span>
        <v-btn icon="mdi-close" variant="text" size="large" :disabled="loading" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-5">
        <v-form ref="formRef" @submit.prevent="save">
          <v-text-field
            v-model="form.nome"
            label="Nome completo *"
            prepend-inner-icon="mdi-account-outline"
            :rules="[v => !!v || 'Nome é obrigatório']"
            class="mb-3"
            autofocus
          />
          <v-row dense class="mb-1">
            <v-col cols="6">
              <v-text-field
                v-model="form.data_nascimento"
                label="Data de nascimento"
                prepend-inner-icon="mdi-cake-variant-outline"
                type="date"
              />
            </v-col>
            <v-col cols="6">
              <v-select
                v-model="form.genero"
                :items="['Masculino', 'Feminino', 'Outro']"
                label="Gênero"
                clearable
              />
            </v-col>
          </v-row>
          <v-text-field
            v-model="form.telefone"
            label="Telefone"
            prepend-inner-icon="mdi-phone-outline"
            class="mb-3"
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
          />
          <v-row dense class="mb-1">
            <v-col cols="6">
              <v-text-field
                v-model="form.documento"
                label="Documento"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model="form.nacionalidade"
                label="Nacionalidade"
              />
            </v-col>
          </v-row>
          <v-text-field
            v-model="form.endereco"
            label="Endereço"
            prepend-inner-icon="mdi-home-outline"
            class="mb-3"
          />
          <v-autocomplete
            v-model="bairroSelecionado"
            :items="bairros"
            label="Bairro"
            prepend-inner-icon="mdi-map-marker-outline"
            clearable
            :class="bairroSelecionado === 'Outro' ? 'mb-1' : 'mb-3'"
          />
          <v-text-field
            v-if="bairroSelecionado === 'Outro'"
            v-model="bairroOutro"
            label="Qual bairro?"
            prepend-inner-icon="mdi-map-marker-outline"
            class="mb-3"
            autofocus
          />
          <v-autocomplete
            v-model="form.responsavel_id"
            :items="responsaveis"
            item-title="nome"
            item-value="id"
            label="Responsável (opcional)"
            prepend-inner-icon="mdi-account-supervisor-outline"
            :loading="loadingResponsaveis"
            clearable
            class="mb-3"
            @update:search="responsavelSearch = $event"
          />
          <v-textarea
            v-model="form.observacoes"
            label="Observações"
            prepend-inner-icon="mdi-note-text-outline"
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

<script setup>
import { ref, computed, watch } from 'vue'
import { pessoasAcompanhamentoApi } from '@/api/pessoasAcompanhamento.api'
import { useDebounce } from '@/composables/useDebounce'
import { useSnackbarStore } from '@/stores/snackbar.store'

const props = defineProps({
  modelValue: Boolean,
  pessoa: { type: Object, default: null },
  nomeInicial: String,
  familiaId: String,
})

const emit = defineEmits(['update:modelValue', 'saved'])

const snackbar = useSnackbarStore()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const formRef = ref()
const loading = ref(false)
const isEditing = computed(() => !!props.pessoa)
const bairroSelecionado = ref('')
const bairroOutro = ref('')

const responsaveis = ref([])
const responsavelSearch = ref('')
const loadingResponsaveis = ref(false)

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
  nome: '', data_nascimento: '', genero: '', documento: '', telefone: '',
  nacionalidade: '', endereco: '', bairro: '', observacoes: '', responsavel_id: null,
})

const debouncedBuscarResponsaveis = useDebounce(() => buscarResponsaveis())

watch(responsavelSearch, () => {
  debouncedBuscarResponsaveis()
})

async function buscarResponsaveis() {
  loadingResponsaveis.value = true
  try {
    const { data } = await pessoasAcompanhamentoApi.list(responsavelSearch.value || undefined)
    responsaveis.value = isEditing.value ? data.filter(p => p.id !== props.pessoa.id) : data
  } finally {
    loadingResponsaveis.value = false
  }
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      const bairroSalvo = props.pessoa?.bairro ?? ''
      const isBairroLista = bairros.includes(bairroSalvo)
      bairroSelecionado.value = bairroSalvo && !isBairroLista ? 'Outro' : bairroSalvo
      bairroOutro.value = bairroSalvo && !isBairroLista ? bairroSalvo : ''
      form.value = {
        nome: props.pessoa?.nome ?? props.nomeInicial ?? '',
        data_nascimento: props.pessoa?.data_nascimento?.split('T')[0] ?? '',
        genero: props.pessoa?.genero ?? '',
        documento: props.pessoa?.documento ?? '',
        telefone: props.pessoa?.telefone ?? '',
        nacionalidade: props.pessoa?.nacionalidade ?? '',
        endereco: props.pessoa?.endereco ?? '',
        bairro: bairroSalvo,
        observacoes: props.pessoa?.observacoes ?? '',
        responsavel_id: props.pessoa?.responsavel_id ?? null,
      }
      buscarResponsaveis()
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
      data_nascimento: form.value.data_nascimento || undefined,
      genero: form.value.genero || undefined,
      documento: form.value.documento || undefined,
      telefone: form.value.telefone || undefined,
      nacionalidade: form.value.nacionalidade || undefined,
      endereco: form.value.endereco || undefined,
      bairro: bairroFinal,
      observacoes: form.value.observacoes || undefined,
      responsavel_id: form.value.responsavel_id || undefined,
    }
    if (isEditing.value) {
      await pessoasAcompanhamentoApi.update(props.pessoa.id, data)
      emit('saved')
    } else {
      if (props.familiaId) data.familia_id = props.familiaId
      const { data: criada } = await pessoasAcompanhamentoApi.create(data)
      emit('saved', criada)
    }
    dialog.value = false
  } catch (err) {
    const msg = err?.response?.data?.message
    snackbar.notify(msg ?? 'Erro ao salvar pessoa', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.pessoa-card {
  border: 1.5px solid #4DB6AC !important;
}
</style>
