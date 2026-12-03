<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import MultiSelect from 'primevue/multiselect'
import ToggleSwitch from 'primevue/toggleswitch'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import Message from 'primevue/message'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { oficinasApi } from '@/api/oficinas.api'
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
const professores = ref([])
const professorIds = ref([])
const ativa = ref(true)
const initialValues = ref({ nome: '', descricao: '', dias_horario: '' })

const resolver = zodResolver(z.object({
  nome: z.string().trim().min(1, 'Nome é obrigatório'),
  descricao: z.string().optional(),
  dias_horario: z.string().optional(),
}))

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    const o = props.oficina
    initialValues.value = { nome: o?.nome ?? '', descricao: o?.descricao ?? '', dias_horario: o?.dias_horario ?? '' }
    professorIds.value = o?.professores?.map((p) => p.id) ?? []
    ativa.value = o?.ativa ?? true
    try {
      const { data } = await oficinasApi.listProfessores()
      professores.value = data
    } catch {
      notify('Erro ao carregar professores', 'error')
    }
  },
)

async function handleSubmit({ valid, values }) {
  if (!valid) return
  loading.value = true
  try {
    const data = {
      nome: values.nome.trim(),
      descricao: values.descricao?.trim() || null,
      dias_horario: values.dias_horario?.trim() || null,
      ativa: ativa.value,
      professor_ids: professorIds.value,
    }
    const { data: salva } = isEditing.value
      ? await oficinasApi.update(props.oficina.id, data)
      : await oficinasApi.create(data)
    emit('saved', salva)
    dialog.value = false
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar oficina', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '480px' }" :breakpoints="{ '520px': '95vw' }">
    <template #header>
      <span class="font-bold">{{ isEditing ? 'Editar Oficina' : 'Nova Oficina' }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="dialog = false" />
    </template>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="oficina-form">
      <div>
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="oficina" />
            <InputText id="oficina-nome" name="nome" fluid autofocus />
          </IconField>
          <label for="oficina-nome">Nome</label>
        </FloatLabel>
        <Message v-if="$form.nome?.invalid" severity="error" variant="simple" class="mt-1">
          {{ $form.nome.error?.message }}
        </Message>
      </div>

      <FloatLabel variant="in">
        <IconField>
          <CampoIcone campo="horario" />
          <InputText id="oficina-dias" name="dias_horario" fluid />
        </IconField>
        <label for="oficina-dias">Dias e horário (ex.: Seg e Qua, 14h às 16h)</label>
      </FloatLabel>

      <FloatLabel variant="in">
        <IconField>
          <CampoIcone campo="professores" />
          <MultiSelect
            v-model="professorIds"
            inputId="oficina-professores"
            :options="professores"
            optionLabel="nome"
            optionValue="id"
            display="chip"
            filter
            fluid
            emptyMessage="Nenhum usuário com acesso ao módulo Oficinas (Configurações > Usuários)"
          />
        </IconField>
        <label for="oficina-professores">Professores</label>
      </FloatLabel>

      <FloatLabel variant="in">
        <IconField>
          <CampoIcone campo="texto" />
          <Textarea id="oficina-descricao" name="descricao" rows="3" autoResize fluid />
        </IconField>
        <label for="oficina-descricao">Descrição (opcional)</label>
      </FloatLabel>

      <label class="ativa-row" for="oficina-ativa">
        <ToggleSwitch v-model="ativa" inputId="oficina-ativa" />
        <span>{{ ativa ? 'Oficina ativa' : 'Oficina encerrada (não aparece na chamada)' }}</span>
      </label>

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

.ativa-row {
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
