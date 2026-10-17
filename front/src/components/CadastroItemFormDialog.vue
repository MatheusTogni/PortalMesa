<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import FloatLabel from 'primevue/floatlabel'
import Message from 'primevue/message'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { socialApi } from '@/api/social.api'
import { useNotify } from '@/composables/useNotify'

const props = defineProps({
  modelValue: Boolean,
  tipo: { type: String, required: true }, // 'areas-emprego' | 'escolas' | 'auxilios'
  titulo: { type: String, required: true },
  label: { type: String, default: 'Nome' },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)
const initialValues = ref({ nome: '' })

const resolver = zodResolver(z.object({
  nome: z.string().trim().min(1, 'Informe o nome'),
}))

watch(
  () => props.modelValue,
  (open) => {
    if (open) initialValues.value = { nome: '' }
  },
)

async function handleSubmit({ valid, values }) {
  if (!valid) return
  loading.value = true
  try {
    const { data } = await socialApi.createCadastro(props.tipo, values.nome.trim())
    emit('saved', data)
    dialog.value = false
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '380px' }">
    <template #header>
      <span class="font-bold">{{ titulo }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="dialog = false" />
    </template>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="item-form">
      <FloatLabel variant="on">
        <InputText id="item-nome" name="nome" fluid autofocus />
        <label for="item-nome">{{ label }}</label>
      </FloatLabel>
      <Message v-if="$form.nome?.invalid" severity="error" variant="simple" class="mt-1">
        {{ $form.nome.error?.message }}
      </Message>

      <div class="actions-row">
        <Button label="Cancelar" severity="secondary" class="flex-1 btn-soft" @click="dialog = false" />
        <Button type="submit" label="Cadastrar" severity="success" :loading="loading" class="flex-1" />
      </div>
    </Form>
  </Dialog>
</template>

<style scoped>
.item-form {
  display: flex;
  flex-direction: column;
}

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.flex-1 {
  flex: 1;
}
</style>
