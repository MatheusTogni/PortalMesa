<template>
  <v-dialog persistent v-model="dialog" max-width="440">
    <v-card rounded="xl" style="background-color: #141E2B" :style="{ border: `1.5px solid ${props.modulo === 'artes' ? '#9C27B0' : '#FF9800'}` }">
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
            :rules="[v => !!v || 'Nome é obrigatório']"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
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
            bg-color="#1E2A3A"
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
            bg-color="#1E2A3A"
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
            bg-color="#1E2A3A"
            class="mb-3"
          />
          <v-autocomplete
            v-model="bairroSelecionado"
            :items="bairros"
            label="Bairro"
            prepend-inner-icon="mdi-map-marker-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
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
            bg-color="#1E2A3A"
            class="mb-3"
            autofocus
          />
          <v-autocomplete
            v-model="pessoaSelecionada"
            v-model:search="pessoaSearch"
            :items="pessoaOptions"
            item-title="nome"
            item-value="id"
            label="Responsável"
            prepend-inner-icon="mdi-account-supervisor-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
            class="mb-3"
            clearable
            no-filter
            return-object
            :loading="loadingPessoas"
            no-data-text=" "
            @update:search="onPessoaSearch"
            @update:model-value="onPessoaSelecionada"
            @click:clear="onPessoaClear"
          >
            <template #no-data>
              <div class="pa-3 text-center">
                <p class="text-body-2 text-medium-emphasis mb-2">Nenhuma pessoa encontrada</p>
                <v-btn
                  color="success"
                  variant="tonal"
                  size="small"
                  rounded="lg"
                  prepend-icon="mdi-account-plus"
                  class="text-none"
                  @click="abrirCadastrarPessoa"
                >
                  Cadastrar nova pessoa
                </v-btn>
              </div>
            </template>
          </v-autocomplete>
          <v-text-field
            v-model="form.telefone_responsavel"
            label="Telefone do responsável"
            prepend-inner-icon="mdi-phone-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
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
            bg-color="#1E2A3A"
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

  <PessoaFormDialog
    v-model="showPessoaDialog"
    :nome-inicial="pessoaSearch"
    @saved="onPessoaCadastrada"
  />
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { atividadesApi } from '@/api/atividades.api'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import { useDebounce } from '@/composables/useDebounce'
import { useSnackbarStore } from '@/stores/snackbar.store'
const snackbar = useSnackbarStore()

const props = defineProps({
  modelValue: Boolean,
  aluno: { type: Object, default: null },
  modulo: String,
})

const emit = defineEmits(['update:modelValue', 'saved'])

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const formRef = ref()
const loading = ref(false)
const isEditing = computed(() => !!props.aluno)
const moduloCor = computed(() => props.modulo === 'artes' ? '#9C27B0' : '#FF9800')
const bairroSelecionado = ref('')
const bairroOutro = ref('')

const pessoaSearch = ref('')
const pessoaSelecionada = ref(null)
const pessoaOptions = ref([])
const loadingPessoas = ref(false)
const showPessoaDialog = ref(false)

const debouncedBuscarPessoas = useDebounce(async (val) => {
  loadingPessoas.value = true
  try {
    const { data } = await atividadesApi.buscarPessoas(val || undefined)
    pessoaOptions.value = data
  } catch {
    snackbar.notify('Erro ao buscar responsáveis', 'error')
  } finally {
    loadingPessoas.value = false
  }
}, 350)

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

function onPessoaSearch(val) {
  debouncedBuscarPessoas(val)
}

function onPessoaSelecionada(pessoa) {
  if (!pessoa) return
  form.value.responsavel = pessoa.nome
  form.value.telefone_responsavel = pessoa.telefone ?? ''
}

function onPessoaClear() {
  form.value.responsavel = ''
  form.value.telefone_responsavel = ''
  pessoaOptions.value = []
}

function abrirCadastrarPessoa() {
  showPessoaDialog.value = true
}

function onPessoaCadastrada(pessoaCriada) {
  if (!pessoaCriada) return
  pessoaOptions.value = [pessoaCriada]
  pessoaSelecionada.value = pessoaCriada
  form.value.responsavel = pessoaCriada.nome
  form.value.telefone_responsavel = pessoaCriada.telefone ?? ''
}

watch(
  () => props.modelValue,
  async (open) => {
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
      pessoaSelecionada.value = props.aluno?.responsavel
        ? { id: null, nome: props.aluno.responsavel, telefone: props.aluno.telefone_responsavel }
        : null
      pessoaSearch.value = ''

      loadingPessoas.value = true
      try {
        const { data } = await atividadesApi.buscarPessoas()
        pessoaOptions.value = data
        if (pessoaSelecionada.value && !pessoaSelecionada.value.id) {
          const encontrada = data.find(p => p.nome === pessoaSelecionada.value.nome)
          if (encontrada) pessoaSelecionada.value = encontrada
        }
      } catch {
        snackbar.notify('Erro ao carregar responsáveis', 'error')
      } finally {
        loadingPessoas.value = false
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
      const { data: atualizado } = await atividadesApi.updateAluno(props.aluno.id, data)
      emit('saved', atualizado)
    } else {
      const { data: criado } = await atividadesApi.createAluno(data)
      emit('saved', criado)
    }
    dialog.value = false
  } catch {
    snackbar.notify('Erro ao salvar aluno', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.aluno-card.v-card {
  border: 1.5px solid v-bind(moduloCor) !important;
  background-color: #141E2B !important;
}
</style>
