<template>
  <div class="login-wrapper">
    <div style="width: 100%; max-width: 400px">

      <!-- Logo fora do card -->
      <div class="text-center mb-6">
        <div class="logo-circle mx-auto mb-4">
          <img src="/logo.jpeg" alt="Mesa" class="logo-img" />
        </div>
      </div>

      <!-- Formulário -->
      <v-form ref="formRef" @submit.prevent="handleLogin">
        <v-text-field
          v-model="form.login"
          label="Login"
          type="text"
          prepend-inner-icon="mdi-account-outline"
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

        <v-btn
          type="submit"
          color="primary"
          size="large"
          block
          :loading="loading"
          rounded="xl"
          height="54"
          class="text-none font-weight-bold mt-5"
        >
          <v-icon start>mdi-login</v-icon>
          Entrar
        </v-btn>
      </v-form>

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

const form = ref({ login: '', senha: '' })

const emailRules = [
  (v: string) => !!v || 'Login é obrigatório',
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
    await auth.login(form.value.login, form.value.senha)
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const modulo = user.modulo ?? 'roupas'
    if (modulo === 'esportes') router.push('/esportes-chamadas')
    else if (modulo === 'artes') router.push('/artes-chamadas')
    else router.push(`/${modulo}`)
  } catch (e: any) {
    errorMsg.value = e.response?.data?.message || 'Credenciais inválidas'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-wrapper {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #141E2B;
  padding: 40px 24px;
  overflow-y: auto;
}

.logo-circle {
  width: 200px;
  height: 200px;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 12px 32px rgba(62, 125, 202, 0.45);
}

.logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
</style>
