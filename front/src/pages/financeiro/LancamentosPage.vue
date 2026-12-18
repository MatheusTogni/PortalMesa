<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import SelectButton from 'primevue/selectbutton'
import Select from 'primevue/select'
import Skeleton from 'primevue/skeleton'
import ProgressBar from 'primevue/progressbar'
import Paginator from 'primevue/paginator'
import Chip from 'primevue/chip'
import { financeiroApi } from '@/api/financeiro.api'
import {
  filtrosExtrasVazios,
  contarExtras,
  labelValorComSinal,
  labelFaixa,
  opcoesDeConta,
  TODAS_CONTAS,
  textoLongo,
} from '@/utils/filtros-financeiro'
import FiltrosLancamentosDialog from '@/components/FiltrosLancamentosDialog.vue'
import { exportarLancamentosExcel } from '@/utils/exportar-lancamentos'
import { formatDate } from '@/utils/date'
import { formatCurrency } from '@/utils/currency'
import { calcularPeriodo } from '@/utils/periodo'
import { useNotify } from '@/composables/useNotify'
import { useAuthStore } from '@/stores/auth.store'
import { useDebounce } from '@/composables/useDebounce'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import FiltroPeriodoFinanceiroDialog from '@/components/FiltroPeriodoFinanceiroDialog.vue'
import NotaLancamentoBotao from '@/components/NotaLancamentoBotao.vue'
import { useTelaEstreita } from '@/composables/useTelaEstreita'
import NotaFiscalDialog from '@/components/NotaFiscalDialog.vue'

const TAMANHO_MAX_NOTA = 10 * 1024 * 1024

const CHAVE_FILTROS = 'financeiro.filtros'
const PERIODO_PADRAO = 'mes_atual'

const { notify } = useNotify()
const auth = useAuthStore()
// Usuário "financeiro_leitura" só consulta: não anexa nem exclui nota fiscal.
const podeEditar = computed(() => auth.hasModulo('admin'))
const telaEstreita = useTelaEstreita()

function lerFiltrosSalvos() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_FILTROS) ?? 'null')
    if (!salvo) return null
    const p = salvo.periodo
    const periodo = ['todos', 'mes_atual', 'mes_anterior'].includes(p?.opcao) ? calcularPeriodo(p.opcao) : p?.label ? p : null
    const extras = { ...filtrosExtrasVazios(), ...salvo.extras }
    if (salvo.contaId && salvo.contaId !== TODAS_CONTAS && extras.conta === TODAS_CONTAS) extras.conta = salvo.contaId
    if (extras.conta === 'dinheiro') extras.conta = 'manual'
    return { ...salvo, periodo, extras }
  } catch {
    return null
  }
}

const salvo = lerFiltrosSalvos()

const periodo = ref(salvo?.periodo ?? calcularPeriodo(PERIODO_PADRAO))
const periodoOpen = ref(false)
const tipo = ref(salvo?.tipo ?? 'todos')
const extras = ref(salvo?.extras ?? filtrosExtrasVazios())
const extrasOpen = ref(false)
const search = ref('')

watch(
  [periodo, tipo, extras],
  () => {
    localStorage.setItem(
      CHAVE_FILTROS,
      JSON.stringify({ periodo: periodo.value, tipo: tipo.value, extras: extras.value }),
    )
  },
  { deep: true },
)

const tipos = [
  { label: 'Todos', value: 'todos' },
  { label: 'Entradas', value: 'entrada' },
  { label: 'Saídas', value: 'saida' },
]

const contas = ref([])
const opcoesConta = computed(() => opcoesDeConta(contas.value))

const loading = ref(false)
const carregou = ref(false)
const lancamentos = ref([])
const resumo = ref({ entradas: 0, saidas: 0, saldo: 0, quantidade: 0 })

const qtdExtras = computed(() => contarExtras(extras.value))

