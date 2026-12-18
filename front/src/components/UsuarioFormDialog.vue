<script setup>
import { ref, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import MultiSelect from 'primevue/multiselect'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import Message from 'primevue/message'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import { adminApi } from '@/api/admin.api'
import { useNotify } from '@/composables/useNotify'

const props = defineProps({
  modelValue: Boolean,
  usuario: { type: Object, default: null },
  modo: { type: String, default: 'criar' }, // 'criar' | 'editar' | 'senha'
})

const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()
const loading = ref(false)

const modulosOptions = [
  { label: 'Brechó', value: 'roupas' },
  { label: 'Social', value: 'social' },
  { label: 'Oficinas (professor: chamada)', value: 'oficinas' },
  { label: 'Eventos (vendedor)', value: 'eventos' },
  { label: 'Configurações (inclui o Financeiro completo)', value: 'admin' },
  { label: 'Financeiro: só consulta dos lançamentos', value: 'financeiro_leitura' },
]

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const titulo = computed(() => {
  if (props.modo === 'criar') return 'Novo usuário'
  if (props.modo === 'editar') return 'Editar usuário'
  return 'Trocar senha'
})

const modulosSelecionados = ref([])

const initialValues = ref({ nome: '', login: '', senha: '' })

const schema = computed(() => {
  if (props.modo === 'senha') {
    return z.object({ senha: z.string().min(6, 'Mínimo 6 caracteres') })
  }
  if (props.modo === 'criar') {
    return z.object({
      nome: z.string().min(1, 'Obrigatório'),
      login: z.string().min(1, 'Obrigatório'),
      senha: z.string().min(6, 'Mínimo 6 caracteres'),
    })
  }
  return z.object({
    nome: z.string().min(1, 'Obrigatório'),
    login: z.string().min(1, 'Obrigatório'),
  })
})

const resolver = computed(() => zodResolver(schema.value))

watch(dialog, (open) => {
  if (!open) return
  if (props.modo === 'editar' && props.usuario) {
    initialValues.value = { nome: props.usuario.nome, login: props.usuario.login, senha: '' }
    modulosSelecionados.value = [...(props.usuario.modulos ?? [])]
  } else {
    initialValues.value = { nome: '', login: '', senha: '' }
    modulosSelecionados.value = []
  }
})

async function handleSubmit({ valid, values }) {
  if (!valid) return
  if (props.modo !== 'senha' && modulosSelecionados.value.length === 0) {
    notify('Selecione ao menos um módulo', 'error')
    return
  }

  loading.value = true
  try {
    if (props.modo === 'criar') {
      await adminApi.createUsuario({
        nome: values.nome,
        login: values.login,
        senha: values.senha,
        modulos: modulosSelecionados.value,
      })
      notify('Usuário criado!')
    } else if (props.modo === 'editar') {
      await adminApi.updateUsuario(props.usuario.id, {
        nome: values.nome,
        login: values.login,
        modulos: modulosSelecionados.value,
      })
      notify('Usuário atualizado!')
    } else {
      await adminApi.updateSenha(props.usuario.id, values.senha)
      notify('Senha atualizada!')
    }
    dialog.value = false
    emit('saved')
  } catch (e) {
    const msg = e.response?.data?.message
    notify(Array.isArray(msg) ? msg[0] : (msg || 'Erro ao salvar'), 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '420px' }">
    <template #header>
      <span class="font-bold">{{ titulo }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" @click="dialog = false" />
    </template>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="usuario-form">
      <template v-if="modo !== 'senha'">
        <FloatLabel variant="in" class="mb-3">
          <IconField>
            <CampoIcone campo="pessoa" />
            <InputText id="nome" name="nome" fluid autofocus />
          </IconField>
          <label for="nome">Nome</label>
        </FloatLabel>
        <Message v-if="$form.nome?.invalid" severity="error" variant="simple" class="mb-3">
          {{ $form.nome.error?.message }}
        </Message>

        <FloatLabel variant="in" class="mb-3">
          <IconField>
            <CampoIcone campo="login" />
            <InputText id="login" name="login" fluid />
          </IconField>
          <label for="login">Login</label>
        </FloatLabel>
        <Message v-if="$form.login?.invalid" severity="error" variant="simple" class="mb-3">
          {{ $form.login.error?.message }}
        </Message>

        <FloatLabel variant="in" class="mb-1">
          <IconField>
            <CampoIcone campo="modulos" />
            <MultiSelect
              id="modulos"
              v-model="modulosSelecionados"
              :options="modulosOptions"
              optionLabel="label"
              optionValue="value"
              display="chip"
              fluid
            />
          </IconField>
          <label for="modulos">Módulos</label>
        </FloatLabel>
      </template>

      <template v-if="modo === 'criar' || modo === 'senha'">
        <FloatLabel variant="in" class="mb-1 mt-3">
          <IconField>
            <CampoIcone campo="senha" />
            <Password id="senha" name="senha" fluid toggleMask :feedback="false" />
          </IconField>
          <label for="senha">Senha</label>
        </FloatLabel>
        <Message v-if="$form.senha?.invalid" severity="error" variant="simple" class="mb-3">
          {{ $form.senha.error?.message }}
        </Message>
      </template>

      <div class="actions-row">
        <Button label="Cancelar" severity="danger" class="flex-1" @click="dialog = false" />
        <Button type="submit" label="Salvar" severity="success" :loading="loading" class="flex-1" />
      </div>
    </Form>
  </Dialog>
</template>

<style scoped>
.usuario-form {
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
