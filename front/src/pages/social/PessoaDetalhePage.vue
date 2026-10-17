<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import Message from 'primevue/message'
import Select from 'primevue/select'
import FloatLabel from 'primevue/floatlabel'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import { pessoasApi } from '@/api/pessoas.api'
import { roupasApi } from '@/api/roupas.api'
import { socialApi } from '@/api/social.api'
import { useAuthStore } from '@/stores/auth.store'
import { useNotify } from '@/composables/useNotify'
import IconButton from '@/components/IconButton.vue'
import PessoaFormDialog from '@/components/PessoaFormDialog.vue'
import MovimentacaoFormDialog from '@/components/MovimentacaoFormDialog.vue'
import VisitaFormDialog from '@/components/VisitaFormDialog.vue'
import { formatDate, formatDateTime, formatMonthYear, idade, tempoDesde } from '@/utils/date'
import { formatCurrency } from '@/utils/currency'
import {
  ESTADOS_CIVIS, FAIXAS_RENDA, TIPOS_DOCUMENTO, TAMANHO_MAX_DOCUMENTO, ACCEPT_DOCUMENTO,
  labelDe, simNao, iconeDocumento, tamanhoArquivo,
} from '@/utils/social'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { notify } = useNotify()
const confirm = useConfirm()

const pessoaId = computed(() => route.params.id)
const veRoupas = computed(() => auth.hasModulo('roupas'))

const loading = ref(true)
const error = ref(false)
const pessoa = ref(null)
const visitas = ref([])
const movimentos = ref([])
const totais = ref(null)
const aba = ref('ficha')

const pessoaFormOpen = ref(false)
const movFormOpen = ref(false)
const movEditando = ref(null)
const visitaFormOpen = ref(false)
const visitaEditando = ref(null)

const tipoDocumento = ref('rg_cpf')
const enviando = ref(false)
const inputArquivo = ref(null)

const idadePessoa = computed(() => (pessoa.value?.data_nascimento ? idade(pessoa.value.data_nascimento) : null))

async function loadPessoa() {
  const { data } = await pessoasApi.get(pessoaId.value)
  pessoa.value = data
}

async function loadVisitas() {
  const { data } = await socialApi.listVisitas(pessoaId.value)
  visitas.value = data
}

async function loadMovimentos() {
  if (!veRoupas.value) return
  const [movsRes, totaisRes] = await Promise.all([
    roupasApi.listByPessoa(pessoaId.value),
    roupasApi.totalByPessoa(pessoaId.value),
  ])
  movimentos.value = movsRes.data
  totais.value = totaisRes.data
}

async function loadData() {
  error.value = false
  try {
    await Promise.all([loadPessoa(), loadVisitas(), loadMovimentos()])
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

// Volta para onde veio (lista, visitas, ficha do responsável...); aberta por link direto, cai na lista.
function voltar() {
  if (window.history.state?.back) router.back()
  else router.push('/social/pessoas')
}

function confirmDeletePessoa() {
  confirm.require({
    message: 'Tem certeza? Todos os dados, documentos, visitas e histórico desta pessoa serão excluídos permanentemente.',
    header: 'Excluir Pessoa',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      await pessoasApi.remove(pessoaId.value)
      notify('Pessoa excluída com sucesso')
      router.push('/social/pessoas')
    },
  })
}

function onPessoaAtualizada(atualizada) {
  notify('Pessoa atualizada com sucesso!')
  pessoa.value = atualizada
}

function escolherArquivo() {
  inputArquivo.value?.click()
}

async function onArquivoSelecionado(event) {
  const arquivo = event.target.files?.[0]
  event.target.value = ''
  if (!arquivo) return
  if (arquivo.size > TAMANHO_MAX_DOCUMENTO) {
    notify('Arquivo maior que 10 MB', 'error')
    return
  }
  enviando.value = true
  try {
    await socialApi.uploadDocumento(pessoaId.value, tipoDocumento.value, arquivo)
    notify('Documento anexado!')
    await loadPessoa()
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao enviar documento', 'error')
  } finally {
    enviando.value = false
  }
}

async function baixarDocumento(doc) {
  try {
    const { data } = await socialApi.downloadDocumento(doc.id)
    const url = URL.createObjectURL(data)
    const link = document.createElement('a')
    link.href = url
    link.download = doc.nome_original
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch {
    notify('Erro ao baixar documento', 'error')
  }
}

function confirmDeleteDocumento(doc) {
  confirm.require({
    message: `Excluir o documento "${doc.nome_original}"?`,
    header: 'Excluir Documento',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      await socialApi.removeDocumento(doc.id)
      notify('Documento excluído')
      await loadPessoa()
    },
  })
}

function abrirNovaVisita() {
  visitaEditando.value = null
  visitaFormOpen.value = true
}

function abrirEditarVisita(visita) {
  visitaEditando.value = visita
  visitaFormOpen.value = true
}

function onVisitaSalva() {
  notify(visitaEditando.value ? 'Visita atualizada!' : 'Visita registrada!')
  loadVisitas()
}

function confirmDeleteVisita(visita) {
  confirm.require({
    message: `Excluir a visita de ${formatDateTime(visita.data_hora)}?`,
    header: 'Excluir Visita',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      await socialApi.removeVisita(visita.id)
      notify('Visita excluída')
      loadVisitas()
    },
  })
}

