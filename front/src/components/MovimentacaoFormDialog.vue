<template>
  <v-dialog persistent v-model="dialog" max-width="480" :persistent="loading">
    <PessoaFormDialog
      v-model="pessoaFormOpen"
      :pessoa="null"
      :nome-inicial="pessoaSearchQuery"
      @saved="onPessoaCriada"
    />

    <v-card rounded="xl" style="background-color: #141E2B; border: 2px solid #3E7DCA">
      <v-card-title class="px-4 py-0" style="display: flex; align-items: center; justify-content: space-between">
        <div style="display: flex; align-items: center; gap: 10px">
          <v-btn
            v-if="step === 2"
            icon="mdi-arrow-left"
            variant="text"
            size="small"
            :disabled="loading"
            @click="step = 1"
            style="margin-left: -6px"
          />
          <span class="text-subtitle-1 font-weight-bold">
            {{ step === 1 ? (isEditing ? 'Editar Doação' : 'Nova Doação') : 'Confirmar Registro' }}
          </span>
        </div>
        <v-btn icon="mdi-close" variant="text" size="large" :disabled="loading" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>
      <v-divider />

      <!-- Step 1: Formulário -->
      <v-card-text v-if="step === 1" class="pa-4">
        <v-form ref="formRef" @submit.prevent="goToConfirm">

          <v-autocomplete
            v-if="!pessoaId && !isEditing"
            v-model="selectedPessoaId"
            :items="pessoas"
            item-title="nome"
            item-value="id"
            label="Pessoa *"
            :loading="loadingPessoas"
            :rules="[(v) => !!v || 'Selecione uma pessoa']"
            class="mb-1"
            @update:model-value="onPessoaSelected"
            @update:search="pessoaSearchQuery = $event"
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
                  @click="pessoaFormOpen = true"
                >
                  Cadastrar nova pessoa
                </v-btn>
              </div>
            </template>
          </v-autocomplete>

          <div v-if="isEditing" class="mb-3 px-1">
            <span class="text-caption text-medium-emphasis">
              <v-icon size="11" class="mr-1">mdi-account</v-icon>{{ movimentacao.pessoa_nome }}
            </span>
          </div>

          <div v-else-if="ultimaMov" class="mb-3 px-1">
            <span class="text-caption" style="color: #FF5252">
              <v-icon size="11">mdi-arrow-up-circle</v-icon>
              Última Doação em {{ formatDate(ultimaMov.data_movimentacao) }}
            </span>
          </div>
          <div v-else-if="selectedPessoaId && !loadingUltimaMov" class="mb-3 px-1">
            <span class="text-caption text-medium-emphasis">Sem movimentações anteriores</span>
          </div>

          <p class="text-body-2 text-medium-emphasis mb-2">Quantidades</p>
          <v-row dense class="mb-3">
            <v-col cols="12">
              <v-text-field
                v-model.number="form.qtd_roupas"
                label="Roupas"
                type="text"
                inputmode="numeric"
                pattern="[0-9]*"
                min="0"
                :rules="[(v) => v >= 0 || 'Mín. 0']"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model.number="form.qtd_calcados"
                label="Calçados (Pares)"
                type="text"
                inputmode="numeric"
                pattern="[0-9]*"
                min="0"
                :rules="[(v) => v >= 0 || 'Mín. 0']"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model.number="form.qtd_acessorios"
                label="Acessórios"
                type="text"
                inputmode="numeric"
                pattern="[0-9]*"
                min="0"
                :rules="[(v) => v >= 0 || 'Mín. 0']"
              />
            </v-col>
          </v-row>

          <v-text-field
            v-model="form.data_movimentacao"
            label="Data"
            type="date"
            class="mb-3"
          />

          <v-text-field
            v-model="form.observacoes"
            label="Observações (opcional)"
            auto-grow
          />
        </v-form>
      </v-card-text>

      <!-- Step 2: Confirmação -->
      <v-card-text v-else class="pa-4">
        <div class="confirm-box mb-3">
          <div class="confirm-row">
            <span class="confirm-label">Pessoa</span>
            <span class="confirm-value">{{ isEditing ? movimentacao.pessoa_nome : pessoaNomeSelecionado }}</span>
          </div>
          <v-divider class="my-2" style="opacity: 0.15" />
          <div class="confirm-row">
            <span class="confirm-label">Data</span>
            <span class="confirm-value">{{ formatDate(form.data_movimentacao) }}</span>
          </div>
          <v-divider class="my-2" style="opacity: 0.15" />
          <div class="confirm-row align-start">
            <span class="confirm-label">Itens</span>
            <div style="display: flex; flex-direction: column; gap: 4px; align-items: flex-end">
              <span v-if="form.qtd_roupas > 0" class="confirm-value">{{ form.qtd_roupas }} Roupas</span>
              <span v-if="form.qtd_calcados > 0" class="confirm-value">{{ form.qtd_calcados }} Calçados (Pares)</span>
              <span v-if="form.qtd_acessorios > 0" class="confirm-value">{{ form.qtd_acessorios }} Acessórios</span>
              <span v-if="totalItens === 0" class="text-caption text-medium-emphasis">Nenhum item</span>
            </div>
          </div>
          <template v-if="form.observacoes">
            <v-divider class="my-2" style="opacity: 0.15" />
            <div class="confirm-row align-start">
              <span class="confirm-label">Obs.</span>
              <span class="confirm-value" style="text-align: right; max-width: 240px">{{ form.observacoes }}</span>
            </div>
          </template>
        </div>
      </v-card-text>

      <v-divider />
      <v-card-actions class="pa-4" style="gap: 8px">
        <v-btn variant="flat" color="error" @click="dialog = false" class="flex-grow-1 text-none" rounded="lg">
          Cancelar
        </v-btn>
        <v-btn
          v-if="step === 1"
          color="success"
          variant="flat"
          @click="goToConfirm"
          class="flex-grow-1 text-none font-weight-bold"
          rounded="lg"
        >
          Revisar
        </v-btn>
        <v-btn
          v-else
          color="success"
          variant="flat"
          :loading="loading"
          @click="save"
          class="flex-grow-1 text-none font-weight-bold"
          rounded="lg"
        >
          Confirmar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { roupasApi } from '@/api/roupas.api'
