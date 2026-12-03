<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import FloatLabel from 'primevue/floatlabel'
import Message from 'primevue/message'
import Button from 'primevue/button'
import TemaToggle from '@/components/TemaToggle.vue'
import CampoIcone from '@/components/CampoIcone.vue'
import { useAuthStore } from '@/stores/auth.store'

const router = useRouter()
const auth = useAuthStore()

const versao = __APP_VERSION__

const loading = ref(false)
const errorMsg = ref('')
const mostrarSenha = ref(false)

const initialValues = ref({ login: '', senha: '' })

const resolver = zodResolver(z.object({
  login: z.string().trim().min(1, 'Informe o usuário'),
  senha: z.string().min(6, 'Mínimo de 6 caracteres'),
}))

async function handleSubmit({ valid, values }) {
  if (!valid) return

  loading.value = true
  errorMsg.value = ''
  try {
    await auth.login(values.login.trim(), values.senha)
    router.push('/')
  } catch (e) {
    errorMsg.value = e.response?.data?.message || 'Usuário ou senha inválidos'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-wrapper">
    <main class="login-card">
      <div class="card-topo">
        <TemaToggle class="btn-tema" />
      </div>

      <header class="marca">
        <img src="@/assets/logo.png" alt="" class="marca-logo" />
        <h1 class="marca-nome">Portal Mesa</h1>
        <p class="marca-sub">Sistema de gestão</p>
      </header>

      <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" class="login-form" @submit="handleSubmit">
        <div class="campo">
          <FloatLabel variant="in">
            <IconField>
              <CampoIcone campo="login" />
              <InputText id="login" name="login" autocomplete="username" fluid autofocus />
            </IconField>
            <label for="login">Usuário</label>
          </FloatLabel>
          <Message v-if="$form.login?.invalid" severity="error" variant="simple" size="small">
            {{ $form.login.error?.message }}
          </Message>
        </div>

        <div class="campo">
          <FloatLabel variant="in">
            <IconField>
              <CampoIcone campo="senha" />
              <InputText
                id="senha"
                name="senha"
                :type="mostrarSenha ? 'text' : 'password'"
                autocomplete="current-password"
                fluid
              />
              <InputIcon
                class="olho"
                :class="mostrarSenha ? 'pi pi-eye-slash' : 'pi pi-eye'"
                role="button"
                tabindex="0"
                :aria-label="mostrarSenha ? 'Esconder senha' : 'Mostrar senha'"
                @click="mostrarSenha = !mostrarSenha"
                @keydown.enter.prevent="mostrarSenha = !mostrarSenha"
              />
            </IconField>
            <label for="senha">Senha</label>
          </FloatLabel>
          <Message v-if="$form.senha?.invalid" severity="error" variant="simple" size="small">
            {{ $form.senha.error?.message }}
          </Message>
        </div>

        <Message v-if="errorMsg" severity="error" icon="pi pi-times-circle">{{ errorMsg }}</Message>

        <Button type="submit" label="Entrar" :loading="loading" fluid class="btn-entrar" />
      </Form>

      <footer class="rodape">Versão {{ versao }}</footer>
    </main>
  </div>
</template>

<style scoped>
.login-wrapper {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  overflow-y: auto;
  background:
    radial-gradient(circle at 15% 0%, color-mix(in srgb, var(--brand) 16%, transparent), transparent 45%),
    radial-gradient(circle at 100% 100%, color-mix(in srgb, var(--brand) 12%, transparent), transparent 40%),
    var(--bg);
}

.login-card {
  position: relative;
  width: 100%;
  max-width: 440px;
  margin: auto;
  padding: 28px 36px 24px;
  border-radius: 24px;
  border: 1px solid var(--border);
  background: var(--surface);
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.04),
    0 24px 48px -12px color-mix(in srgb, var(--brand) 22%, transparent);
}

.card-topo {
  display: flex;
  justify-content: flex-end;
}

.card-topo :deep(.btn-tema) {
  width: 40px;
  height: 40px;
  border: 1px solid var(--border);
  border-radius: 10px;
}

.marca {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 4px 0 28px;
}

.marca-logo {
  width: 88px;
  height: 88px;
  border-radius: 22px;
  object-fit: cover;
  box-shadow: 0 10px 24px color-mix(in srgb, var(--brand) 25%, transparent);
}

.marca-nome {
  margin: 16px 0 0;
  font-size: 28px;
  line-height: 1.1;
}

.marca-sub {
  margin: 6px 0 0;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--p-text-muted-color);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* Mantém o fundo do campo quando o navegador preenche usuário/senha automaticamente. */
.campo :deep(.p-inputtext:-webkit-autofill) {
  -webkit-box-shadow: 0 0 0 40px var(--surface) inset;
  -webkit-text-fill-color: var(--p-text-color);
}

.olho {
  cursor: pointer;
}

.olho:hover {
  color: var(--p-text-color);
}

.btn-entrar {
  height: 48px;
  margin-top: 4px;
  font-weight: 700;
  border: none;
  background: linear-gradient(135deg, var(--p-primary-700), var(--p-primary-500));
  box-shadow: 0 10px 24px -8px color-mix(in srgb, var(--brand) 60%, transparent);
  transition: filter 0.15s, box-shadow 0.15s;
}

.btn-entrar:not(:disabled):hover {
  filter: brightness(1.08);
  background: linear-gradient(135deg, var(--p-primary-700), var(--p-primary-500));
}

.rodape {
  margin-top: 24px;
  text-align: center;
  font-size: 12px;
  color: var(--p-text-muted-color);
}

@media (max-width: 480px) {
  .login-card {
    padding: 20px 20px 18px;
  }
}
</style>
