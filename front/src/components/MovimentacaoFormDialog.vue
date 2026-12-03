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
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import Message from 'primevue/message'
import SelectButton from 'primevue/selectbutton'
import Button from 'primevue/button'
import { useConfirm } from 'primevue/useconfirm'
import IconButton from '@/components/IconButton.vue'
import { roupasApi } from '@/api/roupas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { useNotify } from '@/composables/useNotify'
import { formatDate, parseLocalDate, toISODate } from '@/utils/date'
import { formatCurrency } from '@/utils/currency'
import { TIPOS_ROUPA } from '@/utils/tipoMovimento'

const { notify } = useNotify()
const confirm = useConfirm()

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
const loadingEleg = ref(false)
const pessoas = ref([])
const pessoaSuggestions = ref([])
const selectedPessoa = ref(null)
const elegibilidade = ref(null)
const step = ref(1)
const tipo = ref('venda')

const isVenda = computed(() => tipo.value === 'venda')
const tipoLabel = computed(() => (isVenda.value ? 'Venda' : 'Doação'))
const credito = computed(() => elegibilidade.value?.credito ?? 0)
const naoApta = computed(() => !isEditing.value && elegibilidade.value && !elegibilidade.value.pode)
const avisoPrimeiraVenda = computed(() =>
  isVenda.value && !isEditing.value && elegibilidade.value?.pode
  && elegibilidade.value.primeira_venda && elegibilidade.value.pendencias.length > 0,
)

function resumoCredito(valor) {
  const total = Number(valor ?? 0)
  const usado = Math.min(total, credito.value)
  return { total, usado, aPagar: total - usado }
}

const initialValues = ref({
  qtd_roupas: 0,
  qtd_calcados: 0,
  qtd_acessorios: 0,
  valor: null,
  observacoes: '',
})

// Fora do Form: o DatePicker só exibe o valor recebido por v-model, ignorando o initialValues do Form.
const dataMovimentacao = ref(new Date())

const baseSchema = z.object({
  qtd_roupas: z.number().min(0, 'Mín. 0'),
  qtd_calcados: z.number().min(0, 'Mín. 0'),
  qtd_acessorios: z.number().min(0, 'Mín. 0'),
  observacoes: z.string().optional(),
})

const vendaSchema = baseSchema.extend({
  valor: z.number({ error: 'Informe o valor total das peças' }).positive('Valor deve ser maior que zero'),
})

const resolveDoacao = zodResolver(baseSchema)
const resolveVenda = zodResolver(vendaSchema)
const resolver = (options) => (isVenda.value ? resolveVenda(options) : resolveDoacao(options))

async function carregarElegibilidade(pessoaId) {
  elegibilidade.value = null
  if (!pessoaId) return
  loadingEleg.value = true
  try {
    const params = { data: toISODate(dataMovimentacao.value) ?? undefined, tipo: tipo.value }
    if (isEditing.value) params.ignorar = props.movimentacao.id
    const { data } = await roupasApi.elegibilidade(pessoaId, params)
    if (pessoaIdAtual() === pessoaId) elegibilidade.value = data
  } catch {
    notify('Erro ao consultar a situação da pessoa', 'error')
  } finally {
    loadingEleg.value = false
  }
}

function pessoaIdAtual() {
  return props.movimentacao?.pessoa_id ?? props.pessoaId ?? selectedPessoa.value?.id
}

watch(
  () => toISODate(dataMovimentacao.value),
  (nova, antiga) => {
    if (!props.modelValue || !antiga || nova?.slice(0, 7) === antiga.slice(0, 7)) return
    carregarElegibilidade(pessoaIdAtual())
  },
)

watch(tipo, () => {
  if (props.modelValue && elegibilidade.value) carregarElegibilidade(pessoaIdAtual())
})

function onPessoaSelected(event) {
  selectedPessoa.value = event.value
  carregarElegibilidade(event.value?.id)
}

