<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import Textarea from 'primevue/textarea'
import SelectButton from 'primevue/selectbutton'
import FloatLabel from 'primevue/floatlabel'
import Message from 'primevue/message'
import Button from 'primevue/button'
import { financeiroApi } from '@/api/financeiro.api'
import { useNotify } from '@/composables/useNotify'
import FinanceiroCategoriaFormDialog from '@/components/FinanceiroCategoriaFormDialog.vue'
import IconButton from '@/components/IconButton.vue'

const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
const categorias = ref([])
const loadingCategorias = ref(false)
const categoriaSelecionada = ref(null)
const tipoSelecionado = ref('entrada')
const categoriaDialogOpen = ref(false)

const tipos = [
  { label: 'Entrada', value: 'entrada' },
  { label: 'Saída', value: 'saida' },
]

function dateToStr(d) {
  if (!d) return ''
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

const initialValues = ref({
  descricao: '', valor: null, data: new Date(), observacoes: '',
})

const schema = z.object({
  descricao: z.string().min(1, 'Descrição é obrigatória'),
  valor: z.number({ invalid_type_error: 'Valor é obrigatório' }).positive('Valor deve ser maior que zero'),
  data: z.date({ invalid_type_error: 'Data é obrigatória' }),
  observacoes: z.string().optional(),
})

const resolver = zodResolver(schema)

async function loadCategorias() {
  loadingCategorias.value = true
  try {
    const { data } = await financeiroApi.listCategorias()
    categorias.value = data
  } catch {
    notify('Erro ao carregar categorias', 'error')
  } finally {
    loadingCategorias.value = false
  }
}

function onCategoriaCriada(categoria) {
  categorias.value = [...categorias.value, categoria].sort((a, b) => a.nome.localeCompare(b.nome))
  categoriaSelecionada.value = categoria.id
}

function cancelar() {
  router.push('/financeiro')
}

async function handleSubmit({ valid, values }) {
  if (!categoriaSelecionada.value) return
  if (!valid) return

  loading.value = true
  try {
    await financeiroApi.createLancamento({
      categoria_id: categoriaSelecionada.value,
      tipo: tipoSelecionado.value,
      descricao: values.descricao.trim(),
      valor: values.valor,
      data: dateToStr(values.data),
      observacoes: values.observacoes || undefined,
    })
    notify('Lançamento registrado!')
    router.push('/financeiro')
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar lançamento', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(loadCategorias)
</script>

<template>
  <div class="lancar-page">
    <h1 class="page-title">Novo Lançamento</h1>
    <p class="page-sub">Registre uma entrada ou saída financeira.</p>

    <div class="form-wrap">
      <SelectButton v-model="tipoSelecionado" :options="tipos" optionLabel="label" optionValue="value" :allowEmpty="false" class="mb-4 tipo-select" />

      <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="lancamento-form">
        <FloatLabel variant="on" class="mb-1">
          <InputText id="descricao" name="descricao" fluid autofocus />
          <label for="descricao">Descrição</label>
        </FloatLabel>
        <Message v-if="$form.descricao?.invalid" severity="error" variant="simple" class="mb-3">
          {{ $form.descricao.error?.message }}
        </Message>

        <FloatLabel variant="on" class="mb-1">
          <InputNumber id="valor" name="valor" fluid mode="currency" currency="BRL" locale="pt-BR" />
          <label for="valor">Valor</label>
        </FloatLabel>
        <Message v-if="$form.valor?.invalid" severity="error" variant="simple" class="mb-3">
          {{ $form.valor.error?.message }}
        </Message>

        <FloatLabel variant="on" class="mb-1">
          <DatePicker id="data" name="data" fluid dateFormat="dd/mm/yy" />
          <label for="data">Data</label>
        </FloatLabel>
        <Message v-if="$form.data?.invalid" severity="error" variant="simple" class="mb-3">
          {{ $form.data.error?.message }}
        </Message>

        <div class="categoria-row mb-1">
          <FloatLabel variant="on" class="categoria-select">
            <Select
              id="categoria"
              v-model="categoriaSelecionada"
              :options="categorias"
              optionLabel="nome"
              optionValue="id"
              :loading="loadingCategorias"
              filter
              fluid
            />
            <label for="categoria">Categoria</label>
          </FloatLabel>
          <IconButton icon="pi pi-plus" aria-label="Nova categoria" @click="categoriaDialogOpen = true" />
        </div>
        <Message v-if="!categoriaSelecionada" severity="secondary" variant="simple" class="mb-3">
          Selecione ou cadastre uma categoria
        </Message>

        <FloatLabel variant="on" class="mb-1">
          <Textarea id="observacoes" name="observacoes" fluid autoResize rows="2" />
          <label for="observacoes">Observações</label>
        </FloatLabel>

        <div class="actions-row">
          <Button label="Cancelar" icon="pi pi-times" severity="danger" class="flex-1" @click="cancelar" />
          <Button type="submit" label="Registrar" icon="pi pi-check" :loading="loading" :disabled="!categoriaSelecionada" class="flex-1 btn-confirm-dialog" />
        </div>
      </Form>
    </div>

    <FinanceiroCategoriaFormDialog v-model="categoriaDialogOpen" @saved="onCategoriaCriada" />
  </div>
</template>

<style scoped>
.lancar-page {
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

.tipo-select {
  display: flex;
}

.tipo-select :deep(.p-togglebutton) {
  flex: 1;
}

.lancamento-form {
  display: flex;
  flex-direction: column;
}

.categoria-row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.categoria-select {
  flex: 1;
  min-width: 0;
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
