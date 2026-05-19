<template>
  <div class="px-5 pt-6" style="padding-bottom: 96px">

    <v-card
      rounded="xl"
      class="action-card"
      @click="novoAlunoOpen = true"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(255,152,0,0.2); flex-shrink: 0">
          <v-icon size="32" color="#FF9800">mdi-account-plus</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Cadastrar Aluno</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Adicionar novo aluno</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <v-card
      rounded="xl"
      class="action-card mt-4"
      @click="router.push('/esportes-alunos-lista')"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(255,152,0,0.2); flex-shrink: 0">
          <v-icon size="32" color="#FF9800">mdi-account-group</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Lista de Alunos</div>
          <div class="text-body-2" style="color: rgba(255,255,255,0.9)">Ver, editar e vincular alunos</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <AlunoFormDialog v-model="novoAlunoOpen" modulo="esportes" @saved="onAlunoSalvo" />
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSnackbarStore } from '@/stores/snackbar.store'
import AlunoFormDialog from '@/components/AlunoFormDialog.vue'

const router = useRouter()
const snackbar = useSnackbarStore()
const novoAlunoOpen = ref(false)

function onAlunoSalvo() {
  snackbar.notify('Aluno cadastrado com sucesso!', 'success')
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
  box-shadow: 0 8px 24px rgba(255, 152, 0, 0.25) !important;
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