function searchPessoas(event) {
  const termo = event.query.toLowerCase()
  pessoaSuggestions.value = pessoas.value.filter((p) => p.nome.toLowerCase().includes(termo))
}

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    step.value = 1
    selectedPessoa.value = null
    elegibilidade.value = null

    if (isEditing.value) {
      const mov = props.movimentacao
      tipo.value = mov.tipo
      initialValues.value = {
        qtd_roupas: mov.qtd_roupas,
        qtd_calcados: mov.qtd_calcados,
        qtd_acessorios: mov.qtd_acessorios,
        valor: mov.valor != null ? Number(mov.valor) : null,
        observacoes: mov.observacoes || '',
      }
      dataMovimentacao.value = parseLocalDate(mov.data_movimentacao)
      carregarElegibilidade(mov.pessoa_id)
      return
    }

    tipo.value = 'venda'
    initialValues.value = {
      qtd_roupas: 0,
      qtd_calcados: 0,
      qtd_acessorios: 0,
      valor: null,
      observacoes: '',
    }
    dataMovimentacao.value = new Date()
    if (props.pessoaId) {
      carregarElegibilidade(props.pessoaId)
      return
    }
    loadingPessoas.value = true
    try {
      const { data } = await pessoasApi.list()
      pessoas.value = data
    } catch {
      notify('Erro ao carregar pessoas', 'error')
    } finally {
      loadingPessoas.value = false
    }
  },
)

const formValues = ref({})

function goToConfirm({ valid, values }) {
  if (!valid) return
  if (!isEditing.value && !props.pessoaId && !selectedPessoa.value?.id) return
  if (!dataMovimentacao.value) {
    notify('Informe a data', 'info')
    return
  }
  const avancar = () => {
    formValues.value = { ...values, data_movimentacao: dataMovimentacao.value }
    step.value = 2
  }
  if (!naoApta.value) {
    avancar()
    return
  }
  confirm.require({
    header: 'Pessoa não apta',
    message: `${elegibilidade.value.motivos.join(' ')} Deseja continuar mesmo assim?`,
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Continuar', severity: 'success' },
    rejectProps: { label: 'Cancelar', severity: 'danger', class: 'btn-soft' },
    accept: avancar,
  })
}

const totalItens = computed(() =>
  (formValues.value.qtd_roupas || 0) + (formValues.value.qtd_calcados || 0) + (formValues.value.qtd_acessorios || 0)
)

