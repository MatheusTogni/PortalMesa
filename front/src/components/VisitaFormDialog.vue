<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import AutoComplete from 'primevue/autocomplete'
import DatePicker from 'primevue/datepicker'
import Textarea from 'primevue/textarea'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import Message from 'primevue/message'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { pessoasApi } from '@/api/pessoas.api'
import { socialApi } from '@/api/social.api'
import { useNotify } from '@/composables/useNotify'

const props = defineProps({
  modelValue: Boolean,
  visita: { type: Object, default: null },
  pessoaId: { type: String, default: null },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const isEditing = computed(() => !!props.visita)
const escolhePessoa = computed(() => !isEditing.value && !props.pessoaId)

const loading = ref(false)
const pessoas = ref([])
const sugestoes = ref([])
const pessoaSelecionada = ref(null)
const pessoaErro = ref(false)

const initialValues = ref({ data_hora: new Date(), relato: '' })

const resolver = zodResolver(z.object({
  data_hora: z.date({ error: 'Informe a data e a hora' }),
  relato: z.string().trim().min(1, 'Descreva como foi a visita'),
}))

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    pessoaSelecionada.value = null
    pessoaErro.value = false
    initialValues.value = isEditing.value
      ? { data_hora: new Date(props.visita.data_hora), relato: props.visita.relato }
      : { data_hora: new Date(), relato: '' }
    if (escolhePessoa.value) {
      try {
        const { data } = await pessoasApi.list()
        pessoas.value = data
      } catch {
        notify('Erro ao carregar pessoas', 'error')
      }
    }
  },
)

function buscarPessoas(event) {
  const termo = event.query.toLowerCase()
  sugestoes.value = pessoas.value.filter((p) => p.nome.toLowerCase().includes(termo))
}

async function handleSubmit({ valid, values }) {
  const pessoaId = props.pessoaId ?? pessoaSelecionada.value?.id
  pessoaErro.value = escolhePessoa.value && !pessoaId
  if (!valid || pessoaErro.value) return

  loading.value = true
  try {
    const payload = { data_hora: values.data_hora.toISOString(), relato: values.relato.trim() }
    if (isEditing.value) await socialApi.updateVisita(props.visita.id, payload)
    else await socialApi.createVisita({ pessoa_id: pessoaId, ...payload })
    emit('saved')
    dialog.value = false
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar visita', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '520px' }" :breakpoints="{ '560px': '95vw' }">
    <template #header>
      <span class="font-bold">{{ isEditing ? 'Editar Visita' : 'Registrar Visita' }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="dialog = false" />
    </template>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="visita-form">
      <div v-if="escolhePessoa">
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="pessoa" />
            <AutoComplete
              v-model="pessoaSelecionada"
              inputId="visita-pessoa"
              :suggestions="sugestoes"
              optionLabel="nome"
              forceSelection
              fluid
              @complete="buscarPessoas"
            />
          </IconField>
          <label for="visita-pessoa">Pessoa visitada</label>
        </FloatLabel>
        <Message v-if="pessoaErro" severity="error" variant="simple" class="mt-1">Selecione a pessoa</Message>
      </div>
      <div v-else-if="isEditing" class="hint-text">
        <i class="pi pi-user" /> {{ visita.pessoa_nome }}
      </div>

      <div>
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="data" />
            <DatePicker
              name="data_hora"
              inputId="visita-data"
              dateFormat="dd/mm/yy"
              showTime
              hourFormat="24"
              showIcon
              iconDisplay="input"
              fluid
            />
          </IconField>
          <label for="visita-data">Data e hora</label>
        </FloatLabel>
        <Message v-if="$form.data_hora?.invalid" severity="error" variant="simple" class="mt-1">
          {{ $form.data_hora.error?.message }}
        </Message>
      </div>

      <div>
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="texto" />
            <Textarea id="visita-relato" name="relato" rows="6" autoResize fluid />
          </IconField>
          <label for="visita-relato">Relato da visita</label>
        </FloatLabel>
        <Message v-if="$form.relato?.invalid" severity="error" variant="simple" class="mt-1">
          {{ $form.relato.error?.message }}
        </Message>
      </div>

      <div class="actions-row">
        <Button label="Cancelar" severity="secondary" class="flex-1 btn-soft" @click="dialog = false" />
        <Button type="submit" :label="isEditing ? 'Salvar' : 'Registrar'" severity="success" :loading="loading" class="flex-1" />
      </div>
    </Form>
  </Dialog>
</template>

<style scoped>
.visita-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.hint-text {
  font-size: 16px;
  color: var(--p-text-muted-color);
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
