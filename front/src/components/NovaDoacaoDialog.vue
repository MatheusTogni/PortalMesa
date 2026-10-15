<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import AutoComplete from 'primevue/autocomplete'
import InputNumber from 'primevue/inputnumber'
import DatePicker from 'primevue/datepicker'
import Textarea from 'primevue/textarea'
import FloatLabel from 'primevue/floatlabel'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { roupasApi } from '@/api/roupas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { useNotify } from '@/composables/useNotify'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)
const loadingPessoas = ref(false)
const loadingUltimaMov = ref(false)
const pessoas = ref([])
const pessoaSuggestions = ref([])
const selectedPessoa = ref(null)
const ultimaMov = ref(null)
const pessoaFormOpen = ref(false)
const pessoaSearchQuery = ref('')
const step = ref(1)
const dataMovimentacao = ref(new Date())

function dateToStr(d) {
  if (!d) return ''
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const [y, m, d] = dateStr.split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

const initialValues = ref({
  qtd_roupas: 0,
  qtd_calcados: 0,
  qtd_acessorios: 0,
  observacoes: '',
})

const schema = z.object({
  qtd_roupas: z.number().min(0, 'Mín. 0'),
  qtd_calcados: z.number().min(0, 'Mín. 0'),
  qtd_acessorios: z.number().min(0, 'Mín. 0'),
  observacoes: z.string().optional(),
})

const resolver = zodResolver(schema)

function resetState() {
  step.value = 1
  selectedPessoa.value = null
  ultimaMov.value = null
  pessoaSearchQuery.value = ''
  dataMovimentacao.value = new Date()
  initialValues.value = { qtd_roupas: 0, qtd_calcados: 0, qtd_acessorios: 0, observacoes: '' }
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) resetState()
  },
)

async function onPessoaSelected(event) {
  const pessoa = event.value
  selectedPessoa.value = pessoa
  ultimaMov.value = null
  if (!pessoa?.id) return
  loadingUltimaMov.value = true
  try {
    const { data } = await roupasApi.listByPessoa(pessoa.id)
    ultimaMov.value = data.length > 0 ? data[0] : null
  } catch {
    notify('Erro ao carregar movimentações', 'error')
  } finally {
    loadingUltimaMov.value = false
  }
}

function searchPessoas(event) {
  const termo = event.query.toLowerCase()
  pessoaSuggestions.value = pessoas.value.filter((p) => p.nome.toLowerCase().includes(termo))
  pessoaSearchQuery.value = event.query
}

async function loadPessoas() {
  loadingPessoas.value = true
  try {
    const { data } = await pessoasApi.list()
    pessoas.value = data
  } catch {
    notify('Erro ao carregar pessoas', 'error')
  } finally {
    loadingPessoas.value = false
  }
}

async function onPessoaCriada(pessoa) {
  const { data } = await pessoasApi.list()
  pessoas.value = data
  if (pessoa?.id) {
    selectedPessoa.value = pessoa
    onPessoaSelected({ value: pessoa })
  }
}

const formValues = ref({})

function goToConfirm({ valid, values }) {
  if (!valid) return
  if (!selectedPessoa.value) return
  formValues.value = { ...values, data_movimentacao: dataMovimentacao.value }
  step.value = 2
}

const totalItens = computed(() =>
  (formValues.value.qtd_roupas || 0) + (formValues.value.qtd_calcados || 0) + (formValues.value.qtd_acessorios || 0)
)

async function save() {
  loading.value = true
  try {
    const values = formValues.value
    const payload = {
      pessoa_id: selectedPessoa.value?.id,
      qtd_roupas: values.qtd_roupas,
      qtd_calcados: values.qtd_calcados,
      qtd_acessorios: values.qtd_acessorios,
      data_movimentacao: values.data_movimentacao ? dateToStr(values.data_movimentacao) : undefined,
      observacoes: values.observacoes || undefined,
    }
    await roupasApi.create(payload)
    notify('Movimentação registrada!')
    dialog.value = false
    emit('saved')
  } catch {
    notify('Erro ao salvar movimentação', 'error')
  } finally {
    loading.value = false
  }
}

