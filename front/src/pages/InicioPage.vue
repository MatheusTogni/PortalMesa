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
        <div class="action-icon-wrap" style="background: rgba(76,175,125,0.25); flex-shrink: 0">
          <v-icon size="32" color="#4CAF7D">mdi-account-plus</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Cadastrar Pessoa</div>
          <div class="text-body-2 text-medium-emphasis">Adicionar nova pessoa ao sistema</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Card Registrar Doação -->
    <v-card
      rounded="xl"
      class="action-card"
      @click="movFormOpen = true"
      ripple
    >
      <div style="display: flex; align-items: center; gap: 16px; padding: 24px; flex-wrap: nowrap">
        <div class="action-icon-wrap" style="background: rgba(76,175,125,0.25); flex-shrink: 0">
          <v-icon size="32" color="#4CAF7D">mdi-hanger</v-icon>
        </div>
        <div style="flex: 1; min-width: 0">
          <div class="text-subtitle-1 font-weight-bold">Registrar Doação</div>
          <div class="text-body-2 text-medium-emphasis">Registrar entrada ou saída de roupas</div>
        </div>
        <v-icon size="22" color="white" style="flex-shrink: 0">mdi-chevron-right</v-icon>
      </div>
    </v-card>

    <!-- Dialogs -->
    <PessoaFormDialog
      v-model="pessoaFormOpen"
      :pessoa="null"
      @saved="onPessoaSalva"
    />
    <MovimentacaoFormDialog
      v-model="movFormOpen"
      @saved="onMovSalva"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useSnackbarStore } from '@/stores/snackbar.store'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import MovimentacaoFormDialog from '@/components/MovimentacaoFormDialog.vue'

const snackbar = useSnackbarStore()

const pessoaFormOpen = ref(false)
const movFormOpen = ref(false)

function onPessoaSalva() {
  snackbar.notify('Pessoa cadastrada com sucesso!')
}

function onMovSalva() {
  snackbar.notify('Movimentação registrada!')
}
</script>

<style scoped>
.action-card {
  cursor: pointer;
  border: 3px solid #305039;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(48, 80, 57, 0.25) !important;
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
