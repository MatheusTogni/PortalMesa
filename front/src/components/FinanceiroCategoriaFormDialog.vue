<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import Message from 'primevue/message'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { financeiroApi } from '@/api/financeiro.api'
import { useNotify } from '@/composables/useNotify'

const props = defineProps({
  modelValue: Boolean,
})

const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)

const initialValues = ref({ nome: '' })

const schema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
})

const resolver = zodResolver(schema)

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    initialValues.value = { nome: '' }
  },
)

async function handleSubmit({ valid, values }) {
  if (!valid) return

  loading.value = true
  try {
    const { data: criada } = await financeiroApi.createCategoria({ nome: values.nome.trim() })
    notify('Categoria cadastrada!')
    emit('saved', criada)
    dialog.value = false
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar categoria', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '400px' }">
    <template #header><span class="font-bold">Nova Categoria</span></template>
    <template #closebutton>
      <IconButton icon="pi pi-times" @click="dialog = false" />
    </template>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="categoria-form">
      <FloatLabel variant="in" class="mb-1">
        <IconField>
          <CampoIcone campo="categoria" />
          <InputText id="catNome" name="nome" fluid autofocus />
        </IconField>
        <label for="catNome">Nome da categoria</label>
      </FloatLabel>
      <Message v-if="$form.nome?.invalid" severity="error" variant="simple" class="mb-3">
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
.categoria-form {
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
