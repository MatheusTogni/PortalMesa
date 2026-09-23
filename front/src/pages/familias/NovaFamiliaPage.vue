<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import InputText from 'primevue/inputtext'
import FloatLabel from 'primevue/floatlabel'
import Button from 'primevue/button'
import { familiasApi } from '@/api/familias.api'
import { useNotify } from '@/composables/useNotify'

const router = useRouter()
const { notify } = useNotify()

const nome = ref('')
const saving = ref(false)

function cancelar() {
  router.push('/familias')
}

async function salvar() {
  if (!nome.value.trim()) return
  saving.value = true
  try {
    await familiasApi.create({ nome: nome.value.trim() })
    notify('Família cadastrada!')
    router.push('/familias')
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar família', 'error')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="nova-familia-page">
    <h1 class="page-title">Nova Família</h1>
    <p class="page-sub">Cadastre uma nova família no módulo de acompanhamento.</p>

    <div class="form-wrap">
      <FloatLabel variant="on" class="mb-1">
        <InputText id="nome" v-model="nome" fluid autofocus @keyup.enter="salvar" />
        <label for="nome">Nome da família</label>
      </FloatLabel>

      <div class="actions-row">
        <Button label="Cancelar" icon="pi pi-times" severity="danger" class="flex-1" @click="cancelar" />
        <Button label="Salvar" icon="pi pi-check" class="flex-1 btn-confirm-dialog" :loading="saving" :disabled="!nome.trim()" @click="salvar" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.nova-familia-page {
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

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.flex-1 {
  flex: 1;
}
</style>
