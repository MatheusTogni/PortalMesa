<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import { pessoasApi } from '@/api/pessoas.api'
import { roupasApi } from '@/api/roupas.api'
import { useNotify } from '@/composables/useNotify'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import MovimentacaoFormDialog from '@/components/MovimentacaoFormDialog.vue'
import { formatDate } from '@/utils/date'
import { formatCurrency } from '@/utils/currency'

const props = defineProps({ pessoaId: String })
const emit = defineEmits(['deleted'])

const route = useRoute()
const router = useRouter()
const { notify } = useNotify()
const confirm = useConfirm()

const pessoaId = computed(() => props.pessoaId || route.params.id)

const loading = ref(true)
const error = ref(false)
const pessoa = ref(null)
const movimentos = ref([])
const totais = ref(null)

const pessoaFormOpen = ref(false)
const movFormOpen = ref(false)
const movEditando = ref(null)

function openEditMov(mov) {
  movEditando.value = mov
  movFormOpen.value = true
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
  notify('Pessoa excluída com sucesso')
  if (props.pessoaId) {
    emit('deleted')
  } else {
    router.push('/roupas/pessoas')
  }
}

function confirmDeletePessoa() {
  confirm.require({
    message: 'Tem certeza? Todos os dados e histórico desta pessoa serão excluídos permanentemente.',
    header: 'Excluir Pessoa',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: deletePessoa,
  })
}

async function deleteMovimentacao(id) {
  await roupasApi.remove(id)
  notify('Movimentação excluída')
  await loadData()
}

function confirmDeleteMov(id) {
  confirm.require({
    message: 'Tem certeza que deseja excluir esta movimentação?',
    header: 'Excluir Movimentação',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: () => deleteMovimentacao(id),
  })
}

function onPessoaAtualizada() {
  notify('Pessoa atualizada com sucesso!')
  loadData()
}

function onMovSalva() {
  notify('Movimentação registrada!')
  loadData()
}

onMounted(loadData)
</script>

<template>
  <div v-if="loading" class="state-center">
    <i class="pi pi-spin pi-spinner" style="font-size: 2.5rem" />
  </div>

  <div v-else-if="error" class="state-center">
    <i class="pi pi-exclamation-circle" style="font-size: 3rem; color: var(--p-red-400)" />
    <p>Pessoa não encontrada</p>
    <Button label="Voltar" icon="pi pi-arrow-left" severity="secondary" class="btn-soft" @click="router.push('/roupas/pessoas')" />
  </div>

  <div v-else-if="pessoa" class="detalhe-page">
    <div class="header-card">
      <div class="header-info">
        <h2 class="pessoa-nome">{{ pessoa.nome }}</h2>
        <div v-if="pessoa.telefone" class="header-detail"><i class="pi pi-phone" /> {{ pessoa.telefone }}</div>
        <div v-if="pessoa.bairro" class="header-detail"><i class="pi pi-map-marker" /> {{ pessoa.bairro }}</div>
        <div v-if="pessoa.endereco" class="header-detail"><i class="pi pi-home" /> {{ pessoa.endereco }}</div>
        <div class="header-detail"><i class="pi pi-user" /> {{ pessoa.qtd_filhos ?? 0 }} {{ (pessoa.qtd_filhos ?? 0) === 1 ? 'filho' : 'filhos' }} em casa</div>
      </div>
      <div class="header-actions">
        <Button label="Editar" icon="pi pi-pencil" severity="success" class="btn-soft" @click="pessoaFormOpen = true" />
        <Button label="Excluir" icon="pi pi-trash" severity="danger" class="btn-soft" @click="confirmDeletePessoa" />
      </div>
    </div>

    <div v-if="totais" class="totals-card">
      <p class="section-title">Total de Doações</p>
      <div class="totals-row">
        <div class="total-item">
          <div class="total-icon"><i class="pi pi-shopping-bag" /></div>
          <div class="total-value">{{ totais.doado_roupas }}</div>
          <div class="total-label">Roupas</div>
        </div>
        <div class="total-item">
          <div class="total-icon"><i class="pi pi-box" /></div>
          <div class="total-value">{{ totais.doado_calcados }}</div>
          <div class="total-label">Calçados (Pares)</div>
        </div>
        <div class="total-item">
          <div class="total-icon"><i class="pi pi-star" /></div>
          <div class="total-value">{{ totais.doado_acessorios }}</div>
          <div class="total-label">Acessórios</div>
        </div>
      </div>
    </div>

    <p class="section-title mb-2">Histórico</p>

    <div v-if="movimentos.length === 0" class="state-card">
      <i class="pi pi-inbox" style="font-size: 3rem; opacity: 0.3" />
      <p>Nenhuma movimentação registrada</p>
    </div>

    <div v-else class="mov-list">
      <div v-for="mov in movimentos" :key="mov.id" class="mov-row">
        <div class="mov-row-header">
          <span class="mov-tag">{{ mov.tipo === 'venda' ? 'Venda' : 'Doação' }}</span>
          <span v-if="mov.valor != null" class="mov-valor">{{ formatCurrency(mov.valor) }}</span>
          <span class="flex-spacer" />
          <span class="mov-date">{{ formatDate(mov.data_movimentacao) }}</span>
        </div>
        <div class="mov-row-footer">
          <span v-if="mov.qtd_roupas > 0" class="breakdown-chip"><i class="pi pi-shopping-bag" /> {{ mov.qtd_roupas }} Roupas</span>
          <span v-if="mov.qtd_calcados > 0" class="breakdown-chip"><i class="pi pi-box" /> {{ mov.qtd_calcados }} Calçados (Pares)</span>
          <span v-if="mov.qtd_acessorios > 0" class="breakdown-chip"><i class="pi pi-star" /> {{ mov.qtd_acessorios }} Acessórios</span>
        </div>
        <div class="mov-row-actions">
          <Button label="Editar" icon="pi pi-pencil" severity="success" class="btn-soft" @click.stop="openEditMov(mov)" />
          <Button label="Excluir" icon="pi pi-trash" severity="danger" class="btn-soft" @click.stop="confirmDeleteMov(mov.id)" />
        </div>
        <div v-if="mov.observacoes" class="mov-obs">"{{ mov.observacoes }}"</div>
      </div>
    </div>

    <PessoaFormDialog v-model="pessoaFormOpen" :pessoa="pessoa" @saved="onPessoaAtualizada" />
    <MovimentacaoFormDialog v-model="movFormOpen" :pessoa-id="pessoaId" :movimentacao="movEditando" @saved="onMovSalva" />
  </div>
