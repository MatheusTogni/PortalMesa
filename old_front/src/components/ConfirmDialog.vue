<template>
  <v-dialog v-model="dialog" max-width="360" :persistent="loading">
    <v-card rounded="xl">
      <v-card-text class="pa-6 text-center">
        <div class="error-icon-wrap mx-auto mb-4">
          <v-icon size="36" color="error">mdi-alert-circle-outline</v-icon>
        </div>
        <h3 class="text-h6 font-weight-bold mb-2">{{ title }}</h3>
        <p class="text-body-2 text-medium-emphasis">{{ message }}</p>
      </v-card-text>

      <v-card-actions class="pa-4 pt-0" style="gap: 8px">
        <v-btn variant="flat" color="error" :disabled="loading" @click="dialog = false" class="flex-grow-1 text-none" rounded="lg">
          Cancelar
        </v-btn>
        <v-btn
          color="success"
          variant="flat"
          :loading="loading"
          @click="onConfirm"
          class="flex-grow-1 text-none font-weight-bold"
          rounded="lg"
        >
          Excluir
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: Boolean,
  title: String,
  message: String,
  confirmAction: Function,
})

const emit = defineEmits(['update:modelValue'])

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)

async function onConfirm() {
  loading.value = true
  try {
    await props.confirmAction()
    dialog.value = false
  } catch {
    // o caller é responsável por mostrar o erro via snackbar
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.error-icon-wrap {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: rgba(220, 38, 38, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
