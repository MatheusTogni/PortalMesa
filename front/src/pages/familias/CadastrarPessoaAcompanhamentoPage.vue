<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import Textarea from 'primevue/textarea'
import FloatLabel from 'primevue/floatlabel'
import Message from 'primevue/message'
import Button from 'primevue/button'
import { pessoasAcompanhamentoApi } from '@/api/pessoasAcompanhamento.api'
import { useDebounce } from '@/composables/useDebounce'
import { useNotify } from '@/composables/useNotify'

const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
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
    responsaveis.value = data
  } finally {
    loadingResponsaveis.value = false
  }
}

function cancelar() {
  router.push('/familias-pessoas')
}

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
    await pessoasAcompanhamentoApi.create(data)
    notify('Pessoa cadastrada!')
    router.push('/familias-pessoas')
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar pessoa', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(buscarResponsaveis)
</script>

<template>
  <div class="cadastrar-pessoa-acomp-page">
    <h1 class="page-title">Cadastrar Pessoa</h1>
    <p class="page-sub">Cadastre uma nova pessoa de acompanhamento do módulo de famílias.</p>

    <div class="form-wrap">
      <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="pessoa-acomp-form">
        <FloatLabel variant="on" class="mb-1">
          <InputText id="nome" name="nome" fluid autofocus />
          <label for="nome">Nome completo</label>
        </FloatLabel>
        <Message v-if="$form.nome?.invalid" severity="error" variant="simple" class="mb-3">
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
          <Button label="Cancelar" icon="pi pi-times" severity="danger" class="flex-1" @click="cancelar" />
          <Button type="submit" label="Cadastrar" icon="pi pi-check" :loading="loading" class="flex-1 btn-confirm-dialog" />
        </div>
      </Form>
    </div>
  </div>
</template>

<style scoped>
.cadastrar-pessoa-acomp-page {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
  text-align: center;
}

.page-sub {
  font-size: 16px;
  color: var(--p-text-muted-color);
  margin-top: 4px;
  margin-bottom: 24px;
  text-align: center;
}

.form-wrap {
  width: 100%;
  max-width: 560px;
}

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
