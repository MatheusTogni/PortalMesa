<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import SelectButton from 'primevue/selectbutton'
import ToggleSwitch from 'primevue/toggleswitch'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import Message from 'primevue/message'
import Button from 'primevue/button'
import CampoIcone from '@/components/CampoIcone.vue'
import IconButton from '@/components/IconButton.vue'
import ComidaBebidaIcone from '@/components/ComidaBebidaIcone.vue'
import { eventosApi } from '@/api/eventos.api'
import { useNotify } from '@/composables/useNotify'

const TIPOS = [
  { label: 'Comida', value: 'comida' },
  { label: 'Bebida', value: 'bebida' },
]

const props = defineProps({
  modelValue: Boolean,
  produto: { type: Object, default: null },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const isEditing = computed(() => !!props.produto)
const loading = ref(false)
const initialValues = ref({ nome: '', valor: null })
const tipo = ref('comida')
const ativo = ref(true)

const resolver = zodResolver(z.object({
  nome: z.string().trim().min(1, 'Nome é obrigatório'),
  valor: z.number({ error: 'Informe o valor' }).min(0, 'Valor inválido'),
}))

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    const p = props.produto
    initialValues.value = { nome: p?.nome ?? '', valor: p?.valor ?? null }
    tipo.value = p?.tipo ?? 'comida'
    ativo.value = p?.ativo ?? true
  },
)

async function handleSubmit({ valid, values }) {
  if (!valid) return
  loading.value = true
  try {
    const payload = { nome: values.nome.trim(), valor: values.valor, tipo: tipo.value, ativo: ativo.value }
    const { data: salvo } = isEditing.value
      ? await eventosApi.updateProduto(props.produto.id, payload)
      : await eventosApi.createProduto(payload)
    emit('saved', salvo)
    dialog.value = false
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar produto', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '440px' }" :breakpoints="{ '480px': '95vw' }">
    <template #header>
      <span class="font-bold">{{ isEditing ? 'Editar Produto' : 'Novo Produto' }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="dialog = false" />
    </template>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="produto-form">
      <SelectButton
        v-model="tipo"
        :options="TIPOS"
        optionLabel="label"
        optionValue="value"
        :allowEmpty="false"
        aria-label="Tipo do produto"
        class="tipo-select"
      >
        <template #option="{ option }">
          <ComidaBebidaIcone :tipo="option.value" /> <span>{{ option.label }}</span>
        </template>
      </SelectButton>

      <div>
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="produto" />
            <InputText id="produto-nome" name="nome" fluid autofocus />
          </IconField>
          <label for="produto-nome">Nome (ex.: Espetinho de carne)</label>
        </FloatLabel>
        <Message v-if="$form.nome?.invalid" severity="error" variant="simple" class="mt-1">
          {{ $form.nome.error?.message }}
        </Message>
      </div>

      <div>
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="valor" />
            <InputNumber id="produto-valor" name="valor" fluid mode="currency" currency="BRL" locale="pt-BR" :min="0" />
          </IconField>
          <label for="produto-valor">Valor</label>
        </FloatLabel>
        <Message v-if="$form.valor?.invalid" severity="error" variant="simple" class="mt-1">
          {{ $form.valor.error?.message }}
        </Message>
      </div>

      <label class="toggle-row" for="produto-ativo">
        <ToggleSwitch v-model="ativo" inputId="produto-ativo" />
        <span>{{ ativo ? 'Ativo: aparece no cardápio dos eventos' : 'Inativo: não aparece no cardápio' }}</span>
      </label>

      <div class="actions-row">
        <Button label="Cancelar" severity="danger" class="flex-1" @click="dialog = false" />
        <Button type="submit" :label="isEditing ? 'Salvar' : 'Cadastrar'" severity="success" :loading="loading" class="flex-1" />
      </div>
    </Form>
  </Dialog>
</template>

<style scoped>
.produto-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.tipo-select {
  display: flex;
}

.tipo-select :deep(.p-togglebutton) {
  flex: 1;
  gap: 6px;
}

.toggle-row {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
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
