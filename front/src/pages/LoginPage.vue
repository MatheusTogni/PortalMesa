<template>
  <div class="login-wrapper d-flex align-center justify-center">
    <div style="width: 100%; max-width: 400px">

      <!-- Logo fora do card -->
      <div class="text-center mb-6">
        <div class="logo-circle mx-auto mb-4">
          <v-icon size="52" color="white">mdi-hand-heart</v-icon>
        </div>
        <h1 class="text-h4 font-weight-bold text-white">Redime</h1>
        <p class="text-body-2 mt-1" style="color: rgba(255,255,255,0.6)">Sistema de Doação de Roupas</p>
      </div>

      <!-- Formulário -->
      <v-form ref="formRef" @submit.prevent="handleLogin">
        <v-text-field
          v-model="form.email"
          label="E-mail"
          type="email"
          prepend-inner-icon="mdi-email-outline"
          :rules="emailRules"
          class="mb-4"
          autofocus
        />
        <v-text-field
          v-model="form.senha"
          label="Senha"
          :type="showPassword ? 'text' : 'password'"
          prepend-inner-icon="mdi-lock-outline"
          :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
          @click:append-inner="showPassword = !showPassword"
          :rules="senhaRules"
        />

        <v-alert
          v-if="errorMsg"
          type="error"
          rounded="lg"
          class="mt-4"
          closable
          density="compact"
          @click:close="errorMsg = ''"
        >
          {{ errorMsg }}
        </v-alert>
      </v-form>

      <!-- Botão fora do card -->
      <v-btn
        color="primary"
        size="large"
        block
        :loading="loading"
        rounded="xl"
        height="54"
        class="text-none font-weight-bold mt-5"
        @click="handleLogin"
      >
        <v-icon start>mdi-login</v-icon>
        Entrar
      </v-btn>

    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

const router = useRouter()
const auth = useAuthStore()

const formRef = ref()
const loading = ref(false)
const showPassword = ref(false)
const errorMsg = ref('')

const form = ref({ email: '', senha: '' })

const emailRules = [
  (v: string) => !!v || 'E-mail é obrigatório',
  (v: string) => /.+@.+\..+/.test(v) || 'E-mail inválido',
]
const senhaRules = [
  (v: string) => !!v || 'Senha é obrigatória',
  (v: string) => v.length >= 6 || 'Mínimo de 6 caracteres',
]

async function handleLogin() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  loading.value = true
  errorMsg.value = ''
  try {
    await auth.login(form.value.email, form.value.senha)
    router.push('/dashboard')
  } catch (e: any) {
    errorMsg.value = e.response?.data?.message || 'Credenciais inválidas'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-wrapper {
  min-height: 100vh;
  background-color: #2E3539;
  padding: 40px 24px;
}

.logo-circle {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: linear-gradient(135deg, #305039, #4B5459);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12px 32px rgba(48, 80, 57, 0.55);
}
</style>
