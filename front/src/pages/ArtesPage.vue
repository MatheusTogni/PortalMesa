<template>
  <div class="px-5 pt-6" style="padding-bottom: 96px">

    <v-card
      rounded="xl"
      class="action-card"
      @click="novaOficinaOpen = true"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(206,147,216,0.18); flex-shrink: 0">
          <v-icon size="32" color="#CE93D8">mdi-palette-outline</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Cadastrar Oficina</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Adicionar nova oficina de arte</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <v-card
      rounded="xl"
      class="action-card mt-4"
      @click="$router.push('/artes-lista')"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(206,147,216,0.18); flex-shrink: 0">
          <v-icon size="32" color="#CE93D8">mdi-clipboard-list-outline</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Lista de Oficinas</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Ver e gerenciar oficinas</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <EsporteFormDialog v-model="novaOficinaOpen" modulo="artes" @saved="onSaved" />
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useSnackbarStore } from '@/stores/snackbar.store'
import EsporteFormDialog from '@/components/EsporteFormDialog.vue'

const snackbar = useSnackbarStore()
const novaOficinaOpen = ref(false)

function onSaved() {
  snackbar.notify('Oficina cadastrada com sucesso!', 'success')
}
</script>

<style scoped>
.action-card {
  cursor: pointer;
  border: 3px solid #9C27B0;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(206, 147, 216, 0.25) !important;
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
