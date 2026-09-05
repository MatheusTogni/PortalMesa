<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import FloatLabel from 'primevue/floatlabel'
import Message from 'primevue/message'
import Button from 'primevue/button'
import { useAuthStore } from '@/stores/auth.store'

const router = useRouter()
const auth = useAuthStore()

const loading = ref(false)
const errorMsg = ref('')

const initialValues = ref({ login: '', senha: '' })

const schema = z.object({
  login: z.string().min(1, 'Login é obrigatório'),
  senha: z.string().min(6, 'Mínimo de 6 caracteres'),
})

const resolver = zodResolver(schema)

async function handleSubmit({ valid, values }) {
  if (!valid) return

  loading.value = true
  errorMsg.value = ''
  try {
    await auth.login(values.login, values.senha)
    router.push('/')
  } catch (e) {
    errorMsg.value = e.response?.data?.message || 'Credenciais inválidas'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-wrapper">
    <div class="login-box">
      <div class="text-center mb-6">
        <div class="logo-circle mx-auto mb-4">
          <img src="@/assets/logo.png" alt="Mesa" class="logo-img" />
        </div>
      </div>

      <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="login-form">
        <FloatLabel variant="on" class="mb-4">
          <InputText id="login" name="login" fluid autofocus />
          <label for="login">Login</label>
        </FloatLabel>
        <Message v-if="$form.login?.invalid" severity="error" size="small" variant="simple" class="mb-3">
          {{ $form.login.error?.message }}
        </Message>

        <FloatLabel variant="on" class="mb-4">
          <Password id="senha" name="senha" fluid toggleMask :feedback="false" />
          <label for="senha">Senha</label>
        </FloatLabel>
        <Message v-if="$form.senha?.invalid" severity="error" size="small" variant="simple" class="mb-3">
          {{ $form.senha.error?.message }}
        </Message>

        <Message v-if="errorMsg" severity="error" class="mb-4">{{ errorMsg }}</Message>

        <Button
          type="submit"
          label="Entrar"
          icon="pi pi-sign-in"
          :loading="loading"
          fluid
          rounded
          class="mt-2"
        />
      </Form>
    </div>
  </div>
</template>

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

.login-box {
  width: 100%;
  max-width: 400px;
}

.logo-circle {
  width: 160px;
  height: 160px;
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

.login-form {
  display: flex;
  flex-direction: column;
}
</style>
