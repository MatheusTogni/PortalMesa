<script setup>
import { ref, onMounted } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Message from 'primevue/message'
import { financeiroApi } from '@/api/financeiro.api'
import { formatDate, formatDateTime } from '@/utils/date'
import { formatCurrency } from '@/utils/currency'
import { useNotify } from '@/composables/useNotify'
import IconButton from '@/components/IconButton.vue'
import EmptyState from '@/components/EmptyState.vue'
import LancamentoManualFormDialog from '@/components/LancamentoManualFormDialog.vue'
import { labelConta, textoLongo } from '@/utils/filtros-financeiro'

const { notify } = useNotify()
const confirm = useConfirm()

const contas = ref([])
const manuais = ref([])
const loadingManuais = ref(false)
const manualOpen = ref(false)
const manualEditando = ref(null)

async function loadContas() {
  try {
    const { data } = await financeiroApi.contas()
    contas.value = data
  } catch {
    contas.value = []
  }
}

async function loadManuais() {
  loadingManuais.value = true
  try {
    const { data } = await financeiroApi.manuais()
    manuais.value = data
  } catch {
    notify('Erro ao carregar os lançamentos manuais', 'error')
  } finally {
    loadingManuais.value = false
  }
}

function novoManual() {
  manualEditando.value = null
  manualOpen.value = true
}

function editarManual(lancamento) {
  manualEditando.value = lancamento
  manualOpen.value = true
}

function onManualSalvo() {
  notify(manualEditando.value ? 'Lançamento atualizado!' : 'Lançamento registrado!')
  loadManuais()
}

function confirmarExclusaoManual(l) {
  const notas = l.qtd_notas ? ` Os ${l.qtd_notas} arquivo(s) da nota fiscal também serão apagados.` : ''
  confirm.require({
    message: `Excluir o lançamento "${l.descricao}" de ${formatCurrency(l.valor)} em ${formatDate(l.data)}?${notas}`,
    header: 'Excluir lançamento',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await financeiroApi.excluirManual(l.id)
        notify('Lançamento excluído')
        await loadManuais()
      } catch (err) {
        erro(err, 'Erro ao excluir o lançamento')
      }
    },
  })
}

const inputArquivo = ref(null)
const arquivo = ref(null)
const previa = ref(null)
const lendo = ref(false)
const importando = ref(false)

const loading = ref(false)
const importacoes = ref([])

function erro(err, padrao) {
  notify(err?.response?.data?.message ?? padrao, 'error')
}

async function loadImportacoes() {
  loading.value = true
  try {
    const { data } = await financeiroApi.importacoes()
    importacoes.value = data
  } catch {
    notify('Erro ao carregar as importações', 'error')
  } finally {
    loading.value = false
  }
}

async function onArquivoSelecionado(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  arquivo.value = file
  previa.value = null
  lendo.value = true
  try {
    const { data } = await financeiroApi.previa(file)
    previa.value = data
  } catch (err) {
    arquivo.value = null
    erro(err, 'Erro ao ler o arquivo')
  } finally {
    lendo.value = false
  }
}

function cancelar() {
  arquivo.value = null
  previa.value = null
}

async function confirmarImportacao() {
  importando.value = true
  try {
    const { data } = await financeiroApi.importar(arquivo.value)
    const repetidos = data.repetidos ? `, ${data.repetidos} já existiam` : ''
    notify(`${data.novos} lançamento${data.novos !== 1 ? 's' : ''} importado${data.novos !== 1 ? 's' : ''}${repetidos}`)
    cancelar()
    await Promise.all([loadImportacoes(), loadContas()])
  } catch (err) {
    erro(err, 'Erro ao importar o arquivo')
  } finally {
    importando.value = false
  }
}

function confirmarExclusao(imp) {
  confirm.require({
    message: `Excluir a importação de "${imp.arquivo_nome}"? Os ${imp.qtd_novos} lançamentos que ela trouxe também serão apagados, com as notas fiscais anexadas a eles.`,
    header: 'Excluir importação',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: () => excluir(imp),
  })
}

async function excluir(imp) {
  try {
    await financeiroApi.excluirImportacao(imp.id)
    notify('Importação excluída')
    await loadImportacoes()
  } catch (err) {
    erro(err, 'Erro ao excluir a importação')
  }
}

onMounted(() => {
  loadImportacoes()
  loadManuais()
  loadContas()
})
</script>