loadPessoas()
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '480px' }">
    <template #header>
      <span class="font-bold">Nova Doação</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" @click="dialog = false" />
    </template>

    <PessoaFormDialog
      v-model="pessoaFormOpen"
      :pessoa="null"
      :nome-inicial="pessoaSearchQuery"
      @saved="onPessoaCriada"
    />

    <Form v-if="step === 1" v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="goToConfirm" class="mov-form">
      <FloatLabel variant="on" class="mb-3">
        <AutoComplete
          id="pessoa"
          v-model="selectedPessoa"
          :suggestions="pessoaSuggestions"
          optionLabel="nome"
          :loading="loadingPessoas"
          fluid
          @complete="searchPessoas"
          @option-select="onPessoaSelected"
        >
          <template #empty>
            <div class="no-data-box">
              <p class="mb-2">Nenhuma pessoa encontrada</p>
              <Button
                label="Cadastrar nova pessoa"
                severity="success"
                icon="pi pi-user-plus"
                @click="pessoaFormOpen = true"
              />
            </div>
          </template>
        </AutoComplete>
        <label for="pessoa">Pessoa</label>
      </FloatLabel>

      <div v-if="ultimaMov" class="mb-3 hint-text warn">
        <i class="pi pi-arrow-up" />
        Última Doação em {{ formatDate(ultimaMov.data_movimentacao) }}
      </div>
      <div v-else-if="selectedPessoa && !loadingUltimaMov" class="mb-3 hint-text">
        Sem movimentações anteriores
      </div>
      <FloatLabel variant="on" class="mb-3">
        <InputNumber id="qtd_roupas" name="qtd_roupas" fluid :min="0" showButtons />
        <label for="qtd_roupas">Roupas</label>
      </FloatLabel>
      <FloatLabel variant="on" class="mb-3">
        <InputNumber id="qtd_calcados" name="qtd_calcados" fluid :min="0" showButtons />
        <label for="qtd_calcados">Calçados (Pares)</label>
      </FloatLabel>
      <FloatLabel variant="on" class="mb-3">
        <InputNumber id="qtd_acessorios" name="qtd_acessorios" fluid :min="0" showButtons />
        <label for="qtd_acessorios">Acessórios</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-3">
        <DatePicker id="data_movimentacao" v-model="dataMovimentacao" fluid dateFormat="dd/mm/yy" />
        <label for="data_movimentacao">Data</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-1">
        <Textarea id="observacoes" name="observacoes" fluid autoResize rows="2" />
        <label for="observacoes">Observações (opcional)</label>
      </FloatLabel>

      <div class="actions-row">
        <Button label="Cancelar" icon="pi pi-times" severity="secondary" class="flex-1 btn-soft" @click="dialog = false" />
        <Button type="submit" label="Revisar" severity="success" icon="pi pi-arrow-right" class="flex-1" />
      </div>
    </Form>

    <div v-else class="confirm-box">
      <div class="confirm-row">
        <span class="confirm-label">Pessoa</span>
        <span class="confirm-value">{{ selectedPessoa?.nome }}</span>
      </div>
      <div class="confirm-divider" />
      <div class="confirm-row">
        <span class="confirm-label">Data</span>
        <span class="confirm-value">{{ dateToStr(formValues.data_movimentacao) ? formatDate(dateToStr(formValues.data_movimentacao)) : '' }}</span>
      </div>
      <div class="confirm-divider" />
      <div class="confirm-row align-start">
        <span class="confirm-label">Itens</span>
        <div class="confirm-items">
          <span v-if="formValues.qtd_roupas > 0" class="confirm-value">{{ formValues.qtd_roupas }} Roupas</span>
          <span v-if="formValues.qtd_calcados > 0" class="confirm-value">{{ formValues.qtd_calcados }} Calçados (Pares)</span>
          <span v-if="formValues.qtd_acessorios > 0" class="confirm-value">{{ formValues.qtd_acessorios }} Acessórios</span>
          <span v-if="totalItens === 0" class="hint-text">Nenhum item</span>
        </div>
      </div>
      <template v-if="formValues.observacoes">
        <div class="confirm-divider" />
        <div class="confirm-row align-start">
          <span class="confirm-label">Obs.</span>
          <span class="confirm-value confirm-obs">{{ formValues.observacoes }}</span>
        </div>
      </template>

      <div class="actions-row">
        <Button label="Voltar" icon="pi pi-arrow-left" severity="secondary" class="flex-1 btn-soft" @click="step = 1" />
        <Button label="Confirmar" icon="pi pi-check" severity="success" :loading="loading" class="flex-1" @click="save" />
      </div>
    </div>
  </Dialog>
</template>

<style scoped>
.mov-form {
  display: flex;
  flex-direction: column;
}

.hint-text {
  font-size: 14px;
  color: var(--p-text-muted-color);
}

.hint-text.warn {
  color: var(--p-red-400);
}

.no-data-box {
  padding: 12px;
  text-align: center;
}

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.flex-1 {
  flex: 1;
}

.confirm-box {
  background: var(--p-content-hover-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 14px;
  padding: 20px;
}

.confirm-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.confirm-row.align-start {
  align-items: flex-start;
}

.confirm-divider {
  height: 1px;
  background: var(--p-content-border-color);
  margin: 8px 0;
}

.confirm-label {
  font-size: 14px;
  color: var(--p-text-muted-color);
  font-weight: 600;
  text-transform: uppercase;
}

.confirm-value {
  font-size: 14px;
  font-weight: 500;
}

.confirm-items {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-end;
}

.confirm-obs {
  text-align: right;
  max-width: 280px;
}
</style>
