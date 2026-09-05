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
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { roupasApi } from '@/api/roupas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { useNotify } from '@/composables/useNotify'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'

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
  data_movimentacao: new Date(),
  observacoes: '',
})

const schema = z.object({
  qtd_roupas: z.number().min(0, 'Mín. 0'),
  qtd_calcados: z.number().min(0, 'Mín. 0'),
  qtd_acessorios: z.number().min(0, 'Mín. 0'),
  data_movimentacao: z.date(),
  observacoes: z.string().optional(),
})

const resolver = zodResolver(schema)

function formatDate(dateStr) {
  if (!dateStr) return ''
  const [y, m, d] = dateStr.split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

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

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    step.value = 1
    selectedPessoa.value = null
    ultimaMov.value = null

    if (isEditing.value) {
      const mov = props.movimentacao
      initialValues.value = {
        qtd_roupas: mov.qtd_roupas,
        qtd_calcados: mov.qtd_calcados,
        qtd_acessorios: mov.qtd_acessorios,
        data_movimentacao: strToDate(mov.data_movimentacao),
        observacoes: mov.observacoes || '',
      }
    } else {
      initialValues.value = {
        qtd_roupas: 0,
        qtd_calcados: 0,
        qtd_acessorios: 0,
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
        <IconButton v-if="step === 2" icon="pi pi-arrow-left" size="small" @click="step = 1" />
        <span class="font-bold">
          {{ step === 1 ? (isEditing ? 'Editar Doação' : 'Nova Doação') : 'Confirmar Registro' }}
        </span>
      </div>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" size="small" @click="dialog = false" />
    </template>

    <Form v-if="step === 1" v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="goToConfirm" class="mov-form">
      <template v-if="!pessoaId && !isEditing">
        <FloatLabel variant="on" class="mb-1">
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
                  icon="pi pi-user-plus"
                  severity="success"
                  outlined
                  size="small"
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
      <div v-else-if="ultimaMov" class="mb-3 hint-text warn">
        <i class="pi pi-arrow-up" />
        Última Doação em {{ formatDate(ultimaMov.data_movimentacao) }}
      </div>
      <div v-else-if="selectedPessoa && !loadingUltimaMov" class="mb-3 hint-text">
        Sem movimentações anteriores
      </div>

      <p class="section-label mb-2">Quantidades</p>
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
        <DatePicker id="data_movimentacao" name="data_movimentacao" fluid dateFormat="dd/mm/yy" />
        <label for="data_movimentacao">Data</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-1">
        <Textarea id="observacoes" name="observacoes" fluid autoResize rows="2" />
        <label for="observacoes">Observações (opcional)</label>
      </FloatLabel>

      <div class="actions-row">
        <Button label="Cancelar" severity="secondary" outlined class="flex-1" @click="dialog = false" />
        <Button type="submit" label="Revisar" severity="success" class="flex-1" />
      </div>
    </Form>

    <div v-else class="confirm-box">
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
      <template v-if="formValues.observacoes">
        <div class="confirm-divider" />
        <div class="confirm-row align-start">
          <span class="confirm-label">Obs.</span>
          <span class="confirm-value confirm-obs">{{ formValues.observacoes }}</span>
        </div>
      </template>

      <div class="actions-row">
        <Button label="Cancelar" severity="secondary" outlined class="flex-1" @click="dialog = false" />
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

.section-label {
  font-size: 13px;
  color: var(--p-text-muted-color);
}

.hint-text {
  font-size: 12px;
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
  font-size: 12px;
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
  max-width: 240px;
}
</style>
