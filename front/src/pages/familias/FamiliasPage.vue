<template>
  <div class="page-wrap">
    <div class="cards-grid">
      <v-card class="action-card" rounded="xl" @click="familiaFormOpen = true">
        <div class="card-inner">
          <div class="card-icon" style="background: rgba(77,182,172,0.15)">
            <v-icon size="28" color="#4DB6AC">mdi-home-plus</v-icon>
          </div>
          <span class="card-label">Nova Família</span>
        </div>
      </v-card>

      <v-card class="action-card" rounded="xl" @click="router.push('/familias-lista')">
        <div class="card-inner">
          <div class="card-icon" style="background: rgba(77,182,172,0.1)">
            <v-icon size="28" color="#4DB6AC">mdi-home-group</v-icon>
          </div>
          <span class="card-label">Ver Famílias</span>
        </div>
      </v-card>
    </div>

    <!-- Form nova família -->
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
          <v-btn variant="text" class="text-none" @click="familiaFormOpen = false">Cancelar</v-btn>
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
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.page-wrap { padding: 20px 16px 96px; }
.cards-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.action-card { background-color: #1A2535 !important; border: 1px solid rgba(77,182,172,0.15) !important; cursor: pointer; transition: transform 0.15s, box-shadow 0.15s; }
.action-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.3) !important; }
.card-inner { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px 16px; gap: 12px; }
.card-icon { width: 56px; height: 56px; border-radius: 16px; display: flex; align-items: center; justify-content: center; }
.card-label { font-size: 13px; font-weight: 600; color: rgba(255,255,255,0.85); text-align: center; }
</style>
