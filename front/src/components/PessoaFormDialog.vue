<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Select from 'primevue/select'
import FloatLabel from 'primevue/floatlabel'
import Message from 'primevue/message'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { pessoasApi } from '@/api/pessoas.api'

const props = defineProps({
  modelValue: Boolean,
  pessoa: { type: Object, default: null },
  nomeInicial: String,
})

const emit = defineEmits(['update:modelValue', 'saved'])

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)
const isEditing = computed(() => !!props.pessoa)
const duplicateError = ref('')
const bairroSelecionado = ref('')
const bairroOutro = ref('')

const bairros = [
  'Jardim Maria Terezinha',
  'Bela Vista',
  'Boa Vista (1, 2 e 3)',
  'Panorama',
  'São José',
  'Santo Antônio',
  'Pioneiro',
  'Nova Divinéia',
  'Efacip',
  'Centro',
  'Primavera',
  'Outro',
]

const initialValues = ref({ nome: '', telefone: '', endereco: '', qtd_filhos: 0 })

const schema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  telefone: z.string().optional(),
  endereco: z.string().optional(),
  qtd_filhos: z.number().min(0, 'Mín. 0').optional(),
})

const resolver = zodResolver(schema)

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    duplicateError.value = ''
    const bairroSalvo = props.pessoa?.bairro ?? ''
    const isBairroLista = bairros.includes(bairroSalvo)
    bairroSelecionado.value = bairroSalvo && !isBairroLista ? 'Outro' : bairroSalvo
    bairroOutro.value = bairroSalvo && !isBairroLista ? bairroSalvo : ''
    initialValues.value = {
      nome: props.pessoa?.nome ?? props.nomeInicial ?? '',
      telefone: props.pessoa?.telefone ?? '',
      endereco: props.pessoa?.endereco ?? '',
      qtd_filhos: props.pessoa?.qtd_filhos ?? 0,
    }
  },
)

function somenteDigitos(valor) {
  return (valor ?? '').replace(/\D/g, '')
}

async function handleSubmit({ valid, values }) {
  duplicateError.value = ''
  if (!valid) return

  loading.value = true
  try {
    const nome = values.nome.trim()
    const telefone = values.telefone || undefined
    const nomeMudou = !isEditing.value || nome.toLowerCase() !== (props.pessoa.nome ?? '').trim().toLowerCase()
    const telefoneMudou = !isEditing.value || somenteDigitos(telefone) !== somenteDigitos(props.pessoa.telefone)
    const { data: dup } = nomeMudou || (telefone && telefoneMudou)
      ? await pessoasApi.checkDuplicate(
          nomeMudou ? nome : undefined,
          telefoneMudou ? telefone : undefined,
          isEditing.value ? props.pessoa.id : undefined,
        )
      : { data: null }
    if (dup) {
      duplicateError.value = dup.campo === 'nome'
        ? `Já existe uma pessoa cadastrada com o nome "${dup.nome}".`
        : `Este telefone já está cadastrado para "${dup.nome}".`
      return
    }

    const bairroFinal = bairroSelecionado.value === 'Outro'
      ? (bairroOutro.value.trim() || undefined)
      : (bairroSelecionado.value || undefined)

    const data = {
      nome: values.nome.trim(),
      telefone: values.telefone || undefined,
      endereco: values.endereco || undefined,
      bairro: bairroFinal,
      qtd_filhos: values.qtd_filhos ?? 0,
    }
    if (isEditing.value) {
      await pessoasApi.update(props.pessoa.id, data)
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

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '420px' }">
    <template #header>
      <span class="font-bold">{{ isEditing ? 'Editar Pessoa' : 'Nova Pessoa' }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" @click="dialog = false" />
    </template>

    <Message v-if="duplicateError" severity="error" class="mb-4">{{ duplicateError }}</Message>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="pessoa-form">
      <FloatLabel variant="on" class="mb-3">
        <InputText id="nome" name="nome" fluid autofocus />
        <label for="nome">Nome completo</label>
      </FloatLabel>
      <Message v-if="$form.nome?.invalid" severity="error" variant="simple" class="mb-3">
        {{ $form.nome.error?.message }}
      </Message>

      <FloatLabel variant="on" class="mb-3">
        <InputText id="telefone" name="telefone" fluid inputmode="numeric" />
        <label for="telefone">Telefone</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-3">
        <InputText id="endereco" name="endereco" fluid />
        <label for="endereco">Endereço</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-1">
        <Select
          id="bairro"
          v-model="bairroSelecionado"
          :options="bairros"
          showClear
          fluid
        />
        <label for="bairro">Bairro</label>
      </FloatLabel>

      <FloatLabel v-if="bairroSelecionado === 'Outro'" variant="on" class="mb-3 mt-3">
        <InputText id="bairroOutro" v-model="bairroOutro" fluid autofocus />
        <label for="bairroOutro">Qual bairro?</label>
      </FloatLabel>

      <FloatLabel variant="on" class="mb-1 mt-3">
        <InputNumber id="qtd_filhos" name="qtd_filhos" fluid :min="0" showButtons />
        <label for="qtd_filhos">Quantos filhos (crianças) em casa?</label>
      </FloatLabel>
      <Message v-if="$form.qtd_filhos?.invalid" severity="error" variant="simple" class="mb-3">
        {{ $form.qtd_filhos.error?.message }}
      </Message>

      <div class="actions-row">
        <Button label="Cancelar" severity="secondary" class="flex-1 btn-soft" @click="dialog = false" />
        <Button
          type="submit"
          :label="isEditing ? 'Salvar' : 'Cadastrar'"
          severity="success"
          :loading="loading"
          class="flex-1"
        />
      </div>
    </Form>
  </Dialog>
</template>

<style scoped>
.pessoa-form {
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
