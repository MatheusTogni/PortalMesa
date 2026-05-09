<template>
  <v-dialog persistent v-model="dialog" max-width="400" :persistent="loading">
    <v-card rounded="xl" class="pessoa-card">
      <v-card-title class="px-6 py-0" style="display: flex; align-items: center; justify-content: space-between">
        <span class="text-subtitle-1 font-weight-bold">{{ isEditing ? 'Editar Pessoa' : 'Nova Pessoa' }}</span>
        <v-btn icon="mdi-close" variant="text" size="large" :disabled="loading" @click="dialog = false" style="margin-right: -8px" />
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-5">
        <v-alert
          v-if="duplicateError"
          type="error"
          variant="tonal"
          rounded="lg"
          density="compact"
          class="mb-4 text-body-2"
        >{{ duplicateError }}</v-alert>
        <v-form ref="formRef" @submit.prevent="save">
          <v-text-field
            v-model="form.nome"
            label="Nome completo *"
            prepend-inner-icon="mdi-account-outline"
            :rules="[(v: string) => !!v || 'Nome é obrigatório']"
            class="mb-3"
            autofocus
            @input="duplicateError = ''"
          />
          <v-text-field
            v-model="form.telefone"
            label="Telefone"
            prepend-inner-icon="mdi-phone-outline"
            class="mb-3"
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
            @input="duplicateError = ''"
          />
          <v-text-field
            v-model="form.endereco"
            label="Endereço"
            prepend-inner-icon="mdi-home-outline"
            class="mb-3"
          />
          <v-select
            v-model="bairroSelecionado"
            :items="bairros"
            label="Bairro"
            prepend-inner-icon="mdi-map-marker-outline"
            clearable
            :class="bairroSelecionado === 'Outro' ? 'mb-1' : 'mb-3'"
          />
          <v-text-field
            v-if="bairroSelecionado === 'Outro'"
            v-model="bairroOutro"
            label="Qual bairro?"
            prepend-inner-icon="mdi-map-marker-outline"
            class="mb-3"
            autofocus
          />
          <v-text-field
            v-model.number="form.qtd_filhos"
            label="Quantos filhos (crianças) em casa?"
            prepend-inner-icon="mdi-account-child-outline"
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
            min="0"
            :rules="[(v: number) => v >= 0 || 'Mín. 0']"
          />
        </v-form>
      </v-card-text>

      <v-divider />
      <v-card-actions class="pa-4" style="gap: 8px">
        <v-btn variant="flat" color="error" @click="dialog = false" class="flex-grow-1 text-none" rounded="lg">
          Cancelar
        </v-btn>
        <v-btn
          color="success"
          variant="flat"
          :loading="loading"
          @click="save"
          class="flex-grow-1 text-none font-weight-bold"
          rounded="lg"
        >
          {{ isEditing ? 'Salvar' : 'Cadastrar' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import { pessoasApi, type Pessoa } from '@/api/pessoas.api'

const props = defineProps<{
  modelValue: boolean
  pessoa?: Pessoa | null
  nomeInicial?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'saved', pessoa?: Pessoa): void
}>()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const formRef = ref()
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

const form = ref({ nome: '', telefone: '', endereco: '', bairro: '', qtd_filhos: 0 })

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      const bairroSalvo = props.pessoa?.bairro ?? ''
      const isBairroLista = bairros.includes(bairroSalvo)
      bairroSelecionado.value = bairroSalvo && !isBairroLista ? 'Outro' : bairroSalvo
      bairroOutro.value = bairroSalvo && !isBairroLista ? bairroSalvo : ''
      form.value = {
        nome: props.pessoa?.nome ?? props.nomeInicial ?? '',
        telefone: props.pessoa?.telefone ?? '',
        endereco: props.pessoa?.endereco ?? '',
        bairro: bairroSalvo,
        qtd_filhos: props.pessoa?.qtd_filhos ?? 0,
      }
    }
  },
)

async function save() {
  duplicateError.value = ''
  const { valid } = await formRef.value.validate()
  if (!valid) return

  loading.value = true
  try {
    const { data: todas } = await pessoasApi.list()
    const outrasP = isEditing.value
      ? todas.filter((p) => p.id !== props.pessoa!.id)
      : todas

    const nomeNorm = form.value.nome.trim().toLowerCase()
    const porNome = outrasP.find((p) => p.nome.trim().toLowerCase() === nomeNorm)
    if (porNome) {
      duplicateError.value = `Já existe uma pessoa cadastrada com o nome "${porNome.nome}".`
      return
    }

    const tel = form.value.telefone?.trim().replace(/\D/g, '')
    if (tel) {
      const porTel = outrasP.find(
        (p) => p.telefone && p.telefone.replace(/\D/g, '') === tel,
      )
      if (porTel) {
        duplicateError.value = `Este telefone já está cadastrado para "${porTel.nome}".`
        return
      }
    }

    const bairroFinal = bairroSelecionado.value === 'Outro'
      ? (bairroOutro.value.trim() || undefined)
      : (bairroSelecionado.value || undefined)

    const data = {
      nome: form.value.nome.trim(),
      telefone: form.value.telefone || undefined,
      endereco: form.value.endereco || undefined,
      bairro: bairroFinal,
      qtd_filhos: form.value.qtd_filhos ?? 0,
    }
    if (isEditing.value) {
      await pessoasApi.update(props.pessoa!.id, data)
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

<style scoped>
.pessoa-card {
  border: 1.5px solid #3E7DCA !important;
}
</style>
