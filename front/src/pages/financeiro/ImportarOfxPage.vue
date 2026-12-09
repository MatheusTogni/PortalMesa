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

const { notify } = useNotify()
const confirm = useConfirm()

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
    await loadImportacoes()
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

onMounted(loadImportacoes)
</script>

<template>
  <div class="importar-page">
    <div class="card">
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
  </div>
</template>

<style scoped>
.importar-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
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