function aPagar(mov) {
  return Math.max(0, Number(mov.valor ?? 0) - Number(mov.credito_usado ?? 0))
}

function openEditMov(mov) {
  movEditando.value = mov
  movFormOpen.value = true
}

function confirmDeleteMov(id) {
  confirm.require({
    message: 'Tem certeza que deseja excluir esta movimentação?',
    header: 'Excluir Movimentação',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      await roupasApi.remove(id)
      notify('Movimentação excluída')
      loadMovimentos()
    },
  })
}

function onMovSalva() {
  notify('Movimentação salva!')
  loadMovimentos()
}

onMounted(loadData)

// Navegar entre fichas (mãe → filho) reaproveita o componente; recarrega ao trocar o id.
watch(pessoaId, (novo) => {
  if (!novo) return
  loading.value = true
  aba.value = 'ficha'
  loadData()
})
</script>

<template>
  <div v-if="loading" class="state-center">
    <i class="pi pi-spin pi-spinner" style="font-size: 2.5rem" />
  </div>

  <div v-else-if="error" class="state-center">
    <i class="pi pi-exclamation-circle" style="font-size: 3rem; color: var(--p-red-400)" />
    <p>Pessoa não encontrada</p>
    <Button label="Voltar" icon="pi pi-arrow-left" severity="secondary" class="btn-soft" @click="router.push('/social/pessoas')" />
  </div>

  <div v-else-if="pessoa" class="detalhe-page">
    <div class="header-card">
      <div class="header-info">
        <div class="titulo-row">
          <IconButton icon="pi pi-arrow-left" aria-label="Voltar" @click="voltar" />
          <h2 class="pessoa-nome">{{ pessoa.nome }}</h2>
        </div>
        <div v-if="idadePessoa !== null" class="header-detail"><i class="pi pi-calendar" /> {{ idadePessoa }} anos</div>
        <div v-if="pessoa.telefone" class="header-detail"><i class="pi pi-phone" /> {{ pessoa.telefone }}</div>
        <div v-if="pessoa.bairro" class="header-detail"><i class="pi pi-map-marker" /> {{ pessoa.bairro }}</div>
        <div v-if="pessoa.endereco" class="header-detail"><i class="pi pi-home" /> {{ pessoa.endereco }}</div>
      </div>
      <div class="header-actions">
        <Button label="Editar" icon="pi pi-pencil" severity="success" class="btn-soft" @click="pessoaFormOpen = true" />
        <Button label="Excluir" icon="pi pi-trash" severity="danger" class="btn-soft" @click="confirmDeletePessoa" />
      </div>
    </div>

    <Message v-if="pessoa.pendencias.length" severity="warn">
      <div class="pendencias">
        <strong>Cadastro incompleto. Falta:</strong>
        <span>{{ pessoa.pendencias.join(', ') }}.</span>
      </div>
    </Message>
    <Message v-else severity="success">Cadastro completo, com documentos.</Message>

    <Tabs v-model:value="aba" scrollable>
      <TabList>
        <Tab value="ficha"><i class="pi pi-id-card" /> Ficha</Tab>
        <Tab value="documentos"><i class="pi pi-paperclip" /> Documentos ({{ pessoa.documentos.length }})</Tab>
        <Tab value="visitas"><i class="pi pi-home" /> Visitas ({{ visitas.length }})</Tab>
        <Tab v-if="veRoupas" value="brecho"><i class="pi pi-shopping-bag" /> Brechó</Tab>
      </TabList>
      <TabPanels>
        <TabPanel value="ficha">
          <div class="ficha">
            <section class="card">
              <p class="card-titulo">Dados pessoais</p>
              <dl class="dados">
                <dt>Nascimento</dt>
                <dd>{{ pessoa.data_nascimento ? formatDate(pessoa.data_nascimento) : '—' }}</dd>
                <dt>Estado civil</dt>
                <dd>{{ labelDe(ESTADOS_CIVIS, pessoa.estado_civil) }}</dd>
                <template v-if="pessoa.escola_nome">
                  <dt>Estuda em</dt>
                  <dd>{{ pessoa.escola_nome }}</dd>
                </template>
                <template v-if="pessoa.responsaveis.length">
                  <dt>Filho(a) de</dt>
                  <dd>
                    <template v-for="(r, i) in pessoa.responsaveis" :key="r.id">
                      <router-link :to="`/social/pessoas/${r.id}`" class="link">{{ r.nome }}</router-link>
                      <span v-if="i < pessoa.responsaveis.length - 1">, </span>
                    </template>
                  </dd>
                </template>
              </dl>
            </section>

            <section class="card">
              <p class="card-titulo">Trabalho</p>
              <dl class="dados">
                <dt>Trabalha?</dt>
                <dd>{{ simNao(pessoa.trabalha) }}</dd>
                <template v-if="pessoa.trabalha === true">
                  <dt>Onde</dt>
                  <dd>{{ pessoa.local_trabalho || '—' }}</dd>
                  <dt>Renda aproximada</dt>
                  <dd>{{ labelDe(FAIXAS_RENDA, pessoa.faixa_renda) }}</dd>
                </template>
                <template v-if="pessoa.trabalha === false">
                  <dt>Desempregado há</dt>
                  <dd>
                    <template v-if="pessoa.desempregado_desde">
                      {{ tempoDesde(pessoa.desempregado_desde) }} (desde {{ formatMonthYear(pessoa.desempregado_desde) }})
                    </template>
                    <template v-else>—</template>
                  </dd>
                  <dt>Procura emprego?</dt>
                  <dd>{{ simNao(pessoa.procura_emprego) }}</dd>
                  <template v-if="pessoa.procura_emprego === true">
                    <dt>Área</dt>
                    <dd>{{ pessoa.area_emprego_nome || '—' }}</dd>
                  </template>
                </template>
              </dl>
            </section>

            <section class="card">
              <p class="card-titulo">Filhos ({{ pessoa.qtd_filhos ?? 0 }})</p>
              <p v-if="!pessoa.filhos.length" class="vazio">Nenhum filho cadastrado com nome.</p>
              <ul v-else class="lista-filhos">
                <li v-for="filho in pessoa.filhos" :key="filho.id">
                  <router-link :to="`/social/pessoas/${filho.id}`" class="link">{{ filho.nome }}</router-link>
                  <span v-if="filho.data_nascimento"> · {{ idade(filho.data_nascimento) }} anos</span>
                  <span class="muted"> · {{ filho.escola_nome || 'escola não informada' }}</span>
                  <div v-if="filho.oficinas.length" class="muted">
                    <i class="pi pi-palette" /> {{ filho.oficinas.map((o) => o.nome).join(', ') }}
                  </div>
                </li>
              </ul>
            </section>

            <section class="card">
              <p class="card-titulo">Oficinas e auxílios</p>
              <dl class="dados">
                <dt>Participa de oficina?</dt>
                <dd>{{ simNao(pessoa.participa_oficina) }}</dd>
                <template v-if="pessoa.oficinas.length">
                  <dt>Oficinas</dt>
                  <dd>{{ pessoa.oficinas.map((o) => o.nome).join(', ') }}</dd>
                </template>
                <dt>Recebe auxílio?</dt>
                <dd>{{ simNao(pessoa.recebe_auxilio) }}</dd>
                <template v-if="pessoa.auxilios.length">
                  <dt>Auxílios</dt>
                  <dd>{{ pessoa.auxilios.map((a) => a.nome).join(', ') }}</dd>
                </template>
              </dl>
            </section>

            <section class="card">
              <p class="card-titulo">Brechó</p>
              <dl class="dados">
                <dt>Valor liberado por ida</dt>
                <dd>{{ pessoa.credito_brecho != null ? formatCurrency(pessoa.credito_brecho) : 'Sem crédito' }}</dd>
              </dl>
            </section>
          </div>
        </TabPanel>

        <TabPanel value="documentos">
          <div class="upload-row">
            <FloatLabel variant="on" class="upload-tipo">
              <Select v-model="tipoDocumento" inputId="tipo-doc" :options="TIPOS_DOCUMENTO" optionLabel="label" optionValue="value" fluid />
              <label for="tipo-doc">Tipo do documento</label>
            </FloatLabel>
            <Button label="Anexar arquivo" icon="pi pi-upload" severity="success" :loading="enviando" @click="escolherArquivo" />
            <input ref="inputArquivo" type="file" :accept="ACCEPT_DOCUMENTO" hidden @change="onArquivoSelecionado" />
          </div>
          <small class="ajuda">PDF, JPG, PNG ou WEBP, até 10 MB. No celular dá para tirar a foto na hora.</small>

          <div v-if="!pessoa.documentos.length" class="state-card">
            <i class="pi pi-paperclip" style="font-size: 2.5rem; opacity: 0.3" />
            <p>Nenhum documento anexado</p>
          </div>
          <div v-else class="lista">
            <div v-for="doc in pessoa.documentos" :key="doc.id" class="item-row">
              <i :class="iconeDocumento(doc.mime_type)" class="item-icone" />
              <div class="item-info">
                <strong>{{ labelDe(TIPOS_DOCUMENTO, doc.tipo) }}</strong>
                <span class="muted">{{ doc.nome_original }} · {{ tamanhoArquivo(doc.tamanho) }} · {{ formatDate(doc.created_at) }}</span>
              </div>
              <IconButton icon="pi pi-download" aria-label="Baixar" @click="baixarDocumento(doc)" />
              <IconButton icon="pi pi-trash" aria-label="Excluir" @click="confirmDeleteDocumento(doc)" />
            </div>
          </div>
        </TabPanel>

        <TabPanel value="visitas">
          <div class="aba-acoes">
            <Button label="Registrar Visita" icon="pi pi-plus" severity="success" @click="abrirNovaVisita" />
          </div>
          <div v-if="!visitas.length" class="state-card">
            <i class="pi pi-home" style="font-size: 2.5rem; opacity: 0.3" />
            <p>Nenhuma visita registrada</p>
          </div>
          <div v-else class="lista">
            <div v-for="visita in visitas" :key="visita.id" class="visita-card">
              <div class="visita-header">
                <strong>{{ formatDateTime(visita.data_hora) }}</strong>
                <span class="muted">{{ visita.usuario_nome ? `por ${visita.usuario_nome}` : '' }}</span>
                <span class="flex-spacer" />
                <IconButton icon="pi pi-pencil" aria-label="Editar" @click="abrirEditarVisita(visita)" />
                <IconButton icon="pi pi-trash" aria-label="Excluir" @click="confirmDeleteVisita(visita)" />
              </div>
              <p class="visita-relato">{{ visita.relato }}</p>
            </div>
          </div>
        </TabPanel>

        <TabPanel v-if="veRoupas" value="brecho">
          <div v-if="totais" class="card totals-card">
            <p class="card-titulo center">Total de peças retiradas</p>
            <div class="totals-row">
              <div class="total-item">
                <div class="total-value">{{ totais.total_roupas }}</div>
                <div class="total-label">Roupas</div>
              </div>
              <div class="total-item">
                <div class="total-value">{{ totais.total_calcados }}</div>
                <div class="total-label">Calçados (Pares)</div>
              </div>
              <div class="total-item">
                <div class="total-value">{{ totais.total_acessorios }}</div>
                <div class="total-label">Acessórios</div>
              </div>
            </div>
          </div>

          <div class="aba-acoes">
            <Button label="Nova Movimentação" icon="pi pi-plus" severity="success" @click="movEditando = null; movFormOpen = true" />
          </div>

          <div v-if="movimentos.length === 0" class="state-card">
            <i class="pi pi-inbox" style="font-size: 2.5rem; opacity: 0.3" />
            <p>Nenhuma movimentação registrada</p>
          </div>

          <div v-else class="lista">
            <div v-for="mov in movimentos" :key="mov.id" class="mov-row">
              <div class="mov-row-header">
                <span class="mov-tag">{{ mov.tipo === 'venda' ? 'Venda' : 'Doação' }}</span>
                <span v-if="mov.valor != null" class="muted">{{ formatCurrency(mov.valor) }}</span>
                <span v-if="mov.tipo === 'venda' && aPagar(mov) > 0" class="a-pagar">pagou {{ formatCurrency(aPagar(mov)) }}</span>
                <span class="flex-spacer" />
                <span class="muted">{{ formatDate(mov.data_movimentacao) }}</span>
              </div>
              <div class="mov-row-footer">
                <span v-if="mov.qtd_roupas > 0" class="breakdown-chip">{{ mov.qtd_roupas }} Roupas</span>
                <span v-if="mov.qtd_calcados > 0" class="breakdown-chip">{{ mov.qtd_calcados }} Calçados (Pares)</span>
                <span v-if="mov.qtd_acessorios > 0" class="breakdown-chip">{{ mov.qtd_acessorios }} Acessórios</span>
                <span class="flex-spacer" />
                <IconButton icon="pi pi-pencil" aria-label="Editar" @click="openEditMov({ ...mov, pessoa_nome: pessoa.nome })" />
                <IconButton icon="pi pi-trash" aria-label="Excluir" @click="confirmDeleteMov(mov.id)" />
              </div>
              <div v-if="mov.observacoes" class="mov-obs">"{{ mov.observacoes }}"</div>
            </div>
          </div>
        </TabPanel>
      </TabPanels>
    </Tabs>

    <PessoaFormDialog v-model="pessoaFormOpen" :pessoa="pessoa" @saved="onPessoaAtualizada" />
    <VisitaFormDialog v-model="visitaFormOpen" :visita="visitaEditando" :pessoa-id="pessoaId" @saved="onVisitaSalva" />
    <MovimentacaoFormDialog v-if="veRoupas" v-model="movFormOpen" :pessoa-id="pessoaId" :movimentacao="movEditando" @saved="onMovSalva" />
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
  gap: 16px;
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
}