const resumoConfirmacao = computed(() => resumoCredito(formValues.value.valor))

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
      data_movimentacao: toISODate(values.data_movimentacao) ?? undefined,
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
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar movimentação', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '460px' }" :breakpoints="{ '500px': '95vw' }">
    <template #header>
      <div class="header-row">
        <IconButton v-if="step === 2" icon="pi pi-arrow-left" aria-label="Voltar" @click="step = 1" />
        <span class="font-bold">
          {{ step === 1 ? (isEditing ? 'Editar Movimentação' : 'Nova Movimentação') : 'Confirmar Registro' }}
        </span>
      </div>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="dialog = false" />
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
        <FloatLabel variant="in" class="mb-3">
          <IconField>
            <CampoIcone campo="pessoa" />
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
                  Nenhuma pessoa encontrada. O cadastro de pessoas é feito no módulo Social.
                </div>
              </template>
            </AutoComplete>
          </IconField>
          <label for="pessoa">Pessoa</label>
        </FloatLabel>
      </template>

      <div v-if="isEditing" class="mb-3 hint-text">
        <i class="pi pi-user" /> {{ movimentacao.pessoa_nome }}
      </div>

      <div v-if="loadingEleg" class="mb-3 hint-text"><i class="pi pi-spin pi-spinner" /> Consultando situação...</div>

      <Message v-if="naoApta" severity="error" class="mb-3">
        <div class="msg-lista">
          <strong>Pessoa não apta para retirar roupas (é possível continuar mesmo assim):</strong>
          <span v-for="motivo in elegibilidade.motivos" :key="motivo">{{ motivo }}</span>
          <span v-if="isVenda && elegibilidade.pendencias.length && !elegibilidade.primeira_venda">
            Falta: {{ elegibilidade.pendencias.join(', ') }}.
          </span>
        </div>
      </Message>

      <Message v-if="avisoPrimeiraVenda" severity="warn" class="mb-3">
        <div class="msg-lista">
          <strong>Primeira vez na regra nova: liberado, mas avise a pessoa.</strong>
          <span>Na próxima vinda será obrigatório estar com o cadastro completo. Falta: {{ elegibilidade.pendencias.join(', ') }}.</span>
        </div>
      </Message>

      <FloatLabel variant="in" class="mb-3">
        <IconField>
          <CampoIcone campo="quantidade" />
          <InputNumber id="qtd_roupas" name="qtd_roupas" fluid :min="0" showButtons />
        </IconField>
        <label for="qtd_roupas">Roupas</label>
      </FloatLabel>
      <FloatLabel variant="in" class="mb-3">
        <IconField>
          <CampoIcone campo="quantidade" />
          <InputNumber id="qtd_calcados" name="qtd_calcados" fluid :min="0" showButtons />
        </IconField>
        <label for="qtd_calcados">Calçados (Pares)</label>
      </FloatLabel>
      <FloatLabel variant="in" class="mb-3">
        <IconField>
          <CampoIcone campo="quantidade" />
          <InputNumber id="qtd_acessorios" name="qtd_acessorios" fluid :min="0" showButtons />
        </IconField>
        <label for="qtd_acessorios">Acessórios</label>
      </FloatLabel>

      <div v-if="isVenda" class="bloco-valor mb-3">
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="valor" />
            <InputNumber id="valor" name="valor" fluid mode="currency" currency="BRL" locale="pt-BR" />
          </IconField>
          <label for="valor">Valor total das peças</label>
        </FloatLabel>
        <Message v-if="$form.valor?.invalid" severity="error" variant="simple">
          {{ $form.valor.error?.message }}
        </Message>
        <div v-if="elegibilidade" class="credito-box">
          <span>Crédito da pessoa: <strong>{{ formatCurrency(credito) }}</strong></span>
          <span
            v-if="resumoCredito($form.valor?.value).aPagar > 0"
            class="a-pagar"
          >
            A pagar: {{ formatCurrency(resumoCredito($form.valor?.value).aPagar) }}
          </span>
          <span v-else-if="$form.valor?.value" class="pago-credito">Coberto pelo crédito</span>
        </div>
      </div>

      <FloatLabel variant="in" class="mb-3">
        <IconField>
          <CampoIcone campo="data" />
          <DatePicker v-model="dataMovimentacao" inputId="data_movimentacao" fluid dateFormat="dd/mm/yy" />
        </IconField>
        <label for="data_movimentacao">Data</label>
      </FloatLabel>

      <FloatLabel variant="in" class="mb-1">
        <IconField>
          <CampoIcone campo="texto" />
          <Textarea id="observacoes" name="observacoes" fluid autoResize rows="2" />
        </IconField>
        <label for="observacoes">Observações (opcional)</label>
      </FloatLabel>

      <div class="actions-row">
        <Button label="Cancelar" severity="danger" class="flex-1 btn-soft" @click="dialog = false" />
        <Button type="submit" label="Revisar" severity="success" :disabled="loadingEleg" class="flex-1" />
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
        <span class="confirm-value">{{ formatDate(toISODate(formValues.data_movimentacao)) }}</span>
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
          <span class="confirm-label">Valor total</span>
          <span class="confirm-value">{{ formatCurrency(resumoConfirmacao.total) }}</span>
        </div>
        <div class="confirm-divider" />
        <div class="confirm-row">
          <span class="confirm-label">Crédito usado</span>
          <span class="confirm-value">{{ formatCurrency(resumoConfirmacao.usado) }}</span>
        </div>
        <div class="confirm-divider" />
        <div class="confirm-row">
          <span class="confirm-label">A pagar</span>
          <span class="confirm-value" :class="resumoConfirmacao.aPagar > 0 ? 'a-pagar' : 'pago-credito'">
            {{ formatCurrency(resumoConfirmacao.aPagar) }}
          </span>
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
        <Button label="Cancelar" severity="danger" class="flex-1 btn-soft" @click="dialog = false" />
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

/* Valor + erro + crédito ficam juntos; o espaço até o próximo campo é o mesmo dos demais (mb-3). */
.bloco-valor {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tipo-select :deep(.p-togglebutton) {
  flex: 1;
}

.hint-text {
  font-size: 16px;
  color: var(--p-text-muted-color);
}

.no-data-box {
  padding: 12px;
  text-align: center;
}

.msg-lista {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.credito-box {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--p-content-hover-background);
  font-size: 15px;
}

.a-pagar {
  color: var(--p-red-600);
  font-weight: 700;
}

.pago-credito {
  color: var(--p-green-600);
  font-weight: 600;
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
