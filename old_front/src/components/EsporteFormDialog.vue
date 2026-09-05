<template>
  <v-dialog persistent v-model="dialog" max-width="440">
    <v-card rounded="xl" style="background-color: #141E2B" :style="{ border: `1.5px solid ${props.modulo === 'esportes' ? '#FF9800' : '#9C27B0'}` }">
      <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
        <span class="text-subtitle-1 font-weight-bold">{{ isEditing ? 'Editar ' + moduloLabel : (props.modulo === 'esportes' ? 'Novo ' : 'Nova ') + moduloLabel }}</span>
        <v-btn icon="mdi-close" variant="text" size="large" :disabled="loading" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-5">
        <v-form ref="formRef" @submit.prevent="save">
          <v-text-field
            v-model="form.nome"
            :label="`Nome ${moduloLabel.toLowerCase()} *`"
            :prepend-inner-icon="moduloIcon"
            :rules="[v => !!v || 'Nome é obrigatório']"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
            class="mb-3"
            autofocus
          />
          <v-text-field
            v-model="form.descricao"
            label="Descrição"
            prepend-inner-icon="mdi-text-box-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
            class="mb-3"
          />
          <v-text-field
            v-model="form.local"
            :label="modulo === 'esportes' ? 'Local / Quadra' : 'Local / Sala'"
            prepend-inner-icon="mdi-map-marker-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
            class="mb-3"
          />
          <v-text-field
            v-model="form.horario"
            label="Horário"
            prepend-inner-icon="mdi-clock-outline"
            placeholder="Ex: Terças e Quintas 18h"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#1E2A3A"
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

<script setup>
import { ref, computed, watch } from 'vue'
import { atividadesApi } from '@/api/atividades.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
const snackbar = useSnackbarStore()

const props = defineProps({
  modelValue: Boolean,
  atividade: { type: Object, default: null },
  modulo: String,
})

const emit = defineEmits(['update:modelValue', 'saved'])

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const formRef = ref()
const loading = ref(false)
const isEditing = computed(() => !!props.atividade)

const moduloLabel = computed(() => props.modulo === 'esportes' ? 'Esporte' : 'Arte')
const moduloIcon = computed(() => props.modulo === 'esportes' ? 'mdi-trophy-outline' : 'mdi-palette-outline')
const moduloCor = computed(() => props.modulo === 'esportes' ? '#FF9800' : '#9C27B0')

const form = ref({ nome: '', descricao: '', local: '', horario: '' })

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      form.value = {
        nome: props.atividade?.nome ?? '',
        descricao: props.atividade?.descricao ?? '',
        local: props.atividade?.local ?? '',
        horario: props.atividade?.horario ?? '',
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
      nome: form.value.nome.trim(),
      descricao: form.value.descricao || undefined,
      local: form.value.local || undefined,
      horario: form.value.horario || undefined,
    }
    if (isEditing.value) {
      await atividadesApi.updateAtividade(props.atividade.id, data)
    } else {
      await atividadesApi.createAtividade({ ...data, modulo: props.modulo })
    }
    emit('saved')
    dialog.value = false
  } catch {
    snackbar.notify('Erro ao salvar', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
</style>
