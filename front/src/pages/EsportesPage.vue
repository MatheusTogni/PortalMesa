<template>
  <div class="px-5 pt-6 pb-6">

    <!-- Card Nova Chamada -->
    <v-card
      rounded="xl"
      class="action-card"
      @click="chamadaOpen = true"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(76,175,125,0.2); flex-shrink: 0">
          <v-icon size="32" color="#4CAF7D">mdi-clipboard-check-outline</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Nova Chamada</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Iniciar chamada de aula</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Card Esportes -->
    <v-card
      rounded="xl"
      class="action-card mt-4"
      @click="router.push('/esportes-lista')"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(255,152,0,0.2); flex-shrink: 0">
          <v-icon size="32" color="#FF9800">mdi-trophy-outline</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Esportes</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Gerenciar modalidades</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Card Alunos -->
    <v-card
      rounded="xl"
      class="action-card mt-4"
      @click="router.push('/esportes-alunos')"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(62,125,202,0.3); flex-shrink: 0">
          <v-icon size="32" color="#FFB74D">mdi-account-group</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Alunos</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Cadastro de alunos</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Card Relatório -->
    <v-card
      rounded="xl"
      class="action-card mt-4"
      @click="relatorioOpen = true"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(62,125,202,0.45); flex-shrink: 0">
          <v-icon size="32" color="#FFB74D">mdi-chart-bar</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Relatório de Frequência</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Frequência por aluno/esporte</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <ChamadaDialog v-model="chamadaOpen" @saved="onChamadaSalva" />
    <RelatorioEsportesDialog v-model="relatorioOpen" />
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSnackbarStore } from '@/stores/snackbar.store'
import ChamadaDialog from '@/components/ChamadaDialog.vue'
import RelatorioEsportesDialog from '@/components/RelatorioEsportesDialog.vue'

const router = useRouter()
const snackbar = useSnackbarStore()
const chamadaOpen = ref(false)
const relatorioOpen = ref(false)

function onChamadaSalva() {
  snackbar.notify('Chamada registrada com sucesso!', 'success')
}
</script>

<style scoped>
.action-card {
  cursor: pointer;
  border: 3px solid #FF9800;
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