</template>

<style scoped>
.state-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 80px 0;
}

.detalhe-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 700px;
  margin: 0 auto;
}

.header-card,
.totals-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 16px;
  padding: 20px;
}

.header-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.pessoa-nome {
  font-family: var(--font-heading);
  font-size: 22px;
  font-weight: 800;
  color: var(--text-h);
  margin: 0 0 8px;
  overflow-wrap: anywhere;
}

.header-info {
  min-width: 0;
}

.header-detail {
  font-size: 16px;
  color: var(--p-text-muted-color);
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
  flex-wrap: wrap;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--p-text-muted-color);
  text-align: center;
  margin-bottom: 12px;
}

.totals-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.total-item {
  text-align: center;
}

.total-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: var(--p-content-hover-background);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 6px;
}

.total-value {
  font-size: 24px;
  font-weight: 800;
  color: var(--brand-dark);
}

.total-label {
  font-size: 16px;
  color: var(--p-text-muted-color);
}

.state-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 16px;
  padding: 40px 24px;
  text-align: center;
}

.mov-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mov-row {
  border: 1px solid var(--p-content-border-color);
  background: var(--p-content-background);
  border-radius: 14px;
  overflow: hidden;
}

.mov-row-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px 10px;
}

.mov-tag {
  font-size: 16px;
  font-weight: 700;
  color: var(--p-text-color);
}

.mov-valor {
  font-size: 16px;
  color: var(--p-text-muted-color);
}

.flex-spacer {
  flex: 1;
}

.mov-date {
  font-size: 16px;
  color: var(--p-text-muted-color);
}

.mov-row-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 8px 16px;
  border-top: 1px solid var(--border);
}

.breakdown-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 16px;
  font-weight: 600;
  color: var(--p-text-muted-color);
  background: var(--p-content-hover-background);
  border-radius: 8px;
  padding: 4px 12px;
}

.mov-row-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  padding: 10px 16px;
  border-top: 1px solid var(--border);
}

.mov-obs {
  font-size: 16px;
  font-style: italic;
  color: var(--p-text-muted-color);
  padding: 0 16px 14px;
}

@media (max-width: 640px) {
  .header-card {
    flex-direction: column;
    align-items: stretch;
  }

  .header-actions,
  .mov-row-actions {
    flex-wrap: nowrap;
  }

  .header-actions > :deep(.p-button),
  .mov-row-actions > :deep(.p-button) {
    flex: 1;
  }
}
</style>
