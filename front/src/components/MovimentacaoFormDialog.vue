<template>
  <v-dialog v-model="dialog" max-width="480" :persistent="loading">
    <PessoaFormDialog
      v-model="pessoaFormOpen"
      :pessoa="null"
      :nome-inicial="pessoaSearchQuery"
      @saved="onPessoaCriada"
    />

    <v-card rounded="xl" style="background-color: #2E3539; border: 2px solid #305039">
      <v-card-title class="pa-4 pb-3" style="display: flex; align-items: center; justify-content: space-between">
        <span class="text-subtitle-1 font-weight-bold">{{ form.tipo === 'entrada' ? 'Nova Entrada' : 'Nova Saída' }}</span>
        <v-btn icon="mdi-close" variant="text" size="large" :disabled="loading" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-4">
        <v-form ref="formRef" @submit.prevent="save">

          <v-autocomplete
            v-if="!pessoaId"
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

          <div v-if="ultimaMov" class="mb-3 px-1">
            <span class="text-caption" :style="{ color: ultimaMov.tipo === 'entrada' ? '#4CAF7D' : '#FF5252' }">
              <v-icon size="11">{{ ultimaMov.tipo === 'entrada' ? 'mdi-arrow-down-circle' : 'mdi-arrow-up-circle' }}</v-icon>
              Última Movimentação: <br>{{ ultimaMov.tipo === 'entrada' ? 'Entrada' : 'Saída' }} em {{ formatDate(ultimaMov.data_movimentacao) }}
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
                type="number"
                min="0"
                :rules="[(v) => v >= 0 || 'Mín. 0']"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model.number="form.qtd_calcados"
                label="Calçados"
                type="number"
                min="0"
                :rules="[(v) => v >= 0 || 'Mín. 0']"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model.number="form.qtd_acessorios"
                label="Acessórios"
                type="number"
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

          <v-textarea
            v-model="form.observacoes"
            label="Observações (opcional)"
            rows="2"
            auto-grow
          />
        </v-form>
      </v-card-text>

      <v-divider />
      <v-card-actions class="pa-4" style="gap: 8px">
        <v-btn variant="flat" color="error" @click="dialog = false" class="flex-grow-1 text-none" rounded="lg">
          Cancelar
        </v-btn>
        <v-btn
          color="success"
          variant="flat"
          :loading="loading"
          @click="save"
          class="flex-grow-1 text-none font-weight-bold"
          rounded="lg"
        >
          Registrar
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

const props = defineProps({
  modelValue: Boolean,
  pessoaId: String,
  tipoInicial: { type: String, default: 'entrada' },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const formRef = ref()
const loading = ref(false)
const loadingPessoas = ref(false)
const loadingUltimaMov = ref(false)
const pessoas = ref([])
const selectedPessoaId = ref(null)
const ultimaMov = ref(null)
const pessoaFormOpen = ref(false)
const pessoaSearchQuery = ref('')

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

async function onPessoaSelected(id) {
  ultimaMov.value = null
  if (!id) return
  loadingUltimaMov.value = true
  try {
    const { data } = await roupasApi.listByPessoa(id)
    ultimaMov.value = data.length > 0 ? data[0] : null
  } finally {
    loadingUltimaMov.value = false
  }
}

const form = ref({
  tipo: 'entrada',
  qtd_roupas: 0,
  qtd_calcados: 0,
  qtd_acessorios: 0,
  data_movimentacao: new Date().toISOString().split('T')[0],
  observacoes: '',
})

watch(
  () => props.modelValue,
  async (open) => {
    if (open) {
      form.value = {
        tipo: props.tipoInicial,
        qtd_roupas: 0,
        qtd_calcados: 0,
        qtd_acessorios: 0,
        data_movimentacao: new Date().toISOString().split('T')[0],
        observacoes: '',
      }
      selectedPessoaId.value = null
      ultimaMov.value = null

      if (!props.pessoaId) {
        loadingPessoas.value = true
        try {
          const { data } = await pessoasApi.list()
          pessoas.value = data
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

async function save() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  const pessoaId = props.pessoaId ?? selectedPessoaId.value
  if (!pessoaId) return

  loading.value = true
  try {
    await roupasApi.create({
      pessoa_id: pessoaId,
      tipo: form.value.tipo,
      qtd_roupas: form.value.qtd_roupas,
      qtd_calcados: form.value.qtd_calcados,
      qtd_acessorios: form.value.qtd_acessorios,
      data_movimentacao: form.value.data_movimentacao || undefined,
      observacoes: form.value.observacoes || undefined,
    })
    emit('saved')
    dialog.value = false
  } finally {
    loading.value = false
  }
}
</script>
