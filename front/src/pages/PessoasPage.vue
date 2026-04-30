<template>
  <div class="px-5 pt-6 pb-6">

    <!-- Card Cadastrar Pessoa -->
    <v-card
      rounded="xl"
      class="action-card mb-4"
      @click="pessoaFormOpen = true"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(62,125,202,0.25); flex-shrink: 0">
          <v-icon size="32" color="#3E7DCA">mdi-account-plus</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Cadastrar Pessoa</div>
          <div class="text-body-2 text-medium-emphasis">Adicionar nova pessoa ao sistema</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Card Ver Pessoas Cadastradas -->
    <v-card
      rounded="xl"
      class="action-card"
      @click="router.push('/pessoas-lista')"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(62,125,202,0.25); flex-shrink: 0">
          <v-icon size="32" color="#3E7DCA">mdi-account-group</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Pessoas Cadastradas</div>
          <div class="text-body-2 text-medium-emphasis">Ver listagem de pessoas</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Dialog -->
    <PessoaFormDialog
      v-model="pessoaFormOpen"
      :pessoa="null"
      @saved="onPessoaSalva"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSnackbarStore } from '@/stores/snackbar.store'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'

const router = useRouter()
const snackbar = useSnackbarStore()

const pessoaFormOpen = ref(false)

function onPessoaSalva() {
  snackbar.notify('Pessoa cadastrada com sucesso!')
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