<template>
  <div class="importar-page">
    <div class="cards-topo">
      <div class="card" :class="{ expandido: previa }">
        <div class="card-head">
          <div>
            <h2 class="card-title">Importar extrato</h2>
            <p class="card-sub">
              Baixe o extrato no internet banking da Sicoob em <strong>OFX (Money 2000 em diante)</strong>, sem marcar
              as opções extras. Lançamentos do dia de hoje ficam para a próxima importação.
            </p>
          </div>
          <Button
            v-if="!previa"
            label="Selecionar arquivo OFX"
            icon="pi pi-upload"
            :loading="lendo"
            @click="inputArquivo?.click()"
          />
          <input ref="inputArquivo" type="file" accept=".ofx" hidden @change="onArquivoSelecionado" />
        </div>
  
        <template v-if="previa">
          <div class="section-divider" />
          <p class="previa-arquivo"><i class="pi pi-file" /> {{ arquivo?.name }}</p>
  
          <div class="previa-grid">
            <div class="previa-item">
              <span class="previa-label">Conta</span>
              <span class="previa-valor">Ag. {{ previa.agencia }} · C/C {{ previa.conta }}</span>
            </div>
            <div class="previa-item">
              <span class="previa-label">Período a importar</span>
              <span class="previa-valor">
                <template v-if="previa.data_inicio">{{ formatDate(previa.data_inicio) }} a {{ formatDate(previa.data_fim) }}</template>
                <template v-else>—</template>
              </span>
            </div>
            <div class="previa-item">
              <span class="previa-label">Lançamentos novos</span>
              <span class="previa-valor destaque">{{ previa.novos }}</span>
            </div>
            <div class="previa-item">
              <span class="previa-label">Já importados antes</span>
              <span class="previa-valor">{{ previa.repetidos }}</span>
            </div>
            <div class="previa-item">
              <span class="previa-label">Entradas (novos)</span>
              <span class="previa-valor entrada">{{ formatCurrency(previa.entradas) }}</span>
            </div>
            <div class="previa-item">
              <span class="previa-label">Saídas (novos)</span>
              <span class="previa-valor saida">{{ formatCurrency(previa.saidas) }}</span>
            </div>
            <div v-if="previa.saldo !== null" class="previa-item">
              <span class="previa-label">Saldo no banco em {{ formatDate(previa.saldo_data) }}</span>
              <span class="previa-valor">{{ formatCurrency(previa.saldo) }}</span>
            </div>
          </div>
  
          <Message v-if="previa.ignorados_hoje" severity="info" class="mt-3">
            {{ previa.ignorados_hoje }} lançamento{{ previa.ignorados_hoje !== 1 ? 's' : '' }} de hoje
            {{ previa.ignorados_hoje !== 1 ? 'ficarão' : 'ficará' }} para a próxima importação.
          </Message>
          <Message v-if="!previa.novos" severity="warn" class="mt-3">
            Nenhum lançamento novo neste arquivo: tudo já foi importado.
          </Message>
  
          <div class="previa-acoes">
            <Button label="Cancelar" severity="danger" :disabled="importando" @click="cancelar" />
            <Button
              label="Confirmar importação"
              icon="pi pi-check"
              severity="success"
              :loading="importando"
              :disabled="!previa.novos"
              @click="confirmarImportacao"
            />
          </div>
        </template>
      </div>
  
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Lançamento manual</h2>
            <p class="card-sub">
              Para o que foi pago ou recebido <strong>em dinheiro</strong> (ou qualquer movimento que não vem no
              extrato). Aparece junto com os do banco na tela de Lançamentos.
            </p>
          </div>
          <Button label="Novo lançamento" icon="pi pi-plus" severity="success" @click="novoManual" />
        </div>
      </div>
    </div>

    <div class="section-header">
      <h2 class="section-title">Lançamentos manuais</h2>
      <span class="section-count">{{ manuais.length }}</span>
    </div>

    <DataTable v-if="manuais.length" :value="manuais" dataKey="id" :paginator="manuais.length > 20" :rows="20">
      <Column header="Data">
        <template #body="{ data }">{{ formatDate(data.data) }}</template>
      </Column>
      <Column field="descricao" header="Descrição">
        <template #body="{ data }"><span v-tooltip.top="{ value: textoLongo(data.descricao), showDelay: 300 }" class="linha-unica">{{ data.descricao }}</span></template>
      </Column>
      <Column header="Observação">
        <template #body="{ data }"><span v-tooltip.top="{ value: textoLongo(data.historico), showDelay: 300 }" class="linha-unica observacao">{{ data.historico ?? '—' }}</span></template>
      </Column>
      <Column header="Onde">
        <template #body="{ data }">{{ labelConta(data) }}</template>
      </Column>
      <Column header="Valor" class="col-valor" headerClass="col-valor">
        <template #body="{ data }">
          <span class="valor" :class="data.valor < 0 ? 'saida' : 'entrada'">{{ formatCurrency(data.valor) }}</span>
        </template>
      </Column>
      <Column header="Por">
        <template #body="{ data }">{{ data.usuario_nome ?? '—' }}</template>
      </Column>
      <Column header="Ações" class="col-acoes">
        <template #body="{ data }">
          <div class="acoes-linha">
            <IconButton tipo="grava" icon="pi pi-pencil" aria-label="Editar lançamento" @click="editarManual(data)" />
            <IconButton tipo="exclui" icon="pi pi-trash" aria-label="Excluir lançamento" @click="confirmarExclusaoManual(data)" />
          </div>
        </template>
      </Column>
    </DataTable>
    <EmptyState v-else :loading="loadingManuais" icon="pi pi-money-bill" message="Nenhum lançamento manual ainda" />

    <div class="section-header">
      <h2 class="section-title">Importações feitas</h2>
      <span class="section-count">{{ importacoes.length }}</span>
    </div>

    <DataTable
      v-if="importacoes.length"
      :value="importacoes"
      dataKey="id"
      :paginator="importacoes.length > 20"
      :rows="20"
    >
      <Column header="Importado em">
        <template #body="{ data }">{{ formatDateTime(data.created_at) }}</template>
      </Column>
      <Column field="arquivo_nome" header="Arquivo" />
      <Column header="Conta">
        <template #body="{ data }">Ag. {{ data.agencia }} · {{ data.conta }}</template>
      </Column>
      <Column header="Período">
        <template #body="{ data }">{{ formatDate(data.data_inicio) }} a {{ formatDate(data.data_fim) }}</template>
      </Column>
      <Column field="qtd_novos" header="Novos" />
      <Column field="qtd_repetidos" header="Repetidos" />
      <Column header="Por">
        <template #body="{ data }">{{ data.usuario_nome ?? '—' }}</template>
      </Column>
      <Column header="Ações">
        <template #body="{ data }">
          <IconButton tipo="exclui" icon="pi pi-trash" aria-label="Excluir importação" @click="confirmarExclusao(data)" />
        </template>
      </Column>
    </DataTable>
    <EmptyState v-else :loading="loading" icon="pi pi-upload" message="Nenhum extrato importado ainda" />

    <LancamentoManualFormDialog v-model="manualOpen" :lancamento="manualEditando" :contas="contas" @saved="onManualSalvo" />
  </div>
