<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import DatePicker from 'primevue/datepicker'
import ToggleSwitch from 'primevue/toggleswitch'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import Message from 'primevue/message'
import Button from 'primevue/button'
import CampoIcone from '@/components/CampoIcone.vue'
import IconButton from '@/components/IconButton.vue'
import { eventosApi } from '@/api/eventos.api'
import { useNotify } from '@/composables/useNotify'
import { parseLocalDate, toISODate } from '@/utils/date'

const props = defineProps({
  modelValue: Boolean,
  evento: { type: Object, default: null },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const isEditing = computed(() => !!props.evento)
const loading = ref(false)
const initialValues = ref({ nome: '' })
// Fora do Form: o DatePicker só exibe o valor recebido por v-model.
const data = ref(new Date())
const aberto = ref(false)

const resolver = zodResolver(z.object({
  nome: z.string().trim().min(1, 'Nome é obrigatório'),
}))

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    const e = props.evento
    initialValues.value = { nome: e?.nome ?? '' }
    data.value = e ? parseLocalDate(e.data) : new Date()
    aberto.value = e?.aberto ?? false
  },
)

async function handleSubmit({ valid, values }) {
  if (!valid) return
  if (!data.value) {
    notify('Informe a data do evento', 'warn')
    return
  }
  loading.value = true
  try {
    const payload = { nome: values.nome.trim(), data: toISODate(data.value), aberto: aberto.value }
    const { data: salvo } = isEditing.value
      ? await eventosApi.update(props.evento.id, payload)
      : await eventosApi.create(payload)
    emit('saved', salvo)
    dialog.value = false
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar evento', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '440px' }" :breakpoints="{ '480px': '95vw' }">
    <template #header>
      <span class="font-bold">{{ isEditing ? 'Editar Evento' : 'Novo Evento' }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="dialog = false" />
    </template>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="evento-form">
      <div>
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="evento" />
            <InputText id="evento-nome" name="nome" fluid autofocus />
          </IconField>
          <label for="evento-nome">Nome (ex.: Venda de espetinhos)</label>
        </FloatLabel>
        <Message v-if="$form.nome?.invalid" severity="error" variant="simple" class="mt-1">
          {{ $form.nome.error?.message }}
        </Message>
      </div>

      <FloatLabel variant="in">
        <IconField>
          <CampoIcone campo="data" />
          <DatePicker v-model="data" inputId="evento-data" fluid dateFormat="dd/mm/yy" />
        </IconField>
        <label for="evento-data">Data</label>
      </FloatLabel>

      <label class="toggle-row" for="evento-aberto">
        <ToggleSwitch v-model="aberto" inputId="evento-aberto" />
        <span>{{ aberto ? 'Aberto: vendedores já podem registrar' : 'Fechado: ninguém registra vendas' }}</span>
      </label>

      <div class="actions-row">
        <Button label="Cancelar" severity="danger" class="flex-1" @click="dialog = false" />
        <Button type="submit" :label="isEditing ? 'Salvar' : 'Cadastrar'" severity="success" :loading="loading" class="flex-1" />
      </div>
    </Form>
  </Dialog>
</template>

<style scoped>
.evento-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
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
