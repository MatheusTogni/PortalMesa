<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import FloatLabel from 'primevue/floatlabel'
import Message from 'primevue/message'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { socialApi } from '@/api/social.api'
import { useNotify } from '@/composables/useNotify'

const props = defineProps({
  modelValue: Boolean,
  oficina: { type: Object, default: null },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const isEditing = computed(() => !!props.oficina)
const loading = ref(false)
const initialValues = ref({ nome: '', descricao: '' })

const resolver = zodResolver(z.object({
  nome: z.string().trim().min(1, 'Nome é obrigatório'),
  descricao: z.string().optional(),
}))

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    initialValues.value = { nome: props.oficina?.nome ?? '', descricao: props.oficina?.descricao ?? '' }
  },
)

async function handleSubmit({ valid, values }) {
  if (!valid) return
  loading.value = true
  try {
    const data = { nome: values.nome.trim(), descricao: values.descricao?.trim() || null }
    if (isEditing.value) await socialApi.updateOficina(props.oficina.id, data)
    else await socialApi.createOficina(data)
    emit('saved')
    dialog.value = false
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar oficina', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '460px' }" :breakpoints="{ '500px': '95vw' }">
    <template #header>
      <span class="font-bold">{{ isEditing ? 'Editar Oficina' : 'Nova Oficina' }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="dialog = false" />
    </template>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="oficina-form">
      <div>
        <FloatLabel variant="on">
          <InputText id="oficina-nome" name="nome" fluid autofocus />
          <label for="oficina-nome">Nome</label>
        </FloatLabel>
        <Message v-if="$form.nome?.invalid" severity="error" variant="simple" class="mt-1">
          {{ $form.nome.error?.message }}
        </Message>
      </div>

      <FloatLabel variant="on">
        <Textarea id="oficina-descricao" name="descricao" rows="4" autoResize fluid />
        <label for="oficina-descricao">Descrição (opcional)</label>
      </FloatLabel>

      <div class="actions-row">
        <Button label="Cancelar" severity="secondary" class="flex-1 btn-soft" @click="dialog = false" />
        <Button type="submit" :label="isEditing ? 'Salvar' : 'Cadastrar'" severity="success" :loading="loading" class="flex-1" />
      </div>
    </Form>
  </Dialog>
</template>

<style scoped>
.oficina-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.flex-1 {
  flex: 1;
}
</style>