const chips = computed(() => {
  const lista = []
  const e = extras.value
  if (tipo.value !== 'todos') {
    lista.push({ key: 'tipo', label: tipo.value === 'entrada' ? 'Só entradas' : 'Só saídas', remover: () => (tipo.value = 'todos') })
  }
  if (e.conta !== TODAS_CONTAS) {
    const conta = opcoesConta.value.find((o) => o.value === e.conta)
    lista.push({ key: 'conta', label: conta?.label ?? 'Conta', remover: () => (e.conta = TODAS_CONTAS) })
  }
  if (e.nota) {
    lista.push({ key: 'nota', label: e.nota === 'com' ? 'Com nota' : 'Sem nota', remover: () => (e.nota = null) })
  }
  if (e.documento?.trim()) {
    lista.push({ key: 'documento', label: `Documento: ${e.documento.trim()}`, remover: () => (e.documento = '') })
  }
  if (e.valorMin != null || e.valorMax != null) {
    lista.push({ key: 'faixa', label: labelFaixa(e), remover: () => Object.assign(e, { valorMin: null, valorMax: null }) })
  }
  e.excluirValores.forEach((v) => {
    lista.push({
      key: `v${v}`,
      label: `Sem ${labelValorComSinal(v)}`,
      classe: v < 0 ? 'chip-saida' : 'chip-entrada',
      remover: () => e.excluirValores.splice(e.excluirValores.indexOf(v), 1),
    })
  })
  e.excluirTextos.forEach((t) => {
    lista.push({ key: `t${t}`, label: `Sem "${t}"`, remover: () => e.excluirTextos.splice(e.excluirTextos.indexOf(t), 1) })
  })
  if (search.value.trim()) {
    lista.push({ key: 'busca', label: `Busca: ${search.value.trim()}`, remover: () => (search.value = '') })
  }
  return lista
})

const temFiltroAlemDoPeriodo = computed(() => chips.value.length > 0)

function removerChip(chip) {
  chip.remover()
  if (chip.key !== 'busca' && chip.key !== 'tipo') loadData()
}

function limparFiltros() {
  periodo.value = calcularPeriodo(PERIODO_PADRAO)
  tipo.value = 'todos'
  extras.value = filtrosExtrasVazios()
  search.value = ''
  loadData()
}

function aplicarExtras(novos) {
  extras.value = novos
  loadData()
}

const mensagemVazia = computed(() =>
  temFiltroAlemDoPeriodo.value ? 'Nenhum lançamento encontrado com esses filtros' : 'Nenhum lançamento neste período',
)

const linhasEsqueleto = Array.from({ length: 8 }, (_, i) => ({ id: i }))

const exportando = ref(false)

async function exportarExcel() {
  exportando.value = true
  try {
    const sufixo = periodo.value.inicio ? `${periodo.value.inicio}_a_${periodo.value.fim}` : 'todo-periodo'
    await exportarLancamentosExcel({
      lancamentos: lancamentos.value,
      resumo: resumo.value,
      filtros: [`Período: ${periodo.value.label}`, ...chips.value.map((c) => c.label)],
      nomeArquivo: `lancamentos_${sufixo}.xlsx`,
    })
  } catch {
    notify('Erro ao gerar o Excel', 'error')
  } finally {
    exportando.value = false
  }
}

const opcoesPorPagina = [5, 10, 25, 50, 0].map((v) => ({ label: v ? String(v) : 'Todos', value: v }))
const porPagina = ref(25)
const primeiro = ref(0)
const linhasPorPagina = computed(() => porPagina.value || Math.max(lancamentos.value.length, 1))
const lancamentosDaPagina = computed(() => lancamentos.value.slice(primeiro.value, primeiro.value + linhasPorPagina.value))
watch([porPagina, lancamentos], () => {
  primeiro.value = 0
})

const kpis = computed(() => [
  { label: 'Entradas', valor: formatCurrency(resumo.value.entradas), icon: 'pi pi-arrow-down-left', classe: 'entrada' },
  { label: 'Saídas', valor: formatCurrency(Math.abs(resumo.value.saidas)), icon: 'pi pi-arrow-up-right', classe: 'saida' },
  { label: periodo.value.opcao === 'todos' ? 'Saldo' : 'Saldo do período', valor: formatCurrency(resumo.value.saldo), icon: 'pi pi-wallet', classe: resumo.value.saldo < 0 ? 'saida' : '' },
  { label: 'Lançamentos', valor: resumo.value.quantidade, icon: 'pi pi-list', classe: '' },
])

let requisicao = 0

