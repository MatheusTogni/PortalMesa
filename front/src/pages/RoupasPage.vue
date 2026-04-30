<template>
  <div class="px-5 pt-6 pb-6">

    <!-- Card Entrada -->
    <v-card
      rounded="xl"
      class="action-card mb-4"
      @click="openMov('entrada')"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(76,175,125,0.25); flex-shrink: 0">
          <v-icon size="32" color="#4CAF7D">mdi-arrow-down-circle</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Entrada</div>
          <div class="text-body-2 text-medium-emphasis">Registrar entrada de roupas</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Card Saída -->
    <v-card
      rounded="xl"
      class="action-card"
      @click="openMov('saida')"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(255,152,0,0.2); flex-shrink: 0">
          <v-icon size="32" color="#FF9800">mdi-arrow-up-circle</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Saída</div>
          <div class="text-body-2 text-medium-emphasis">Registrar saída de roupas</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Dialog -->
    <MovimentacaoFormDialog
      v-model="movFormOpen"
      :tipo-inicial="tipoSelecionado"
      @saved="onMovSalva"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useSnackbarStore } from '@/stores/snackbar.store'
import MovimentacaoFormDialog from '@/components/MovimentacaoFormDialog.vue'

const snackbar = useSnackbarStore()

const movFormOpen = ref(false)
const tipoSelecionado = ref<'entrada' | 'saida'>('entrada')

function openMov(tipo: 'entrada' | 'saida') {
  tipoSelecionado.value = tipo
  movFormOpen.value = true
}

function onMovSalva() {
  snackbar.notify('Movimentação registrada!')
}
</script>

<style scoped>
.action-card {
  cursor: pointer;
  border: 3px solid #3E7DCA;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(62, 125, 202, 0.25) !important;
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
