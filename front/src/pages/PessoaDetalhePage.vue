<template>
  <!-- Carregando -->
  <div v-if="loading" style="position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 10">
    <v-progress-circular indeterminate color="primary" size="48" />
  </div>

  <!-- Erro -->
  <div v-else-if="error" class="pa-6 text-center">
    <v-icon size="64" color="error" class="mb-3">mdi-alert-circle-outline</v-icon>
    <p class="text-body-1 mb-4">Pessoa não encontrada</p>
    <v-btn color="primary" @click="router.push('/pessoas')">Voltar</v-btn>
  </div>

  <!-- Conteúdo -->
  <div v-else-if="pessoa" class="px-4 pt-5 pb-6">
    <!-- Header da Pessoa -->
    <div class="stat-card rounded-xl mb-4" style="padding: 20px 20px 16px">
      <div class="d-flex align-start justify-space-between" style="gap: 12px">
        <div style="flex: 1; min-width: 0">
          <h2 class="text-h6 font-weight-bold text-white text-truncate mb-2">{{ pessoa.nome }}</h2>
          <div v-if="pessoa.telefone" class="text-caption text-medium-emphasis d-flex align-center mb-1" style="gap: 6px">
            <v-icon size="13" color="primary">mdi-phone</v-icon>
            {{ pessoa.telefone }}
          </div>
          <div v-if="pessoa.bairro" class="text-caption text-medium-emphasis d-flex align-center mb-1" style="gap: 6px">
            <v-icon size="13" color="primary">mdi-map-marker</v-icon>
            {{ pessoa.bairro }}
          </div>
          <div v-if="pessoa.endereco" class="text-caption text-medium-emphasis d-flex align-center mb-1" style="gap: 6px">
            <v-icon size="13" color="primary">mdi-home</v-icon>
            {{ pessoa.endereco }}
          </div>
          <div class="text-caption text-medium-emphasis d-flex align-center" style="gap: 6px">
            <v-icon size="13" color="primary">mdi-account-child-outline</v-icon>
            {{ pessoa.qtd_filhos ?? 0 }} {{ (pessoa.qtd_filhos ?? 0) === 1 ? 'filho' : 'filhos' }} em casa
          </div>
        </div>

        <div class="d-flex align-center" style="padding-top: 2px">
          <v-btn icon="mdi-pencil-outline" variant="tonal" color="primary" size="small" @click="pessoaFormOpen = true" />
          <v-btn icon="mdi-delete-outline" variant="tonal" color="error" size="small" style="margin-left: 12px" @click="confirmDeleteOpen = true" />
        </div>
      </div>
    </div>

    <!-- Totais -->
    <v-card v-if="totais" rounded="xl" class="stat-card mb-4">
      <v-card-text class="pa-4">
        <p class="section-title mb-3 text-center">Totais</p>

        <!-- Entradas -->
        <p class="text-caption font-weight-bold mb-2" style="color: #4CAF7D; letter-spacing: 0.05em">
          <v-icon size="12" color="#4CAF7D">mdi-arrow-down-circle</v-icon> Entradas
        </p>
        <v-row dense class="mb-3">
          <v-col cols="4" class="text-center">
            <div class="icon-wrap icon-primary mx-auto mb-1">
              <v-icon color="primary" size="18">mdi-hanger</v-icon>
            </div>
            <div class="text-h5 font-weight-bold" style="color: #4CAF7D">{{ totais.entrada_roupas }}</div>
            <div class="text-caption text-medium-emphasis">Roupas</div>
          </v-col>
          <v-col cols="4" class="text-center">
            <div class="icon-wrap icon-calcados mx-auto mb-1">
              <v-icon color="pink" size="18">mdi-shoe-formal</v-icon>
            </div>
            <div class="text-h5 font-weight-bold" style="color: #4CAF7D">{{ totais.entrada_calcados }}</div>
            <div class="text-caption text-medium-emphasis">Calçados (Pares)</div>
          </v-col>
          <v-col cols="4" class="text-center">
            <div class="icon-wrap icon-warning mx-auto mb-1">
              <v-icon color="warning" size="18">mdi-star</v-icon>
            </div>
            <div class="text-h5 font-weight-bold" style="color: #4CAF7D">{{ totais.entrada_acessorios }}</div>
            <div class="text-caption text-medium-emphasis">Acessórios</div>
          </v-col>
        </v-row>

        <v-divider style="opacity: 0.15; margin-bottom: 12px" />

        <!-- Saídas -->
        <p class="text-caption font-weight-bold mb-2" style="color: #FF5252; letter-spacing: 0.05em">
          <v-icon size="12" color="#FF5252">mdi-arrow-up-circle</v-icon> Saídas
        </p>
        <v-row dense>
          <v-col cols="4" class="text-center">
            <div class="icon-wrap icon-primary mx-auto mb-1">
              <v-icon color="primary" size="18">mdi-hanger</v-icon>
            </div>
            <div class="text-h5 font-weight-bold" style="color: #FF5252">{{ totais.saida_roupas }}</div>
            <div class="text-caption text-medium-emphasis">Roupas</div>
          </v-col>
          <v-col cols="4" class="text-center">
            <div class="icon-wrap icon-calcados mx-auto mb-1">
              <v-icon color="pink" size="18">mdi-shoe-formal</v-icon>
            </div>
            <div class="text-h5 font-weight-bold" style="color: #FF5252">{{ totais.saida_calcados }}</div>
            <div class="text-caption text-medium-emphasis">Calçados (Pares)</div>
          </v-col>
          <v-col cols="4" class="text-center">
            <div class="icon-wrap icon-warning mx-auto mb-1">
              <v-icon color="warning" size="18">mdi-star</v-icon>
            </div>
            <div class="text-h5 font-weight-bold" style="color: #FF5252">{{ totais.saida_acessorios }}</div>
            <div class="text-caption text-medium-emphasis">Acessórios</div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Histórico -->
    <p class="section-title mb-2 text-center">Histórico</p>

    <v-card v-if="movimentos.length === 0" rounded="xl" class="stat-card pa-8 text-center">
      <v-icon size="48" color="grey" class="mb-2">mdi-inbox-outline</v-icon>
      <p class="text-body-2 text-medium-emphasis">Nenhuma movimentação registrada</p>
    </v-card>

    <template v-else>
      <div
        v-for="(mov, i) in movimentos"
        :key="mov.id"
        class="mov-row rounded-xl"
        :class="{ 'mb-3': i < movimentos.length - 1 }"
        :style="{
          border: mov.tipo === 'entrada' ? '1.5px solid rgba(76,175,125,0.4)' : '1.5px solid rgba(255,82,82,0.4)',
          background: mov.tipo === 'entrada' ? 'rgba(48,80,57,0.3)' : 'rgba(120,20,20,0.3)'
        }"
      >
        <!-- Topo -->
        <div style="display: flex; align-items: center; gap: 10px; padding: 12px 12px 8px; flex-wrap: nowrap">
          <v-avatar :color="mov.tipo === 'entrada' ? 'success' : 'error'" size="36" rounded="lg" style="flex-shrink: 0">
            <v-icon color="white" size="18">
              {{ mov.tipo === 'entrada' ? 'mdi-arrow-down-circle' : 'mdi-arrow-up-circle' }}
            </v-icon>
          </v-avatar>
          <span class="text-body-2 font-weight-bold" :style="{ color: mov.tipo === 'entrada' ? '#4CAF7D' : '#FF5252', flexShrink: 0 }">
            {{ mov.tipo === 'entrada' ? 'Entrada' : 'Saída' }}
          </span>
          <span style="flex: 1" />
          <v-chip color="orange" variant="tonal" size="x-small" rounded="lg" style="flex-shrink: 0; white-space: nowrap">
            {{ formatDate(mov.data_movimentacao) }}
          </v-chip>
        </div>

        <v-divider style="opacity: 0.15" />

        <!-- Rodapé -->
        <div class="d-flex align-center px-3 py-2" style="gap: 6px; flex-wrap: wrap">
          <div v-if="mov.qtd_roupas > 0" class="breakdown-chip">
            <v-icon size="10">mdi-hanger</v-icon> {{ mov.qtd_roupas }} Roupas
          </div>
          <div v-if="mov.qtd_calcados > 0" class="breakdown-chip">
            <v-icon size="10">mdi-shoe-formal</v-icon> {{ mov.qtd_calcados }} Calçados (Pares)
          </div>
          <div v-if="mov.qtd_acessorios > 0" class="breakdown-chip">
            <v-icon size="10">mdi-star</v-icon> {{ mov.qtd_acessorios }} Acessórios
          </div>
          <span style="flex: 1" />
          <v-btn icon="mdi-delete-outline" variant="text" color="error" size="x-small" @click.stop="openConfirmDeleteMov(mov.id)" />
        </div>

        <div v-if="mov.observacoes" class="px-3 pb-3">
          <span class="text-caption text-medium-emphasis font-italic">"{{ mov.observacoes }}"</span>
        </div>
      </div>
    </template>

    <!-- Dialogs -->
    <PessoaFormDialog
      v-model="pessoaFormOpen"
      :pessoa="pessoa"
      @saved="onPessoaAtualizada"
    />
    <MovimentacaoFormDialog
      v-model="movFormOpen"
      :pessoa-id="pessoaId"
      @saved="onMovSalva"
    />
    <ConfirmDialog
      v-model="confirmDeleteOpen"
      title="Excluir Pessoa"
      message="Tem certeza? Todos os dados e histórico desta pessoa serão excluídos permanentemente."
      :confirm-action="deletePessoa"
    />
    <ConfirmDialog
      v-model="confirmDeleteMovOpen"
      title="Excluir Movimentação"
      message="Tem certeza que deseja excluir esta movimentação?"
      :confirm-action="deleteMovimentacao"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { pessoasApi, type Pessoa } from '@/api/pessoas.api'