async function loadData() {
  const atual = ++requisicao
  const e = extras.value
  const params = {
    ...(periodo.value.inicio && { inicio: periodo.value.inicio }),
    ...(periodo.value.fim && { fim: periodo.value.fim }),
    ...(tipo.value !== 'todos' && { tipo: tipo.value }),
    ...(e.conta !== TODAS_CONTAS && { conta_id: e.conta }),
    ...(search.value.trim() && { search: search.value.trim() }),
    ...(e.nota && { nota: e.nota }),
    ...(e.documento?.trim() && { documento: e.documento.trim() }),
    ...(e.valorMin != null && { valor_min: e.valorMin }),
    ...(e.valorMax != null && { valor_max: e.valorMax }),
    ...(e.excluirValores.length && { excluir_valores: e.excluirValores.join(',') }),
    ...(e.excluirTextos.length && { excluir_textos: e.excluirTextos.join('|') }),
  }
  loading.value = true
  try {
    const [lista, totais] = await Promise.all([financeiroApi.lancamentos(params), financeiroApi.resumo(params)])
    if (atual !== requisicao) return
    lancamentos.value = lista.data
    resumo.value = totais.data
  } catch {
    if (atual === requisicao) notify('Erro ao carregar os lançamentos', 'error')
  } finally {
    if (atual === requisicao) {
      loading.value = false
      carregou.value = true
    }
  }
}

const buscarComAtraso = useDebounce(loadData)

watch(search, buscarComAtraso)
watch(tipo, loadData)

function aplicarPeriodo(novo) {
  periodo.value = novo
  loadData()
}

async function loadContas() {
  try {
    const { data } = await financeiroApi.contas()
    contas.value = data
  } catch {
    contas.value = []
  }
}

const inputNota = ref(null)
const alvoNota = ref(null)
const enviandoNota = ref(null)
const progressoEnvio = ref('')
const notaAberta = ref(null)
const notaDialogOpen = ref(false)
const versaoNota = ref(0)

function escolherNota(lancamento) {
  alvoNota.value = lancamento
  inputNota.value?.click()
}

function mensagemErroEnvio(err, nome) {
  if (err?.response?.status === 413) return `"${nome}" é grande demais para o servidor`
  return err?.response?.data?.message ?? `Erro ao enviar "${nome}"`
}

// Um arquivo por vez: cada envio fica abaixo do limite de tamanho do servidor.
async function onNotaSelecionada(event) {
  const arquivos = [...(event.target.files ?? [])]
  event.target.value = ''
  const lancamento = alvoNota.value
  if (!arquivos.length || !lancamento) return

  const grandes = arquivos.filter((a) => a.size > TAMANHO_MAX_NOTA)
  if (grandes.length) notify(`Maior que 10 MB, não enviado: ${grandes.map((a) => a.name).join(', ')}`, 'error')
  const validos = arquivos.filter((a) => a.size <= TAMANHO_MAX_NOTA)
  if (!validos.length) return

  enviandoNota.value = lancamento.id
  let enviados = 0
  try {
    for (const [i, arquivo] of validos.entries()) {
      progressoEnvio.value = validos.length > 1 ? `Enviando ${i + 1} de ${validos.length}` : 'Enviando'
      try {
        await financeiroApi.anexarNota(lancamento.id, arquivo)
        enviados++
        lancamento.qtd_notas++
      } catch (err) {
        notify(mensagemErroEnvio(err, arquivo.name), 'error')
      }
    }
  } finally {
    enviandoNota.value = null
    progressoEnvio.value = ''
  }
  if (enviados) {
    notify(enviados > 1 ? `${enviados} arquivos anexados!` : 'Nota fiscal anexada!')
    if (notaDialogOpen.value) versaoNota.value++
  }
}

function verNota(lancamento) {
  notaAberta.value = lancamento
  notaDialogOpen.value = true
}

function onNotasAlteradas(id, quantidade) {
  const lancamento = lancamentos.value.find((l) => l.id === id)
  if (lancamento) lancamento.qtd_notas = quantidade
}

onMounted(() => {
  loadContas()
  loadData()
})
</script>

