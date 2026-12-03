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
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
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
const data = ref(new Date())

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
  descricao: '', valor: null, observacoes: '',
})

const schema = z.object({
  descricao: z.string().min(1, 'Descrição é obrigatória'),
  valor: z.number({ invalid_type_error: 'Valor é obrigatório' }).positive('Valor deve ser maior que zero'),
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
      data: dateToStr(data.value),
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
    <div class="form-wrap">
      <SelectButton v-model="tipoSelecionado" :options="tipos" optionLabel="label" optionValue="value" :allowEmpty="false" class="mb-4 tipo-select" />

      <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="lancamento-form">
        <FloatLabel variant="in" class="mb-3">
          <IconField>
            <CampoIcone campo="texto" />
            <InputText id="descricao" name="descricao" fluid autofocus />
          </IconField>
          <label for="descricao">Descrição</label>
        </FloatLabel>
        <Message v-if="$form.descricao?.invalid" severity="error" variant="simple" class="mb-3">
          {{ $form.descricao.error?.message }}
        </Message>

        <FloatLabel variant="in" class="mb-3">
          <IconField>
            <CampoIcone campo="valor" />
            <InputNumber id="valor" name="valor" fluid mode="currency" currency="BRL" locale="pt-BR" />
          </IconField>
          <label for="valor">Valor</label>
        </FloatLabel>
        <Message v-if="$form.valor?.invalid" severity="error" variant="simple" class="mb-3">
          {{ $form.valor.error?.message }}
        </Message>

        <FloatLabel variant="in" class="mb-3">
          <IconField>
            <CampoIcone campo="data" />
            <DatePicker id="data" v-model="data" fluid dateFormat="dd/mm/yy" />
          </IconField>
          <label for="data">Data</label>
        </FloatLabel>

        <div class="categoria-row mb-3">
          <FloatLabel variant="in" class="categoria-select">
            <IconField>
              <CampoIcone campo="categoria" />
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
            </IconField>
            <label for="categoria">Categoria</label>
          </FloatLabel>
          <IconButton icon="pi pi-plus" aria-label="Nova categoria" @click="categoriaDialogOpen = true" />
        </div>
        <Message v-if="!categoriaSelecionada" severity="secondary" variant="simple" class="mb-3">
          Selecione ou cadastre uma categoria
        </Message>

        <FloatLabel variant="in" class="mb-1">
          <IconField>
            <CampoIcone campo="texto" />
            <Textarea id="observacoes" name="observacoes" fluid autoResize rows="2" />
          </IconField>
          <label for="observacoes">Observações</label>
        </FloatLabel>

        <div class="actions-row">
          <Button label="Cancelar" icon="pi pi-times" severity="secondary" class="flex-1 btn-soft" @click="cancelar" />
          <Button type="submit" label="Registrar" severity="success" icon="pi pi-check" :loading="loading" :disabled="!categoriaSelecionada" class="flex-1" />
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
