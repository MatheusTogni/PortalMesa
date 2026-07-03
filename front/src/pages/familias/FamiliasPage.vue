<template>
  <div class="px-5 pt-6 pb-6">

    <v-card
      rounded="xl"
      class="action-card mb-4"
      @click="familiaFormOpen = true"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(77,182,172,0.3); flex-shrink: 0">
          <v-icon size="32" color="#4DB6AC">mdi-home-plus</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Nova Família</div>
          <div class="text-body-2 text-medium-emphasis">Cadastrar nova família</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <v-card
      rounded="xl"
      class="action-card"
      @click="router.push('/familias-lista')"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(77,182,172,0.3); flex-shrink: 0">
          <v-icon size="32" color="#4DB6AC">mdi-home-group</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Famílias Cadastradas</div>
          <div class="text-body-2 text-medium-emphasis">Ver listagem de famílias</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <v-dialog v-model="familiaFormOpen" max-width="400" persistent>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(77,182,172,0.3)">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Nova Família</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="familiaFormOpen = false" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <v-card-text class="px-6 py-5">
          <v-text-field
            v-model="nome"
            label="Nome da família"
            placeholder="Ex: Família Silva"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#141E28"
            hide-details
            autofocus
            @keyup.enter="salvar"
          />
        </v-card-text>
        <v-card-actions class="px-6 pb-5" style="gap: 8px">
          <v-btn color="error" variant="flat" rounded="lg" class="text-none" @click="familiaFormOpen = false">Cancelar</v-btn>
          <v-spacer />
          <v-btn color="#4DB6AC" variant="flat" rounded="lg" class="text-none" :loading="saving" :disabled="!nome.trim()" @click="salvar">
            Salvar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { familiasApi } from '@/api/familias.api'

const router = useRouter()
const snackbar = useSnackbarStore()

const familiaFormOpen = ref(false)
const nome = ref('')
const saving = ref(false)

async function salvar() {
  if (!nome.value.trim()) return
  saving.value = true
  try {
    await familiasApi.create({ nome: nome.value.trim() })
    snackbar.notify('Família cadastrada!')
    familiaFormOpen.value = false
    nome.value = ''
  } catch (err) {
    const msg = err?.response?.data?.message
    snackbar.notify(msg ?? 'Erro ao cadastrar família', 'info')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.action-card {
  cursor: pointer;
  border: 1.5px solid #4DB6AC;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(77, 182, 172, 0.25) !important;
}

.action-icon-wrap {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
</style>