</template>

<style scoped>
.importar-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
}

.cards-topo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.card.expandido {
  grid-column: 1 / -1;
}

.linha-unica {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  overflow: hidden;
}

.observacao {
  font-size: 13px;
  color: var(--p-text-muted-color);
}

.valor {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.valor.entrada {
  color: var(--p-green-600);
}

.valor.saida {
  color: var(--p-red-600);
}

:deep(.col-valor) {
  text-align: right;
  white-space: nowrap;
}

:deep(.col-valor .p-datatable-column-header-content) {
  justify-content: flex-end;
}

:deep(.col-acoes) {
  width: 1%;
  white-space: nowrap;
}

.acoes-linha {
  display: flex;
  gap: 4px;
}

@media (max-width: 900px) {
  .cards-topo {
    grid-template-columns: 1fr;
  }
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px;
  min-width: 0;
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.card-title {
  margin: 0 0 6px;
  font-size: 19px;
  font-weight: 700;
}

.card-sub {
  margin: 0;
  max-width: 640px;
  color: var(--p-text-muted-color);
  font-size: 14px;
}

.section-divider {
  height: 1px;
  background: var(--border);
  margin: 18px 0;
}

.previa-arquivo {
  margin: 0 0 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  word-break: break-all;
}

.previa-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 14px;
}

.previa-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.previa-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--p-text-muted-color);
}

.previa-valor {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-h);
  font-variant-numeric: tabular-nums;
}

.previa-valor.destaque {
  font-size: 22px;
  color: var(--brand);
}

.previa-valor.entrada {
  color: var(--p-green-600);
}

.previa-valor.saida {
  color: var(--p-red-600);
}

.mt-3 {
  margin-top: 14px;
}

.previa-acoes {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 18px;
  flex-wrap: wrap;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: -6px;
}

.section-title {
  font-size: 19px;
  font-weight: 700;
}

.section-count {
  font-size: 15px;
  color: var(--p-text-muted-color);
  background: var(--p-content-hover-background);
  border-radius: 20px;
  padding: 4px 12px;
}
</style>