.header-card,
.card {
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

.titulo-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: -6px 0 8px -10px;
}

.pessoa-nome {
  font-family: var(--font-heading);
  font-size: 22px;
  font-weight: 800;
  color: var(--text-h);
  margin: 0;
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

.pendencias {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ficha {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.card-titulo {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--p-text-muted-color);
  margin: 0 0 10px;
}

.card-titulo.center {
  text-align: center;
}

.dados {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 6px 12px;
  margin: 0;
}

.dados dt {
  color: var(--p-text-muted-color);
}

.dados dd {
  margin: 0;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.link {
  color: var(--brand);
  font-weight: 600;
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}

.lista-filhos {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.muted,
.vazio,
.ajuda {
  color: var(--p-text-muted-color);
}

.vazio {
  margin: 0;
}

.upload-row {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.upload-tipo {
  flex: 1;
  min-width: 220px;
}

.aba-acoes {
  display: flex;
  justify-content: flex-end;
  margin: 12px 0;
}

.state-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 16px;
  padding: 32px 24px;
  text-align: center;
  margin-top: 12px;
}

.lista {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
}

.item-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--p-content-border-color);
  background: var(--p-content-background);
  border-radius: 12px;
}

.item-icone {
  font-size: 1.4rem;
  color: var(--brand);
}

.item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow-wrap: anywhere;
}

.visita-card,
.mov-row {
  border: 1px solid var(--p-content-border-color);
  background: var(--p-content-background);
  border-radius: 14px;
  overflow: hidden;
}

.visita-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 8px 0 16px;
  flex-wrap: wrap;
}

.visita-relato {
  margin: 0;
  padding: 6px 16px 14px;
  white-space: pre-line;
}

.flex-spacer {
  flex: 1;
}

.totals-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.total-item {
  text-align: center;
}

.total-value {
  font-size: 24px;
  font-weight: 800;
  color: var(--brand-dark);
}

.total-label {
  color: var(--p-text-muted-color);
}

.mov-row-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px 8px;
  flex-wrap: wrap;
}

.mov-tag {
  font-weight: 700;
}

.a-pagar {
  color: var(--p-red-500);
  font-weight: 600;
}

.mov-row-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 6px 8px 6px 16px;
  border-top: 1px solid var(--border);
}

.breakdown-chip {
  font-weight: 600;
  color: var(--p-text-muted-color);
  background: var(--p-content-hover-background);
  border-radius: 8px;
  padding: 4px 12px;
}

.mov-obs {
  font-style: italic;
  color: var(--p-text-muted-color);
  padding: 0 16px 12px;
}

@media (max-width: 640px) {
  .header-card {
    flex-direction: column;
    align-items: stretch;
  }

  .header-actions {
    flex-wrap: nowrap;
  }

  .header-actions > :deep(.p-button) {
    flex: 1;
  }

  .ficha {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