<template>
  <div class="lancamentos-page">
    <ListToolbar
      v-model:search="search"
      :search-placeholder="telaEstreita ? 'Buscar...' : 'Buscar por nome, histórico, documento ou valor...'"
    >
      <template #filters>
        <Button
          :label="periodo.label"
          icon="pi pi-filter"
          class="btn-soft"
          :aria-label="`Filtrar período: ${periodo.label}`"
          @click="periodoOpen = true"
        />
        <Button
          label="Mais filtros"
          icon="pi pi-sliders-h"
          class="btn-soft"
          :badge="qtdExtras ? String(qtdExtras) : undefined"
          :aria-label="qtdExtras ? `Mais filtros (${qtdExtras} ativos)` : 'Mais filtros'"
          @click="extrasOpen = true"
        />
        <Button
          label="Exportar Excel"
          icon="pi pi-file-excel"
          severity="success"
          aria-label="Exportar Excel"
          :loading="exportando"
          :disabled="!lancamentos.length || loading"
          @click="exportarExcel"
        />
      </template>
    </ListToolbar>

    <div v-if="chips.length" class="chips-ativos">
      <Chip
        v-for="c in chips"
        :key="c.key"
        :label="c.label"
        removable
        :class="c.classe"
        @remove="removerChip(c)"
      />
      <Button
        label="Limpar filtros"
        icon="pi pi-filter-slash"
        severity="danger"
        class="btn-soft btn-limpar"
        aria-label="Limpar filtros"
        @click="limparFiltros"
      />
    </div>

    <div class="filtros-linha">
      <SelectButton v-model="tipo" :options="tipos" optionLabel="label" optionValue="value" :allowEmpty="false" />
    </div>

    <div class="kpi-grid" :class="{ atualizando: loading && carregou }">
      <div v-for="k in kpis" :key="k.label" class="card kpi-card">
        <div class="kpi-head">
          <span class="kpi-label">{{ k.label }}</span>
          <span class="kpi-icon" :class="k.classe"><i :class="k.icon" /></span>
        </div>
        <Skeleton v-if="!carregou" width="70%" height="28px" />
        <span v-else class="kpi-valor" :class="k.classe">{{ k.valor }}</span>
      </div>
    </div>

    <!-- Celular: lista de cartões no lugar da tabela, para a descrição ter a largura toda. -->
    <div v-if="telaEstreita && !carregou" class="cartoes" aria-busy="true">
      <div v-for="l in linhasEsqueleto" :key="l.id" class="cartao">
        <Skeleton width="85%" />
        <Skeleton width="55%" class="mt-2" />
        <div class="cartao-rodape">
          <Skeleton width="45%" />
          <Skeleton width="80px" />
        </div>
      </div>
    </div>

    <div v-else-if="telaEstreita && lancamentos.length" class="cartoes" :class="{ atualizando: loading }">
      <ProgressBar v-if="loading" mode="indeterminate" class="barra-carregando" />
      <article v-for="l in lancamentosDaPagina" :key="l.id" class="cartao">
        <div class="cartao-topo">
          <p class="cartao-descricao">
            <span v-if="l.origem === 'manual'" class="tag-manual">Manual</span>
            {{ l.descricao ?? l.historico ?? '—' }}
          </p>
          <span class="valor" :class="l.valor < 0 ? 'saida' : 'entrada'">{{ formatCurrency(l.valor) }}</span>
        </div>
        <div class="cartao-rodape">
          <span class="cartao-info">
            {{ formatDate(l.data) }}
            <template v-if="l.descricao && l.historico"> · {{ l.historico }}</template>
            <template v-if="l.documento"> · Doc. {{ l.documento }}</template>
          </span>
          <NotaLancamentoBotao
            :lancamento="l"
            :enviando="enviandoNota === l.id"
            :progresso="progressoEnvio"
            :pode-editar="podeEditar"
            @ver="verNota"
            @anexar="escolherNota"
          />
        </div>
      </article>
      <Paginator
        v-if="lancamentos.length > opcoesPorPagina[0].value"
        v-model:first="primeiro"
        :rows="linhasPorPagina"
        :totalRecords="lancamentos.length"
        template="PrevPageLink CurrentPageReport NextPageLink"
        currentPageReportTemplate="{currentPage} de {totalPages}"
        class="cartoes-paginador"
      >
        <template #end>
          <Select
            v-model="porPagina"
            :options="opcoesPorPagina"
            optionLabel="label"
            optionValue="value"
            aria-label="Registros por página"
            class="por-pagina"
          />
        </template>
      </Paginator>
    </div>

    <DataTable v-else-if="!carregou" :value="linhasEsqueleto" dataKey="id" class="tabela-esqueleto" aria-busy="true">
      <Column header="Data"><template #body><Skeleton width="80px" /></template></Column>
      <Column header="Descrição"><template #body><Skeleton width="70%" /></template></Column>
      <Column header="Histórico"><template #body><Skeleton width="50%" /></template></Column>
      <Column header="Documento"><template #body><Skeleton width="70px" /></template></Column>
      <Column header="Valor" class="col-valor" headerClass="col-valor">
        <template #body><Skeleton width="90px" class="ml-auto" /></template>
      </Column>
      <Column header="Nota" class="col-nota" headerClass="col-nota">
        <template #body><Skeleton shape="circle" size="24px" class="mx-auto" /></template>
      </Column>
    </DataTable>

    <div v-else-if="lancamentos.length" class="tabela-wrap" :class="{ atualizando: loading }">
      <ProgressBar v-if="loading" mode="indeterminate" class="barra-carregando" />
      <DataTable
        :value="lancamentos"
        dataKey="id"
        :paginator="lancamentos.length > opcoesPorPagina[0].value"
        v-model:first="primeiro"
        :rows="linhasPorPagina"
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
      >
        <template #paginatorend>
          <Select
            v-model="porPagina"
            :options="opcoesPorPagina"
            optionLabel="label"
            optionValue="value"
            aria-label="Registros por página"
            class="por-pagina"
          />
        </template>
        <Column field="data" header="Data" sortable>
          <template #body="{ data }">{{ formatDate(data.data) }}</template>
        </Column>
        <Column field="descricao" header="Descrição">
          <template #body="{ data }">
            <span class="descricao">
              <span
                v-if="data.origem === 'manual'"
                v-tooltip.top="podeEditar ? 'Lançamento manual: edite ou exclua em Importar e Lançar' : 'Lançamento manual'"
                class="tag-manual"
              >Manual</span>
              <span v-tooltip.top="{ value: textoLongo(data.descricao), showDelay: 300 }" class="descricao-texto">{{ data.descricao ?? '—' }}</span>
            </span>
          </template>
        </Column>
        <Column field="historico" header="Histórico">
          <template #body="{ data }"><span v-tooltip.top="{ value: textoLongo(data.historico), showDelay: 300 }" class="historico">{{ data.historico ?? '—' }}</span></template>
        </Column>
        <Column field="documento" header="Documento" class="col-documento">
          <template #body="{ data }">{{ data.documento ?? '—' }}</template>
        </Column>
        <Column field="valor" header="Valor" sortable class="col-valor" headerClass="col-valor">
          <template #body="{ data }">
            <span class="valor" :class="data.valor < 0 ? 'saida' : 'entrada'">{{ formatCurrency(data.valor) }}</span>
          </template>
        </Column>
        <Column header="Nota" class="col-nota" headerClass="col-nota">
          <template #body="{ data }">
            <NotaLancamentoBotao
              :lancamento="data"
              :enviando="enviandoNota === data.id"
              :progresso="progressoEnvio"
              :pode-editar="podeEditar"
              @ver="verNota"
              @anexar="escolherNota"
            />
          </template>
        </Column>
      </DataTable>
    </div>
    <EmptyState v-else :loading="loading" icon="pi pi-wallet" :message="mensagemVazia">
      <template v-if="temFiltroAlemDoPeriodo" #action>
        <Button label="Limpar filtros" icon="pi pi-filter-slash" severity="danger" class="btn-soft" @click="limparFiltros" />
      </template>
    </EmptyState>

    <input
      ref="inputNota"
      type="file"
      accept="image/jpeg,image/png,image/webp,application/pdf"
      multiple
      hidden
      @change="onNotaSelecionada"
    />

    <FiltroPeriodoFinanceiroDialog v-model="periodoOpen" :opcao="periodo.opcao" @apply="aplicarPeriodo" />
    <FiltrosLancamentosDialog v-model="extrasOpen" :filtros="extras" :contas="contas" @apply="aplicarExtras" />
    <NotaFiscalDialog
      :somente-leitura="!podeEditar"
      v-model="notaDialogOpen"
      :lancamento="notaAberta"
      :versao="versaoNota"
      :enviando="!!notaAberta && enviandoNota === notaAberta.id"
      :progresso="progressoEnvio"
      @adicionar="escolherNota"
      @alteradas="onNotasAlteradas"
    />
  </div>
