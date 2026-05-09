<template>
  <div class="px-5 pt-6 pb-6">

    <!-- Card Saída -->
    <v-card
      rounded="xl"
      class="action-card"
      @click="movFormOpen = true"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(255,152,0,0.2); flex-shrink: 0">
          <v-icon size="32" color="#FF9800">mdi-arrow-up-circle</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Nova Saída</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Registrar saída de roupas</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Card Relatórios Personalizados -->
    <v-card
      rounded="xl"
      class="action-card mt-4"
      @click="relatorioOpen = true"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(62,125,202,0.45); flex-shrink: 0">
          <v-icon size="32" color="#7EB8FF">mdi-chart-bar</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Relatórios Personalizados</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Bairros, ranking de pessoas e mais</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Dialogs -->
    <MovimentacaoFormDialog
      v-model="movFormOpen"
      @saved="onMovSalva"
    />
    <RelatoriosDialog v-model="relatorioOpen" />
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useSnackbarStore } from '@/stores/snackbar.store'
import MovimentacaoFormDialog from '@/components/MovimentacaoFormDialog.vue'
import RelatoriosDialog from '@/components/RelatoriosDialog.vue'

const snackbar = useSnackbarStore()
const movFormOpen = ref(false)
const relatorioOpen = ref(false)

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