import { roupasApi, type Movimentacao, type TotalPessoa } from '@/api/roupas.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import MovimentacaoFormDialog from '@/components/MovimentacaoFormDialog.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const props = defineProps<{ pessoaId?: string }>()
const emit = defineEmits<{ deleted: [] }>()

const route = useRoute()
const router = useRouter()
const snackbar = useSnackbarStore()

const pessoaId = computed(() => props.pessoaId || (route.params.id as string))

const loading = ref(true)
const error = ref(false)
const pessoa = ref<Pessoa | null>(null)
const movimentos = ref<Movimentacao[]>([])
const totais = ref<TotalPessoa | null>(null)

const pessoaFormOpen = ref(false)
const movFormOpen = ref(false)
const confirmDeleteOpen = ref(false)
const confirmDeleteMovOpen = ref(false)
const pendingDeleteMovId = ref<string | null>(null)

function initials(nome: string) {
  return nome.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function openConfirmDeleteMov(id: string) {
  pendingDeleteMovId.value = id
  confirmDeleteMovOpen.value = true
}

async function loadData() {
  error.value = false
  try {
    const [pessoaRes, movsRes, totaisRes] = await Promise.all([
      pessoasApi.get(pessoaId.value),
      roupasApi.listByPessoa(pessoaId.value),
      roupasApi.totalByPessoa(pessoaId.value),
    ])
    pessoa.value = pessoaRes.data
    movimentos.value = movsRes.data
    totais.value = totaisRes.data
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

async function deletePessoa() {
  await pessoasApi.remove(pessoaId.value)
  snackbar.notify('Pessoa excluída com sucesso')
  if (props.pessoaId) {
    emit('deleted')
  } else {
    router.push('/pessoas')
  }
}

async function deleteMovimentacao() {
  if (!pendingDeleteMovId.value) return
  await roupasApi.remove(pendingDeleteMovId.value)
  pendingDeleteMovId.value = null
  snackbar.notify('Movimentação excluída')
  await loadData()
}

function onPessoaAtualizada() {
  snackbar.notify('Pessoa atualizada com sucesso!')
  loadData()
}

function onMovSalva() {
  snackbar.notify('Movimentação registrada!')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.stat-card {
  background-color: #47535F !important;
  border: 2px solid #3E7DCA !important;
}

.icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-primary {
  background: rgba(62, 125, 202, 0.25);
}

.icon-calcados {
  background: rgba(236, 72, 153, 0.18);
}

.icon-warning {
  background: rgba(255, 179, 0, 0.18);
}

.mov-row {
  transition: background 0.15s ease;
}

.breakdown-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.6);
  background: rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 3px 12px;
  margin-right: 6px;
  margin-bottom: 4px;
}

.section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.45);
}
</style>
