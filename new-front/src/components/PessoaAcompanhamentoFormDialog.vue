<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import Textarea from 'primevue/textarea'
import FloatLabel from 'primevue/floatlabel'
import Message from 'primevue/message'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { pessoasAcompanhamentoApi } from '@/api/pessoasAcompanhamento.api'
import { useDebounce } from '@/composables/useDebounce'
import { useNotify } from '@/composables/useNotify'

const props = defineProps({
  modelValue: Boolean,
  pessoa: { type: Object, default: null },
  nomeInicial: String,
  familiaId: String,
})

const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)
const isEditing = computed(() => !!props.pessoa)
const bairroSelecionado = ref('')
const bairroOutro = ref('')
const responsavelSelecionado = ref(null)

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

const generos = ['Masculino', 'Feminino']

function strToDate(s) {
  if (!s) return null
  const [y, m, d] = s.split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d)
}

function dateToStr(d) {
  if (!d) return ''
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

const initialValues = ref({
  nome: '',
  data_nascimento: null,
  genero: '',
  telefone: '',
  documento: '',
  nacionalidade: '',
  endereco: '',
  observacoes: '',
})

const schema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  data_nascimento: z.date().nullable().optional(),
  genero: z.string().optional(),
  telefone: z.string().optional(),
  documento: z.string().optional(),
  nacionalidade: z.string().optional(),
  endereco: z.string().optional(),
  observacoes: z.string().optional(),
})

const resolver = zodResolver(schema)

const debouncedBuscarResponsaveis = useDebounce(() => buscarResponsaveis())

watch(responsavelSearch, () => {
  debouncedBuscarResponsaveis()
})

async function buscarResponsaveis() {
  loadingResponsaveis.value = true
  try {
    const { data } = await pessoasAcompanhamentoApi.list(responsavelSearch.value || undefined)
    responsaveis.value = isEditing.value ? data.filter((p) => p.id !== props.pessoa.id) : data
  } finally {
    loadingResponsaveis.value = false
  }
}

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    const bairroSalvo = props.pessoa?.bairro ?? ''
    const isBairroLista = bairros.includes(bairroSalvo)
    bairroSelecionado.value = bairroSalvo && !isBairroLista ? 'Outro' : bairroSalvo
    bairroOutro.value = bairroSalvo && !isBairroLista ? bairroSalvo : ''
    responsavelSelecionado.value = props.pessoa?.responsavel_id ?? null
    initialValues.value = {
      nome: props.pessoa?.nome ?? props.nomeInicial ?? '',
      data_nascimento: strToDate(props.pessoa?.data_nascimento),
      genero: props.pessoa?.genero ?? '',
      telefone: props.pessoa?.telefone ?? '',
      documento: props.pessoa?.documento ?? '',
      nacionalidade: props.pessoa?.nacionalidade ?? '',
      endereco: props.pessoa?.endereco ?? '',
      observacoes: props.pessoa?.observacoes ?? '',
    }
    buscarResponsaveis()
  },
)

async function handleSubmit({ valid, values }) {
  if (!valid) return

  loading.value = true
  try {
    const bairroFinal = bairroSelecionado.value === 'Outro'
      ? (bairroOutro.value.trim() || undefined)
      : (bairroSelecionado.value || undefined)

    const data = {
      nome: values.nome.trim(),
      data_nascimento: values.data_nascimento ? dateToStr(values.data_nascimento) : undefined,
      genero: values.genero || undefined,
      telefone: values.telefone || undefined,
      documento: values.documento || undefined,
      nacionalidade: values.nacionalidade || undefined,
      endereco: values.endereco || undefined,
      bairro: bairroFinal,
      observacoes: values.observacoes || undefined,
      responsavel_id: responsavelSelecionado.value || undefined,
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
    notify(err?.response?.data?.message ?? 'Erro ao salvar pessoa', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '460px' }">
    <template #header>
      <span class="font-bold">{{ isEditing ? 'Editar Pessoa' : 'Nova Pessoa' }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" size="small" @click="dialog = false" />
    </template>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="pessoa-acomp-form">
      <FloatLabel variant="on" class="mb-1">
        <InputText id="nome" name="nome" fluid autofocus />
        <label for="nome">Nome completo</label>
      </FloatLabel>
      <Message v-if="$form.nome?.invalid" severity="error" size="small" variant="simple" class="mb-3">
        {{ $form.nome.error?.message }}
      </Message>

      <FloatLabel variant="on" class="mb-3">
        <DatePicker id="data_nascimento" name="data_nascimento" fluid dateFormat="dd/mm/yy" />
        <label for="data_nascimento">Data de nascimento</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-3">
        <Select id="genero" name="genero" :options="generos" showClear fluid />
        <label for="genero">Gênero</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-3">
        <InputText id="telefone" name="telefone" fluid inputmode="numeric" />
        <label for="telefone">Telefone</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-3">
        <InputText id="documento" name="documento" fluid />
        <label for="documento">Documento</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-3">
        <InputText id="nacionalidade" name="nacionalidade" fluid />
        <label for="nacionalidade">Nacionalidade</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-3">
        <InputText id="endereco" name="endereco" fluid />
        <label for="endereco">Endereço</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-1">
        <Select id="bairro" v-model="bairroSelecionado" :options="bairros" showClear filter fluid />
        <label for="bairro">Bairro</label>
      </FloatLabel>

      <FloatLabel v-if="bairroSelecionado === 'Outro'" variant="on" class="mb-3 mt-3">
        <InputText id="bairroOutro" v-model="bairroOutro" fluid autofocus />
        <label for="bairroOutro">Qual bairro?</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-3 mt-3">
        <Select
          id="responsavel"
          v-model="responsavelSelecionado"
          :options="responsaveis"
          optionLabel="nome"
          optionValue="id"
          :loading="loadingResponsaveis"
          filter
          showClear
          fluid
          @filter="responsavelSearch = $event.value"
        />
        <label for="responsavel">Responsável (opcional)</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-1">
        <Textarea id="observacoes" name="observacoes" fluid autoResize rows="2" />
        <label for="observacoes">Observações</label>
      </FloatLabel>

      <div class="actions-row">
        <Button label="Cancelar" severity="secondary" outlined class="flex-1" @click="dialog = false" />
        <Button
          type="submit"
          :label="isEditing ? 'Salvar' : 'Cadastrar'"
          severity="success"
          :loading="loading"
          class="flex-1"
        />
      </div>
    </Form>
  </Dialog>
</template>

<style scoped>
.pessoa-acomp-form {
  display: flex;
  flex-direction: column;
}

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.flex-1 {
  flex: 1;
}
</style>
