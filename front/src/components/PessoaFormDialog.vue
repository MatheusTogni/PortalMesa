<template>
  <v-dialog v-model="dialog" max-width="400" :persistent="loading">
    <v-card rounded="xl" class="pessoa-card">
      <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
        <span class="text-subtitle-1 font-weight-bold">{{ isEditing ? 'Editar Pessoa' : 'Nova Pessoa' }}</span>
        <v-btn icon="mdi-close" variant="text" size="large" :disabled="loading" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-5">
        <v-form ref="formRef" @submit.prevent="save">
          <v-text-field
            v-model="form.nome"
            label="Nome completo *"
            prepend-inner-icon="mdi-account-outline"
            :rules="[(v: string) => !!v || 'Nome é obrigatório']"
            class="mb-3"
            autofocus
          />
          <v-text-field
            v-model="form.telefone"
            label="Telefone"
            prepend-inner-icon="mdi-phone-outline"
            class="mb-3"
          />
          <v-text-field
            v-model="form.endereco"
            label="Endereço"
            prepend-inner-icon="mdi-home-outline"
            class="mb-3"
          />
          <v-text-field
            v-model="form.bairro"
            label="Bairro"
            prepend-inner-icon="mdi-map-marker-outline"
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
          {{ isEditing ? 'Salvar' : 'Cadastrar' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import { pessoasApi, type Pessoa } from '@/api/pessoas.api'

const props = defineProps<{
  modelValue: boolean
  pessoa?: Pessoa | null
  nomeInicial?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'saved', pessoa?: Pessoa): void
}>()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const formRef = ref()
const loading = ref(false)
const isEditing = computed(() => !!props.pessoa)

const form = ref({ nome: '', telefone: '', endereco: '', bairro: '' })

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      form.value = {
        nome: props.pessoa?.nome ?? props.nomeInicial ?? '',
        telefone: props.pessoa?.telefone ?? '',
        endereco: props.pessoa?.endereco ?? '',
        bairro: props.pessoa?.bairro ?? '',
      }
    }
  },
)

async function save() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  loading.value = true
  try {
    const data = {
      nome: form.value.nome,
      telefone: form.value.telefone || undefined,
      endereco: form.value.endereco || undefined,
      bairro: form.value.bairro || undefined,
    }
    if (isEditing.value) {
      await pessoasApi.update(props.pessoa!.id, data)
      emit('saved')
    } else {
      const { data: criada } = await pessoasApi.create(data)
      emit('saved', criada)
    }
    dialog.value = false
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.pessoa-card {
  border: 1.5px solid #305039 !important;
}
</style>
