<template>
  <v-dialog v-model="dialog" max-width="440" persistent>
    <v-card rounded="xl" color="#1A2535">
      <v-card-title class="px-6 pt-5 pb-2 text-subtitle-1 font-weight-bold">
        {{ titulo }}
      </v-card-title>

      <v-card-text class="px-6 pb-2">
        <v-form ref="formRef">

          <template v-if="modo !== 'senha'">
            <v-text-field
              v-model="form.nome"
              label="Nome"
              :rules="[v => !!v || 'Obrigatório']"
              class="mb-3"
              autofocus
            />
            <v-text-field
              v-model="form.login"
              label="Login"
              :rules="[v => !!v || 'Obrigatório']"
              class="mb-3"
            />
            <v-select
              v-model="form.modulo"
              label="Módulo"
              :items="modulos"
              item-title="label"
              item-value="value"
              :rules="[v => !!v || 'Obrigatório']"
              class="mb-3"
            />
          </template>

          <template v-if="modo === 'criar' || modo === 'senha'">
            <v-text-field
              v-model="form.senha"
              label="Senha"
              :type="showSenha ? 'text' : 'password'"
              :append-inner-icon="showSenha ? 'mdi-eye-outline' : 'mdi-eye-off-outline'"
              @click:append-inner="showSenha = !showSenha"
              :rules="[v => !!v || 'Obrigatório', v => v.length >= 6 || 'Mínimo 6 caracteres']"
              class="mb-1"
            />
          </template>

        </v-form>
      </v-card-text>

      <v-card-actions class="px-6 pb-5" style="gap: 8px">
        <v-btn variant="flat" color="secondary" rounded="lg" class="text-none flex-grow-1" @click="dialog = false">
          Cancelar
        </v-btn>
        <v-btn variant="flat" color="#F44336" rounded="lg" class="text-none flex-grow-1" :loading="loading" @click="salvar">
          Salvar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { adminApi } from '@/api/admin.api'
import { useSnackbarStore } from '@/stores/snackbar.store'

const props = defineProps({
  modelValue: Boolean,
  usuario: { type: Object, default: null },
  modo: { type: String, default: 'criar' }, // 'criar' | 'editar' | 'senha'
})

const emit = defineEmits(['update:modelValue', 'saved'])

const snackbar = useSnackbarStore()
const formRef = ref(null)
const loading = ref(false)
const showSenha = ref(false)

const modulos = [
  { label: 'Roupas',   value: 'roupas' },
  { label: 'Esportes', value: 'esportes' },
  { label: 'Artes',    value: 'artes' },
  { label: 'Famílias', value: 'familias' },
  { label: 'Admin',    value: 'admin' },
]

const form = ref({ nome: '', login: '', modulo: '', senha: '' })

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const titulo = computed(() => {
  if (props.modo === 'criar') return 'Novo usuário'
  if (props.modo === 'editar') return 'Editar usuário'
  return 'Trocar senha'
})

watch(dialog, (open) => {
  if (!open) return
  showSenha.value = false
  if (props.modo === 'editar' && props.usuario) {
    form.value = { nome: props.usuario.nome, login: props.usuario.login, modulo: props.usuario.modulo, senha: '' }
  } else {
    form.value = { nome: '', login: '', modulo: '', senha: '' }
  }
})

async function salvar() {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  loading.value = true
  try {
    if (props.modo === 'criar') {
      await adminApi.createUsuario({ nome: form.value.nome, login: form.value.login, modulo: form.value.modulo, senha: form.value.senha })
      snackbar.notify('Usuário criado!', 'success')
    } else if (props.modo === 'editar') {
      await adminApi.updateUsuario(props.usuario.id, { nome: form.value.nome, login: form.value.login, modulo: form.value.modulo })
      snackbar.notify('Usuário atualizado!', 'success')
    } else {
      await adminApi.updateSenha(props.usuario.id, form.value.senha)
      snackbar.notify('Senha atualizada!', 'success')
    }
    dialog.value = false
    emit('saved')
  } catch (e) {
    const msg = e.response?.data?.message
    snackbar.notify(Array.isArray(msg) ? msg[0] : (msg || 'Erro ao salvar'), 'error')
  } finally {
    loading.value = false
  }
}
</script>
