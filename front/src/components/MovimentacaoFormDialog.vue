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
import Message from 'primevue/message'
import SelectButton from 'primevue/selectbutton'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { roupasApi } from '@/api/roupas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { useNotify } from '@/composables/useNotify'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import { formatDate } from '@/utils/date'
import { formatCurrency } from '@/utils/currency'
import { TIPOS_ROUPA } from '@/utils/tipoMovimento'

const { notify } = useNotify()

const props = defineProps({
  modelValue: Boolean,
  pessoaId: String,
  movimentacao: { type: Object, default: null },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const isEditing = computed(() => !!props.movimentacao)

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
const tipo = ref('doacao')

const isVenda = computed(() => tipo.value === 'venda')
const tipoLabel = computed(() => (isVenda.value ? 'Venda' : 'Doação'))

function dateToStr(d) {
  if (!d) return ''
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function strToDate(s) {
  if (!s) return null
  const [y, m, d] = s.split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d)
}

const initialValues = ref({
  qtd_roupas: 0,
  qtd_calcados: 0,
  qtd_acessorios: 0,
  valor: null,
  data_movimentacao: new Date(),
  observacoes: '',
})

const baseSchema = z.object({
  qtd_roupas: z.number().min(0, 'Mín. 0'),
  qtd_calcados: z.number().min(0, 'Mín. 0'),
  qtd_acessorios: z.number().min(0, 'Mín. 0'),
  data_movimentacao: z.date(),
  observacoes: z.string().optional(),
})

const vendaSchema = baseSchema.extend({
  valor: z.number({ error: 'Informe o valor da venda' }).positive('Valor deve ser maior que zero'),
})

const resolveDoacao = zodResolver(baseSchema)
const resolveVenda = zodResolver(vendaSchema)
const resolver = (options) => (isVenda.value ? resolveVenda(options) : resolveDoacao(options))

async function onPessoaSelected(event) {
  const pessoa = event.value
  selectedPessoa.value = pessoa
  ultimaMov.value = null
  if (!pessoa?.id) return
  loadingUltimaMov.value = true
  try {
    const { data } = await roupasApi.listByPessoa(pessoa.id)
    ultimaMov.value = data.find((m) => m.tipo === 'doacao') ?? null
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

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    step.value = 1
    selectedPessoa.value = null
    ultimaMov.value = null

    if (isEditing.value) {
      const mov = props.movimentacao
      tipo.value = mov.tipo
      initialValues.value = {
        qtd_roupas: mov.qtd_roupas,
        qtd_calcados: mov.qtd_calcados,
        qtd_acessorios: mov.qtd_acessorios,
        valor: mov.valor != null ? Number(mov.valor) : null,
        data_movimentacao: strToDate(mov.data_movimentacao),
        observacoes: mov.observacoes || '',
      }
    } else {
      tipo.value = 'doacao'
      initialValues.value = {
        qtd_roupas: 0,
        qtd_calcados: 0,
        qtd_acessorios: 0,
        valor: null,
        data_movimentacao: new Date(),
        observacoes: '',
      }
      if (!props.pessoaId) {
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
    }
  },
)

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
  if (!isEditing.value && !props.pessoaId && !selectedPessoa.value) return
  formValues.value = values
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
      tipo: tipo.value,
      valor: isVenda.value ? values.valor : undefined,
      qtd_roupas: values.qtd_roupas,
      qtd_calcados: values.qtd_calcados,
      qtd_acessorios: values.qtd_acessorios,
      data_movimentacao: values.data_movimentacao ? dateToStr(values.data_movimentacao) : undefined,
      observacoes: values.observacoes || undefined,
    }
    if (isEditing.value) {
      await roupasApi.update(props.movimentacao.id, payload)
    } else {
      const pessoaId = props.pessoaId ?? selectedPessoa.value?.id
      await roupasApi.create({ pessoa_id: pessoaId, ...payload })
    }
    emit('saved')
    dialog.value = false
  } catch {
    notify('Erro ao salvar movimentação', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <PessoaFormDialog
    v-model="pessoaFormOpen"
    :pessoa="null"
    :nome-inicial="pessoaSearchQuery"
    @saved="onPessoaCriada"
  />

  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '460px' }">
    <template #header>
      <div class="header-row">
        <IconButton v-if="step === 2" icon="pi pi-arrow-left" @click="step = 1" />
        <span class="font-bold">
          {{ step === 1 ? (isEditing ? 'Editar Movimentação' : 'Nova Movimentação') : 'Confirmar Registro' }}
        </span>
      </div>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" @click="dialog = false" />
    </template>

    <Form v-if="step === 1" v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="goToConfirm" class="mov-form">
      <SelectButton
        v-model="tipo"
        :options="TIPOS_ROUPA"
        optionLabel="label"
        optionValue="value"
        :allowEmpty="false"
        aria-label="Tipo da movimentação"
        class="tipo-select mb-3"
      />

      <template v-if="!pessoaId && !isEditing">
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
      </template>

      <div v-if="isEditing" class="mb-3 hint-text">
        <i class="pi pi-user" /> {{ movimentacao.pessoa_nome }}
      </div>
      <template v-else-if="!isVenda">
        <div v-if="ultimaMov" class="mb-3 hint-text warn">
          <i class="pi pi-arrow-up" />
          Última doação em {{ formatDate(ultimaMov.data_movimentacao) }}
        </div>
        <div v-else-if="selectedPessoa && !loadingUltimaMov" class="mb-3 hint-text">
          Sem doações anteriores
        </div>
      </template>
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

      <template v-if="isVenda">
        <FloatLabel variant="on" class="mb-3">
          <InputNumber id="valor" name="valor" fluid mode="currency" currency="BRL" locale="pt-BR" />
          <label for="valor">Valor da venda</label>
        </FloatLabel>
        <Message v-if="$form.valor?.invalid" severity="error" variant="simple" class="mb-3">
          {{ $form.valor.error?.message }}
        </Message>
      </template>

      <FloatLabel variant="on" class="mb-3">
        <DatePicker id="data_movimentacao" name="data_movimentacao" fluid dateFormat="dd/mm/yy" />
        <label for="data_movimentacao">Data</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-1">
        <Textarea id="observacoes" name="observacoes" fluid autoResize rows="2" />
        <label for="observacoes">Observações (opcional)</label>
      </FloatLabel>

      <div class="actions-row">
        <Button label="Cancelar" severity="secondary" class="flex-1 btn-soft" @click="dialog = false" />
        <Button type="submit" label="Revisar" severity="success" class="flex-1" />
      </div>
    </Form>

    <div v-else class="confirm-box">
      <div class="confirm-row">
        <span class="confirm-label">Tipo</span>
        <span class="confirm-value">{{ tipoLabel }}</span>
      </div>
      <div class="confirm-divider" />
      <div class="confirm-row">
        <span class="confirm-label">Pessoa</span>
        <span class="confirm-value">{{ isEditing ? movimentacao.pessoa_nome : selectedPessoa?.nome }}</span>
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
      <template v-if="isVenda">
        <div class="confirm-divider" />
        <div class="confirm-row">
          <span class="confirm-label">Valor</span>
          <span class="confirm-value">{{ formatCurrency(formValues.valor) }}</span>
        </div>
      </template>
      <template v-if="formValues.observacoes">
        <div class="confirm-divider" />
        <div class="confirm-row align-start">
          <span class="confirm-label">Obs.</span>
          <span class="confirm-value confirm-obs">{{ formValues.observacoes }}</span>
        </div>
      </template>

      <div class="actions-row">
        <Button label="Cancelar" severity="secondary" class="flex-1 btn-soft" @click="dialog = false" />
        <Button label="Confirmar" severity="success" :loading="loading" class="flex-1" @click="save" />
      </div>
    </div>
  </Dialog>
</template>

<style scoped>
.header-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mov-form {
  display: flex;
  flex-direction: column;
}

.tipo-select {
  display: flex;
}

.tipo-select :deep(.p-togglebutton) {
  flex: 1;
}

.section-label {
  font-size: 16px;
  color: var(--p-text-muted-color);
}

.hint-text {
  font-size: 16px;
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
  padding: 16px;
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
  font-size: 16px;
  color: var(--p-text-muted-color);
  font-weight: 600;
  text-transform: uppercase;
}

.confirm-value {
  font-size: 16px;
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
  max-width: 240px;
}
</style>