import { pessoasApi } from '@/api/pessoas.api'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import { useSnackbarStore } from '@/stores/snackbar.store'
const snackbar = useSnackbarStore()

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

const formRef = ref()
const loading = ref(false)
const loadingPessoas = ref(false)
const loadingUltimaMov = ref(false)
const pessoas = ref([])
const selectedPessoaId = ref(null)
const ultimaMov = ref(null)
const pessoaFormOpen = ref(false)
const pessoaSearchQuery = ref('')
const step = ref(1)

const pessoaNomeSelecionado = computed(() =>
  pessoas.value.find((p) => p.id === selectedPessoaId.value)?.nome ?? ''
)

const totalItens = computed(() =>
  (form.value.qtd_roupas || 0) + (form.value.qtd_calcados || 0) + (form.value.qtd_acessorios || 0)
)

function formatDate(dateStr) {
  if (!dateStr) return ''
  const [y, m, d] = dateStr.split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

async function onPessoaSelected(id) {
  ultimaMov.value = null
  if (!id) return
  loadingUltimaMov.value = true
  try {
    const { data } = await roupasApi.listByPessoa(id)
    ultimaMov.value = data.length > 0 ? data[0] : null
  } catch {
    snackbar.notify('Erro ao carregar movimentações', 'error')
  } finally {
    loadingUltimaMov.value = false
  }
}

const form = ref({
  qtd_roupas: 0,
  qtd_calcados: 0,
  qtd_acessorios: 0,
  data_movimentacao: new Date().toISOString().split('T')[0],
  observacoes: '',
})

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    step.value = 1
    selectedPessoaId.value = null
    ultimaMov.value = null

    if (isEditing.value) {
      const mov = props.movimentacao
      form.value = {
        qtd_roupas: mov.qtd_roupas,
        qtd_calcados: mov.qtd_calcados,
        qtd_acessorios: mov.qtd_acessorios,
        data_movimentacao: mov.data_movimentacao.split('T')[0],
        observacoes: mov.observacoes || '',
      }
    } else {
      form.value = {
        qtd_roupas: 0,
        qtd_calcados: 0,
        qtd_acessorios: 0,
        data_movimentacao: new Date().toISOString().split('T')[0],
        observacoes: '',
      }
      if (!props.pessoaId) {
        loadingPessoas.value = true
        try {
          const { data } = await pessoasApi.list()
          pessoas.value = data
        } catch {
          snackbar.notify('Erro ao carregar pessoas', 'error')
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
    selectedPessoaId.value = pessoa.id
    onPessoaSelected(pessoa.id)
  }
}

async function goToConfirm() {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  if (!isEditing.value && !props.pessoaId && !selectedPessoaId.value) return
  step.value = 2
}

async function save() {
  loading.value = true
  try {
    if (isEditing.value) {
      await roupasApi.update(props.movimentacao.id, {
        qtd_roupas: form.value.qtd_roupas,
        qtd_calcados: form.value.qtd_calcados,
        qtd_acessorios: form.value.qtd_acessorios,
        data_movimentacao: form.value.data_movimentacao || undefined,
        observacoes: form.value.observacoes || undefined,
      })
    } else {
      const pessoaId = props.pessoaId ?? selectedPessoaId.value
      await roupasApi.create({
        pessoa_id: pessoaId,
        qtd_roupas: form.value.qtd_roupas,
        qtd_calcados: form.value.qtd_calcados,
        qtd_acessorios: form.value.qtd_acessorios,
        data_movimentacao: form.value.data_movimentacao || undefined,
        observacoes: form.value.observacoes || undefined,
      })
    }
    emit('saved')
    dialog.value = false
  } catch {
    snackbar.notify('Erro ao salvar movimentação', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.confirm-box {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(62, 125, 202, 0.5);
  border-radius: 14px;
  padding: 16px;
}

.confirm-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.confirm-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.confirm-value {
  font-size: 14px;
  color: white;
  font-weight: 500;
}
</style>
