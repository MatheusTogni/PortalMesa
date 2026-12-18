<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import SelectButton from 'primevue/selectbutton'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import Message from 'primevue/message'
import Button from 'primevue/button'
import CampoIcone from '@/components/CampoIcone.vue'
import IconButton from '@/components/IconButton.vue'
import { financeiroApi } from '@/api/financeiro.api'
import { parseLocalDate, toISODate } from '@/utils/date'
import { useNotify } from '@/composables/useNotify'

const TIPOS = [
  { label: 'Saída (pago)', value: 'saida' },
  { label: 'Entrada (recebido)', value: 'entrada' },
]

const props = defineProps({
  modelValue: Boolean,
  lancamento: { type: Object, default: null },
  contas: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const isEditing = computed(() => !!props.lancamento)
const loading = ref(false)
const initialValues = ref({ descricao: '', valor: null, historico: '', documento: '' })
// Fora do Form: SelectButton, Select e DatePicker só exibem o valor recebido por v-model.
const tipo = ref('saida')
// O Select não mostra opção com valor null; 'manual' (sem conta do banco) vira conta_id null ao salvar.
const SEM_CONTA = 'manual'
const contaId = ref(SEM_CONTA)
const data = ref(new Date())
const hoje = new Date()

const opcoesConta = computed(() => [
  { label: 'Manual', value: SEM_CONTA },
  ...props.contas.map((c) => ({ label: `Ag. ${c.agencia} · C/C ${c.conta}`, value: c.id })),
])

const resolver = zodResolver(
  z.object({
    descricao: z.string().trim().min(1, 'Informe a descrição'),
    valor: z.number({ error: 'Informe o valor' }).positive('O valor precisa ser maior que zero'),
    historico: z.string().optional(),
    documento: z.string().optional(),
  }),
)

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    const l = props.lancamento
    initialValues.value = {
      descricao: l?.descricao ?? '',
      valor: l ? Math.abs(l.valor) : null,
      historico: l?.historico ?? '',
      documento: l?.documento ?? '',
    }
    tipo.value = l && l.valor > 0 ? 'entrada' : 'saida'
    contaId.value = l?.conta_id ?? SEM_CONTA
    data.value = l ? parseLocalDate(l.data) : new Date()
  },
)

async function handleSubmit({ valid, values }) {
  if (!valid) return
  if (!data.value) {
    notify('Informe a data', 'error')
    return
  }
  loading.value = true
  try {
    const payload = {
      data: toISODate(data.value),
      valor: tipo.value === 'saida' ? -values.valor : values.valor,
      descricao: values.descricao.trim(),
      historico: values.historico?.trim() || null,
      documento: values.documento?.trim() || null,
      conta_id: contaId.value === SEM_CONTA ? null : contaId.value,
    }
    const { data: salvo } = isEditing.value
      ? await financeiroApi.atualizarManual(props.lancamento.id, payload)
      : await financeiroApi.criarManual(payload)
    emit('saved', salvo)
    dialog.value = false
  } catch (err) {
    const msg = err?.response?.data?.message
    notify(Array.isArray(msg) ? msg.join(', ') : (msg ?? 'Erro ao salvar o lançamento'), 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '480px' }" :breakpoints="{ '520px': '95vw' }">
    <template #header>
      <span class="font-bold">{{ isEditing ? 'Editar Lançamento Manual' : 'Novo Lançamento Manual' }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="dialog = false" />
    </template>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="lancamento-form">
      <SelectButton
        v-model="tipo"
        :options="TIPOS"
        optionLabel="label"
        optionValue="value"
        :allowEmpty="false"
        aria-label="Tipo do lançamento"
        class="tipo-select"
      />

      <div class="linha-dupla">
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="data" />
            <DatePicker v-model="data" inputId="lancamento-data" dateFormat="dd/mm/yy" :maxDate="hoje" fluid />
          </IconField>
          <label for="lancamento-data">Data</label>
        </FloatLabel>

        <div>
          <FloatLabel variant="in">
            <IconField>
              <CampoIcone campo="valor" />
              <InputNumber id="lancamento-valor" name="valor" mode="currency" currency="BRL" locale="pt-BR" :min="0" fluid />
            </IconField>
            <label for="lancamento-valor">Valor</label>
          </FloatLabel>
          <Message v-if="$form.valor?.invalid" severity="error" variant="simple" class="mt-1">
            {{ $form.valor.error?.message }}
          </Message>
        </div>
      </div>

      <div>
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="pessoa" />
            <InputText id="lancamento-descricao" name="descricao" maxlength="200" fluid />
          </IconField>
          <label for="lancamento-descricao">{{ tipo === 'saida' ? 'Pago a quem / o quê' : 'Recebido de quem' }}</label>
        </FloatLabel>
        <Message v-if="$form.descricao?.invalid" severity="error" variant="simple" class="mt-1">
          {{ $form.descricao.error?.message }}
        </Message>
      </div>

      <FloatLabel variant="in">
        <IconField>
          <CampoIcone campo="texto" />
          <InputText id="lancamento-historico" name="historico" maxlength="500" fluid />
        </IconField>
        <label for="lancamento-historico">Observação (opcional)</label>
      </FloatLabel>

      <div class="linha-dupla">
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="documento" />
            <InputText id="lancamento-documento" name="documento" maxlength="60" fluid />
          </IconField>
          <label for="lancamento-documento">Documento</label>
        </FloatLabel>

        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="conta_bancaria" />
            <Select inputId="lancamento-conta" v-model="contaId" :options="opcoesConta" optionLabel="label" optionValue="value" fluid />
          </IconField>
          <label for="lancamento-conta">Onde</label>
        </FloatLabel>
      </div>

      <small class="ajuda">A nota fiscal de uma saída é anexada depois, na tela de Lançamentos.</small>

      <div class="actions-row">
        <Button label="Cancelar" severity="danger" class="flex-1" @click="dialog = false" />
        <Button type="submit" :label="isEditing ? 'Salvar' : 'Lançar'" severity="success" :loading="loading" class="flex-1" />
      </div>
    </Form>
  </Dialog>
</template>

<style scoped>
.lancamento-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.tipo-select {
  display: flex;
}

.tipo-select :deep(.p-togglebutton) {
  flex: 1;
}

.linha-dupla {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  align-items: start;
}

/* O style.css dá margem ao primeiro campo do diálogo; aqui o espaçamento vem do gap do form, e os campos lado a lado precisam alinhar. */
.p-dialog .lancamento-form .p-floatlabel:first-child {
  margin-top: 0;
}

.ajuda {
  color: var(--p-text-muted-color);
}

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.flex-1 {
  flex: 1;
}

@media (max-width: 480px) {
  .linha-dupla {
    grid-template-columns: 1fr;
  }
}
</style>