</template>

<style scoped>
.lancamentos-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.lancamentos-page :deep(.list-toolbar) {
  margin-bottom: 0;
}

.filtros-linha {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.chips-ativos {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: -8px;
}

.chip-entrada {
  color: var(--p-green-700);
}

.chip-saida {
  color: var(--p-red-700);
}

.kpi-grid,
.tabela-wrap :deep(.p-datatable) {
  transition: opacity 0.15s;
}

.kpi-grid.atualizando,
.tabela-wrap.atualizando :deep(.p-datatable) {
  opacity: 0.55;
}

.tabela-wrap {
  position: relative;
  min-width: 0;
}

.barra-carregando {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 2;
  height: 3px;
  border-radius: 0;
}

.tabela-wrap.atualizando {
  pointer-events: none;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  padding: 20px;
  min-width: 0;
}

.kpi-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.kpi-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kpi-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}

.kpi-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--brand) 12%, transparent);
  color: var(--brand);
}

.kpi-icon.entrada {
  background: color-mix(in srgb, var(--p-green-600) 12%, transparent);
  color: var(--p-green-600);
}

.kpi-icon.saida {
  background: color-mix(in srgb, var(--p-red-600) 12%, transparent);
  color: var(--p-red-600);
}

.kpi-valor {
  font-family: var(--font-heading);
  font-size: 26px;
  font-weight: 800;
  line-height: 1.1;
  color: var(--text-h);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.kpi-valor.entrada,
.valor.entrada {
  color: var(--p-green-600);
}

.kpi-valor.saida,
.valor.saida {
  color: var(--p-red-600);
}

.valor {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.descricao {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.descricao-texto {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  overflow: hidden;
}

.tag-manual {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--p-amber-500) 18%, transparent);
  color: var(--p-amber-800);
  font-size: 12px;
  font-weight: 700;
}

.app-dark .tag-manual {
  color: var(--p-amber-300);
}

.historico {
  font-size: 13px;
  color: var(--p-text-muted-color);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  overflow: hidden;
}

:deep(.col-valor) {
  text-align: right;
  white-space: nowrap;
}

:deep(.col-documento) {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

:deep(.col-nota) {
  width: 1%;
  text-align: center;
  white-space: nowrap;
}

:deep(.col-nota .p-datatable-column-header-content) {
  justify-content: center;
}

.cartoes {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: opacity 0.15s;
}

.cartoes.atualizando > .cartao {
  opacity: 0.55;
}

.cartao {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 14px 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  min-width: 0;
}

.cartao-topo {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.cartao-descricao {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-weight: 600;
  line-height: 1.35;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}

.cartao-descricao .tag-manual {
  margin-right: 4px;
}

.cartao-rodape {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 36px;
}

.cartao-info {
  min-width: 0;
  font-size: 13px;
  color: var(--p-text-muted-color);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  overflow: hidden;
}

.cartoes-paginador {
  border-radius: 12px;
}

.por-pagina {
  min-width: 6rem;
}

:deep(.col-valor .p-datatable-column-header-content) {
  justify-content: flex-end;
}

@media (max-width: 1024px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* Celular: chips numa linha só, rolando para o lado, e o "Limpar" vira só ícone no começo da linha. */
@media (max-width: 640px) {
  .chips-ativos {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 2px;
  }

  .chips-ativos::-webkit-scrollbar {
    display: none;
  }

  .chips-ativos > * {
    flex-shrink: 0;
  }

  .btn-limpar {
    order: -1;
    gap: 0;
  }

  .btn-limpar :deep(.p-button-label) {
    display: none;
  }
}

@media (max-width: 480px) {
  .kpi-grid {
    gap: 10px;
  }

  .kpi-valor {
    font-size: 20px;
  }
}
</style>
