<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Select from 'primevue/select'
import FloatLabel from 'primevue/floatlabel'
import Message from 'primevue/message'
import Button from 'primevue/button'
import { pessoasApi } from '@/api/pessoas.api'
import { useNotify } from '@/composables/useNotify'

const router = useRouter()
const { notify } = useNotify()

const loading = ref(false)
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

function cancelar() {
  router.push('/roupas')
}

async function handleSubmit({ valid, values }) {
  duplicateError.value = ''
  if (!valid) return

  loading.value = true
  try {
    const { data: dup } = await pessoasApi.checkDuplicate(values.nome.trim(), values.telefone || undefined)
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
    await pessoasApi.create(data)
    notify('Pessoa cadastrada com sucesso!')
    router.push('/roupas/pessoas')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="cadastrar-pessoa-page">
    <h1 class="page-title">Cadastrar Pessoa</h1>
    <p class="page-sub">Cadastre uma nova pessoa beneficiária do módulo de doação de roupas.</p>

    <div class="form-wrap">
      <Message v-if="duplicateError" severity="error" class="mb-4">{{ duplicateError }}</Message>

      <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="pessoa-form">
        <FloatLabel variant="on" class="mb-1">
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
          <Button label="Cancelar" icon="pi pi-times" severity="danger" class="flex-1" @click="cancelar" />
          <Button type="submit" label="Cadastrar" icon="pi pi-check" :loading="loading" class="flex-1 btn-confirm-dialog" />
        </div>
      </Form>
    </div>
  </div>
</template>

<style scoped>
.cadastrar-pessoa-page {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
  text-align: center;
}

.page-sub {
  font-size: 16px;
  color: var(--p-text-muted-color);
  margin-top: 4px;
  margin-bottom: 24px;
  text-align: center;
}

.form-wrap {
  width: 100%;
  max-width: 560px;
}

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
