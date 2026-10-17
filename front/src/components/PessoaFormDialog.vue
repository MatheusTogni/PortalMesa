<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import AutoComplete from 'primevue/autocomplete'
import Tag from 'primevue/tag'
import Select from 'primevue/select'
import MultiSelect from 'primevue/multiselect'
import SelectButton from 'primevue/selectbutton'
import DatePicker from 'primevue/datepicker'
import FloatLabel from 'primevue/floatlabel'
import Message from 'primevue/message'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import CadastroItemFormDialog from '@/components/CadastroItemFormDialog.vue'
import SituacaoBrechoMessage from '@/components/SituacaoBrechoMessage.vue'
import { pessoasApi } from '@/api/pessoas.api'
import { roupasApi } from '@/api/roupas.api'
import { socialApi } from '@/api/social.api'
import { useNotify } from '@/composables/useNotify'
import { parseLocalDate, toISODate } from '@/utils/date'
import {
  ESTADOS_CIVIS, FAIXAS_RENDA, SIM_NAO, TIPOS_DOCUMENTO, TAMANHO_MAX_DOCUMENTO, ACCEPT_DOCUMENTO,
  labelDe, iconeDocumento, tamanhoArquivo,
} from '@/utils/social'

const props = defineProps({
  modelValue: Boolean,
  pessoa: { type: Object, default: null },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const loading = ref(false)
const carregando = ref(false)
// Começa com props.pessoa, mas muda quando o usuário escolhe uma pessoa já cadastrada no campo Nome.
const pessoaAtual = ref(null)
const isEditing = computed(() => !!pessoaAtual.value)
const hoje = new Date()

const bairros = [
  'Jardim Maria Terezinha',
  'Bela Vista',
  'Boa Vista (1, 2 e 3)',
  'Panorama',
  'São José',
  'Santo Antônio',
  'Pioneiro',
  'Nova Divinéia',
  'Efacip',
  'Centro',
  'Primavera',
  'Outro',
]

const opcoes = reactive({ areas: [], escolas: [], auxilios: [], oficinas: [] })
const pessoasLista = ref([])
const sugestoesFilho = ref([])

// Documentos só são enviados/removidos ao salvar: na criação a pessoa ainda não tem id,
// e na edição o Cancelar descarta o que foi feito.
const documentosAtuais = ref([])
const documentosRemover = ref([])
const documentosNovos = ref([])
const tipoDocumento = ref('rg_cpf')
const inputArquivo = ref(null)

const documentosVisiveis = computed(() =>
  documentosAtuais.value.filter((d) => !documentosRemover.value.includes(d.id)),
)

function escolherArquivo() {
  inputArquivo.value?.click()
}

function onArquivoSelecionado(event) {
  const arquivos = [...(event.target.files ?? [])]
  event.target.value = ''
  for (const arquivo of arquivos) {
    if (arquivo.size > TAMANHO_MAX_DOCUMENTO) {
      notify(`"${arquivo.name}" é maior que 10 MB`, 'error')
      continue
    }
    documentosNovos.value.push({ tipo: tipoDocumento.value, arquivo })
  }
}

function removerDocumentoNovo(doc) {
  documentosNovos.value = documentosNovos.value.filter((d) => d !== doc)
}

function removerDocumentoAtual(doc) {
  documentosRemover.value = [...documentosRemover.value, doc.id]
}

async function sincronizarDocumentos(pessoaId) {
  const falhas = []
  for (const id of documentosRemover.value) {
    try {
      await socialApi.removeDocumento(id)
    } catch {
      falhas.push('remover documento')
    }
  }
  for (const doc of documentosNovos.value) {
    try {
      await socialApi.uploadDocumento(pessoaId, doc.tipo, doc.arquivo)
    } catch (err) {
      falhas.push(`${doc.arquivo.name} (${err?.response?.data?.message ?? 'erro no envio'})`)
    }
  }
  return falhas
}

const initialValues = ref({ nome: '', telefone: '', endereco: '' })

const resolver = zodResolver(z.object({
  nome: z.string().trim().min(1, 'Nome é obrigatório'),
  telefone: z.string().optional(),
  endereco: z.string().optional(),
}))

function fichaVazia() {
  return {
    bairroSelecionado: '',
    bairroOutro: '',
    data_nascimento: null,
    estado_civil: null,
    escola_id: null,
    qtd_filhos: 0,
    filhos: [],
    trabalha: null,
    local_trabalho: '',
    faixa_renda: null,
    desempregado_desde: null,
    procura_emprego: null,
    area_emprego_id: null,
    participa_oficina: null,
    oficina_ids: [],
    recebe_auxilio: null,
    auxilio_ids: [],
    credito_brecho: null,
  }
}

const ficha = reactive(fichaVazia())

const toDate = (s) => (s ? parseLocalDate(s) : null)

const filhoVazio = () => ({ id: null, nome: '', data_nascimento: null, escola_id: null, oficina_ids: [] })

function preencher(p) {
  const isBairroLista = bairros.includes(p.bairro ?? '')
  Object.assign(ficha, {
    bairroSelecionado: p.bairro && !isBairroLista ? 'Outro' : (p.bairro ?? ''),
    bairroOutro: p.bairro && !isBairroLista ? p.bairro : '',
    data_nascimento: toDate(p.data_nascimento),
    estado_civil: p.estado_civil,
    escola_id: p.escola_id,
    qtd_filhos: Math.max(p.qtd_filhos ?? 0, p.filhos.length),
    filhos: p.filhos.map((f) => ({
      id: f.id,
      nome: f.nome,
      data_nascimento: toDate(f.data_nascimento),
      escola_id: f.escola_id,
      oficina_ids: f.oficinas.map((o) => o.id),
    })),
    trabalha: p.trabalha,
    local_trabalho: p.local_trabalho ?? '',
    faixa_renda: p.faixa_renda,
    desempregado_desde: toDate(p.desempregado_desde),
    procura_emprego: p.procura_emprego,
    area_emprego_id: p.area_emprego_id,
    participa_oficina: p.participa_oficina,
    oficina_ids: p.oficinas.map((o) => o.id),
    recebe_auxilio: p.recebe_auxilio,
    auxilio_ids: p.auxilios.map((a) => a.id),
    credito_brecho: p.credito_brecho != null ? Number(p.credito_brecho) : null,
  })
  initialValues.value = { nome: p.nome, telefone: p.telefone ?? '', endereco: p.endereco ?? '' }
  documentosAtuais.value = p.documentos
}

async function carregarOpcoes() {
  const [areas, escolas, auxilios, oficinas, pessoas] = await Promise.all([
    socialApi.listCadastro('areas-emprego'),
    socialApi.listCadastro('escolas'),
    socialApi.listCadastro('auxilios'),
    socialApi.listOficinas(),
    pessoasApi.list(),
  ])
  Object.assign(opcoes, { areas: areas.data, escolas: escolas.data, auxilios: auxilios.data, oficinas: oficinas.data })
  pessoasLista.value = pessoas.data
}

// Sugere pessoas já cadastradas, para pai e mãe apontarem para o mesmo filho em vez de duplicar.
function buscarFilho(event, filho) {
  const termo = event.query.toLowerCase()
  const usados = new Set(ficha.filhos.filter((f) => f !== filho && f.id).map((f) => f.id))
  sugestoesFilho.value = pessoasLista.value.filter((p) =>
    p.id !== pessoaAtual.value?.id && !usados.has(p.id) && p.nome.toLowerCase().includes(termo),
  )
}

const sugestoesNome = ref([])
const normalizar = (s) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

function buscarNome(event) {
  const termo = normalizar(event.query)
  sugestoesNome.value = pessoasLista.value.filter((p) => normalizar(p.nome).includes(termo)).slice(0, 10)
}

const situacaoBrecho = ref(null)

async function carregarSituacaoBrecho(pessoaId) {
  situacaoBrecho.value = null
  try {
    const { data } = await roupasApi.elegibilidade(pessoaId)
    if (pessoaAtual.value?.id === pessoaId) situacaoBrecho.value = data
  } catch {
    notify('Erro ao consultar situação no brechó', 'error')
  }
}

async function selecionarExistente({ value }) {
  if (!value?.id) return
  carregando.value = true
  try {
    const { data } = await pessoasApi.get(value.id)
    preencher(data)
    pessoaAtual.value = data
    documentosRemover.value = []
    carregarSituacaoBrecho(data.id)
  } catch {
    notify('Erro ao carregar o cadastro selecionado', 'error')
  } finally {
    carregando.value = false
  }
}

async function onNomeFilho(filho, valor) {
  if (typeof valor === 'string') {
    filho.nome = valor
    return
  }
  if (!valor?.id) return
  Object.assign(filho, { ...filhoVazio(), id: valor.id, nome: valor.nome })
  try {
    const { data } = await pessoasApi.get(valor.id)
    Object.assign(filho, {
      data_nascimento: toDate(data.data_nascimento),
      escola_id: data.escola_id,
      oficina_ids: data.oficinas.map((o) => o.id),
    })
  } catch {
    notify('Erro ao carregar o cadastro selecionado', 'error')
  }
}

function limparFilho(filho) {
  Object.assign(filho, filhoVazio())
}

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    pessoaAtual.value = props.pessoa
    situacaoBrecho.value = null
    if (props.pessoa?.id) carregarSituacaoBrecho(props.pessoa.id)
    Object.assign(ficha, fichaVazia())
    initialValues.value = { nome: '', telefone: '', endereco: '' }
    documentosAtuais.value = []
    documentosRemover.value = []
    documentosNovos.value = []
    tipoDocumento.value = 'rg_cpf'
    carregando.value = true
    try {
      const [{ data }] = await Promise.all([
        isEditing.value ? pessoasApi.get(pessoaAtual.value.id) : Promise.resolve({ data: null }),
        carregarOpcoes(),
      ])
      if (data) preencher(data)
    } catch {
      notify('Erro ao carregar o cadastro', 'error')
      dialog.value = false
    } finally {
      carregando.value = false
    }
  },
)

watch(
  () => ficha.qtd_filhos,
  (qtd) => {
    const n = Math.max(0, Math.min(qtd ?? 0, 30))
    while (ficha.filhos.length < n) ficha.filhos.push(filhoVazio())
    if (ficha.filhos.length > n) ficha.filhos.splice(n)
  },
)

const cadastroItem = reactive({ open: false, tipo: 'escolas', titulo: '', label: '', onSaved: null })

function novoItem(tipo, titulo, label, onSaved) {
  Object.assign(cadastroItem, { open: true, tipo, titulo, label, onSaved })
}

function adicionarOpcao(lista, item) {
  if (!lista.some((i) => i.id === item.id)) {
    lista.push(item)
    lista.sort((a, b) => a.nome.localeCompare(b.nome))
  }
}

function novaArea() {
  novoItem('areas-emprego', 'Nova área de emprego', 'Área', (item) => {
    adicionarOpcao(opcoes.areas, item)
    ficha.area_emprego_id = item.id
  })
}

function novaEscola(alvo) {
  novoItem('escolas', 'Nova escola', 'Nome da escola', (item) => {
    adicionarOpcao(opcoes.escolas, item)
    alvo.escola_id = item.id
  })
}

function novoAuxilio() {
  novoItem('auxilios', 'Novo auxílio', 'Nome do auxílio', (item) => {
    adicionarOpcao(opcoes.auxilios, item)
    if (!ficha.auxilio_ids.includes(item.id)) ficha.auxilio_ids = [...ficha.auxilio_ids, item.id]
  })
}

function somenteDigitos(valor) {
  return (valor ?? '').replace(/\D/g, '')
}

// Avisos do envio vão em toast: o form é longo e uma mensagem no topo some ao rolar até o botão.
async function handleSubmit({ valid, values }) {
  if (!valid) {
    notify('Informe o nome completo da pessoa', 'info')
    return
  }

  loading.value = true
  try {
    const atual = pessoaAtual.value
    const nome = values.nome.trim()
    const telefone = values.telefone || undefined
    const nomeMudou = !atual || nome.toLowerCase() !== (atual.nome ?? '').trim().toLowerCase()
    const telefoneMudou = !atual || somenteDigitos(telefone) !== somenteDigitos(atual.telefone)
    const { data: dup } = nomeMudou || (telefone && telefoneMudou)
      ? await pessoasApi.checkDuplicate(
          nomeMudou ? nome : undefined,
          telefoneMudou ? telefone : undefined,
          atual?.id,
        )
      : { data: null }
    if (dup) {
      notify(
        dup.campo === 'nome'
          ? `Já existe uma pessoa cadastrada com o nome "${dup.nome}".`
          : `Este telefone já está cadastrado para "${dup.nome}".`,
        'info',
      )
      return
    }

    const bairro = ficha.bairroSelecionado === 'Outro' ? ficha.bairroOutro.trim() : ficha.bairroSelecionado

    const data = {
      nome,
      telefone: telefone ?? null,
      endereco: values.endereco?.trim() || null,
      bairro: bairro || null,
      qtd_filhos: ficha.qtd_filhos ?? 0,
      data_nascimento: toISODate(ficha.data_nascimento),
      estado_civil: ficha.estado_civil,
      escola_id: ficha.escola_id,
      trabalha: ficha.trabalha,
      local_trabalho: ficha.local_trabalho.trim() || null,
      faixa_renda: ficha.faixa_renda,
      desempregado_desde: toISODate(ficha.desempregado_desde),
      procura_emprego: ficha.procura_emprego,
      area_emprego_id: ficha.area_emprego_id,
      participa_oficina: ficha.participa_oficina,
      recebe_auxilio: ficha.recebe_auxilio,
      credito_brecho: ficha.credito_brecho,
      // Filho sem nome não é gravado; fica como pendência do cadastro.
      filhos: ficha.filhos
        .filter((f) => f.nome.trim())
        .map((f) => ({
          id: f.id ?? undefined,
          nome: f.nome.trim(),
          data_nascimento: toISODate(f.data_nascimento),
          escola_id: f.escola_id,
          oficina_ids: f.oficina_ids,
        })),
      oficina_ids: ficha.oficina_ids,
      auxilio_ids: ficha.auxilio_ids,
    }

    let { data: salva } = atual
      ? await pessoasApi.update(atual.id, data)
      : await pessoasApi.create(data)

    if (documentosNovos.value.length || documentosRemover.value.length) {
      const falhas = await sincronizarDocumentos(salva.id)
      if (falhas.length) notify(`Pessoa salva, mas houve erro nos documentos: ${falhas.join('; ')}`, 'error')
      salva = (await pessoasApi.get(salva.id)).data
    }

    emit('saved', salva, !!atual)
    dialog.value = false
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar pessoa', 'error')
  } finally {
    loading.value = false
  }
}

function bloquearEnter(event) {
  const tag = event.target?.tagName
  if (tag !== 'TEXTAREA' && tag !== 'BUTTON') event.preventDefault()
}
</script>

<template>
  <Dialog
    v-model:visible="dialog"
    modal
    :draggable="false"
    :style="{ width: '760px' }"
    :breakpoints="{ '800px': '95vw' }"
  >
    <template #header>
      <span class="font-bold">{{ isEditing ? 'Editar Pessoa' : 'Nova Pessoa' }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="dialog = false" />
    </template>

    <div v-if="carregando" class="carregando">
      <i class="pi pi-spin pi-spinner" />
    </div>

    <Form v-else v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" @keydown.enter="bloquearEnter" class="pessoa-form">

      <section class="secao">
        <h3 class="secao-titulo"><i class="pi pi-user" /> Dados pessoais</h3>
        <div class="grade">
          <div class="span-2">
            <FloatLabel variant="on">
              <InputText v-if="isEditing" id="nome" name="nome" fluid autofocus />
              <AutoComplete
                v-else
                inputId="nome"
                name="nome"
                :suggestions="sugestoesNome"
                optionLabel="nome"
                :minLength="3"
                :delay="200"
                fluid
                autofocus
                @complete="buscarNome"
                @option-select="selecionarExistente"
              >
                <template #header>
                  <div class="sugestoes-titulo">Já cadastrado(s) — selecione para editar</div>
                </template>
                <template #option="{ option }">
                  <div class="sugestao">
                    <span>{{ option.nome }}</span>
                    <small v-if="option.telefone || option.bairro" class="ajuda">
                      {{ [option.telefone, option.bairro].filter(Boolean).join(' · ') }}
                    </small>
                  </div>
                </template>
              </AutoComplete>
              <label for="nome">Nome completo</label>
            </FloatLabel>
            <Message v-if="$form.nome?.invalid" severity="error" variant="simple" class="mt-1">
              {{ $form.nome.error?.message }}
            </Message>
            <SituacaoBrechoMessage v-if="situacaoBrecho" :situacao="situacaoBrecho" class="mt-2" />
          </div>

          <FloatLabel variant="on">
            <DatePicker
              v-model="ficha.data_nascimento"
              inputId="data_nascimento"
              dateFormat="dd/mm/yy"
              :maxDate="hoje"
              showIcon
              iconDisplay="input"
              fluid
            />
            <label for="data_nascimento">Data de nascimento</label>
          </FloatLabel>

          <FloatLabel variant="on">
            <InputText id="telefone" name="telefone" fluid inputmode="numeric" />
            <label for="telefone">Telefone (contato)</label>
          </FloatLabel>

          <FloatLabel variant="on">
            <Select
              v-model="ficha.estado_civil"
              inputId="estado_civil"
              :options="ESTADOS_CIVIS"
              optionLabel="label"
              optionValue="value"
              showClear
              fluid
            />
            <label for="estado_civil">Estado civil</label>
          </FloatLabel>

          <FloatLabel variant="on">
            <Select v-model="ficha.bairroSelecionado" inputId="bairro" :options="bairros" showClear fluid />
            <label for="bairro">Bairro</label>
          </FloatLabel>

          <FloatLabel v-if="ficha.bairroSelecionado === 'Outro'" variant="on" class="span-2">
            <InputText id="bairroOutro" v-model="ficha.bairroOutro" fluid />
            <label for="bairroOutro">Qual bairro?</label>
          </FloatLabel>

          <FloatLabel variant="on" class="span-2">
            <InputText id="endereco" name="endereco" fluid />
            <label for="endereco">Endereço</label>
          </FloatLabel>

          <div class="com-botao span-2">
            <FloatLabel variant="on" class="flex-1">
              <Select
                v-model="ficha.escola_id"
                inputId="escola"
                :options="opcoes.escolas"
                optionLabel="nome"
                optionValue="id"
                filter
                showClear
                fluid
              />
              <label for="escola">Onde estuda (se estuda)</label>
            </FloatLabel>
            <IconButton icon="pi pi-plus" aria-label="Outra escola (cadastrar)" @click="novaEscola(ficha)" />
          </div>
        </div>
      </section>

      <section class="secao">
        <h3 class="secao-titulo"><i class="pi pi-briefcase" /> Trabalho</h3>
        <div class="pergunta">
          <span class="pergunta-label">Trabalha atualmente?</span>
          <SelectButton v-model="ficha.trabalha" :options="SIM_NAO" optionLabel="label" optionValue="value" aria-label="Trabalha atualmente?" />
        </div>

        <div v-if="ficha.trabalha === true" class="grade">
          <FloatLabel variant="on">
            <InputText id="local_trabalho" v-model="ficha.local_trabalho" fluid />
            <label for="local_trabalho">Onde trabalha</label>
          </FloatLabel>
          <FloatLabel variant="on">
            <Select
              v-model="ficha.faixa_renda"
              inputId="faixa_renda"
              :options="FAIXAS_RENDA"
              optionLabel="label"
              optionValue="value"
              showClear
              fluid
            />
            <label for="faixa_renda">Renda aproximada</label>
          </FloatLabel>
        </div>

        <template v-if="ficha.trabalha === false">
          <div class="grade">
            <FloatLabel variant="on">
              <DatePicker
                v-model="ficha.desempregado_desde"
                inputId="desempregado_desde"
                view="month"
                dateFormat="mm/yy"
                :maxDate="hoje"
                showIcon
                iconDisplay="input"
                fluid
              />
              <label for="desempregado_desde">Desempregado desde (mês/ano)</label>
            </FloatLabel>
          </div>

          <div class="pergunta">
            <span class="pergunta-label">Procura emprego?</span>
            <SelectButton v-model="ficha.procura_emprego" :options="SIM_NAO" optionLabel="label" optionValue="value" aria-label="Procura emprego?" />
          </div>

          <div v-if="ficha.procura_emprego === true" class="com-botao">
            <FloatLabel variant="on" class="flex-1">
              <Select
                v-model="ficha.area_emprego_id"
                inputId="area_emprego"
                :options="opcoes.areas"
                optionLabel="nome"
                optionValue="id"
                filter
                showClear
                fluid
              />
              <label for="area_emprego">Área em que procura emprego</label>
            </FloatLabel>
            <IconButton icon="pi pi-plus" aria-label="Outra área (cadastrar)" @click="novaArea" />
          </div>
        </template>
      </section>

      <section class="secao">
        <h3 class="secao-titulo"><i class="pi pi-heart" /> Filhos</h3>
        <div class="grade">
          <FloatLabel variant="on">
            <InputNumber v-model="ficha.qtd_filhos" inputId="qtd_filhos" :min="0" :max="30" showButtons fluid />
            <label for="qtd_filhos">Quantos filhos (crianças) em casa?</label>
          </FloatLabel>
        </div>

        <div v-for="(filho, i) in ficha.filhos" :key="i" class="filho-card">
          <div class="filho-header">
            <span class="filho-numero">Filho {{ i + 1 }}</span>
            <Tag v-if="filho.id" value="Já cadastrado(a)" severity="secondary" />
            <span class="flex-1" />
            <IconButton v-if="filho.id || filho.nome" icon="pi pi-times" aria-label="Limpar este filho" @click="limparFilho(filho)" />
          </div>
          <div class="grade">
            <FloatLabel variant="on" class="span-2">
              <AutoComplete
                :modelValue="filho.nome"
                :inputId="`filho-nome-${i}`"
                :suggestions="sugestoesFilho"
                optionLabel="nome"
                fluid
                @complete="buscarFilho($event, filho)"
                @update:modelValue="onNomeFilho(filho, $event)"
              />
              <label :for="`filho-nome-${i}`">Nome (digite para buscar se já tem cadastro)</label>
            </FloatLabel>
            <FloatLabel variant="on">
              <DatePicker
                v-model="filho.data_nascimento"
                :inputId="`filho-nasc-${i}`"
                dateFormat="dd/mm/yy"
                :maxDate="hoje"
                showIcon
                iconDisplay="input"
                fluid
              />
              <label :for="`filho-nasc-${i}`">Data de nascimento</label>
            </FloatLabel>
            <div class="com-botao">
              <FloatLabel variant="on" class="flex-1">
                <Select
                  v-model="filho.escola_id"
                  :inputId="`filho-escola-${i}`"
                  :options="opcoes.escolas"
                  optionLabel="nome"
                  optionValue="id"
                  filter
                  showClear
                  fluid
                />
                <label :for="`filho-escola-${i}`">Onde estuda</label>
              </FloatLabel>
              <IconButton icon="pi pi-plus" aria-label="Outra escola (cadastrar)" @click="novaEscola(filho)" />
            </div>
            <FloatLabel variant="on" class="span-2">
              <MultiSelect
                v-model="filho.oficina_ids"
                :inputId="`filho-oficinas-${i}`"
                :options="opcoes.oficinas"
                optionLabel="nome"
                optionValue="id"
                display="chip"
                filter
                fluid
                emptyMessage="Nenhuma oficina cadastrada (menu Social > Oficinas)"
              />
              <label :for="`filho-oficinas-${i}`">Oficinas que participa</label>
            </FloatLabel>
          </div>
        </div>
      </section>

      <section class="secao">
        <h3 class="secao-titulo"><i class="pi pi-palette" /> Oficinas e auxílios</h3>
        <div class="pergunta">
          <span class="pergunta-label">Participa de alguma oficina no Mesa?</span>
          <SelectButton v-model="ficha.participa_oficina" :options="SIM_NAO" optionLabel="label" optionValue="value" aria-label="Participa de oficina?" />
        </div>
        <FloatLabel v-if="ficha.participa_oficina === true" variant="on">
          <MultiSelect
            v-model="ficha.oficina_ids"
            inputId="oficinas"
            :options="opcoes.oficinas"
            optionLabel="nome"
            optionValue="id"
            display="chip"
            filter
            fluid
            emptyMessage="Nenhuma oficina cadastrada (menu Social > Oficinas)"
          />
          <label for="oficinas">Quais oficinas?</label>
        </FloatLabel>

        <div class="pergunta">
          <span class="pergunta-label">Recebe algum auxílio?</span>
          <SelectButton v-model="ficha.recebe_auxilio" :options="SIM_NAO" optionLabel="label" optionValue="value" aria-label="Recebe auxílio?" />
        </div>
        <div v-if="ficha.recebe_auxilio === true" class="com-botao">
          <FloatLabel variant="on" class="flex-1">
            <MultiSelect
              v-model="ficha.auxilio_ids"
              inputId="auxilios"
              :options="opcoes.auxilios"
              optionLabel="nome"
              optionValue="id"
              display="chip"
              filter
              fluid
            />
            <label for="auxilios">Quais auxílios?</label>
          </FloatLabel>
          <IconButton icon="pi pi-plus" aria-label="Outro auxílio (cadastrar)" @click="novoAuxilio" />
        </div>
      </section>

      <section class="secao">
        <h3 class="secao-titulo"><i class="pi pi-paperclip" /> Documentos</h3>
        <div class="com-botao">
          <FloatLabel variant="on" class="flex-1">
            <Select v-model="tipoDocumento" inputId="tipo-doc" :options="TIPOS_DOCUMENTO" optionLabel="label" optionValue="value" fluid />
            <label for="tipo-doc">Tipo do documento</label>
          </FloatLabel>
          <Button label="Anexar arquivo" icon="pi pi-upload" severity="success" class="btn-soft" @click="escolherArquivo" />
          <input ref="inputArquivo" type="file" :accept="ACCEPT_DOCUMENTO" multiple hidden @change="onArquivoSelecionado" />
        </div>
        <small class="ajuda">PDF, JPG, PNG ou WEBP, até 10 MB. Os arquivos são enviados ao salvar.</small>

        <div v-if="documentosVisiveis.length || documentosNovos.length" class="docs-lista">
          <div v-for="doc in documentosVisiveis" :key="doc.id" class="doc-item">
            <i :class="iconeDocumento(doc.mime_type)" class="doc-icone" />
            <div class="doc-info">
              <strong>{{ labelDe(TIPOS_DOCUMENTO, doc.tipo) }}</strong>
              <span class="ajuda">{{ doc.nome_original }} · {{ tamanhoArquivo(doc.tamanho) }}</span>
            </div>
            <IconButton icon="pi pi-trash" aria-label="Remover documento" @click="removerDocumentoAtual(doc)" />
          </div>
          <div v-for="(doc, i) in documentosNovos" :key="`novo-${i}`" class="doc-item novo">
            <i :class="iconeDocumento(doc.arquivo.type)" class="doc-icone" />
            <div class="doc-info">
              <strong>{{ labelDe(TIPOS_DOCUMENTO, doc.tipo) }} <Tag value="Novo" severity="success" /></strong>
              <span class="ajuda">{{ doc.arquivo.name }} · {{ tamanhoArquivo(doc.arquivo.size) }}</span>
            </div>
            <IconButton icon="pi pi-times" aria-label="Tirar da lista" @click="removerDocumentoNovo(doc)" />
          </div>
        </div>
      </section>

      <section class="secao">
        <h3 class="secao-titulo"><i class="pi pi-shopping-bag" /> Brechó</h3>
        <div class="grade">
          <FloatLabel variant="on">
            <InputNumber
              v-model="ficha.credito_brecho"
              inputId="credito_brecho"
              mode="currency"
              currency="BRL"
              locale="pt-BR"
              :min="0"
              fluid
            />
            <label for="credito_brecho">Valor liberado por ida</label>
          </FloatLabel>
        </div>
        <small class="ajuda">O valor volta inteiro a cada ida ao brechó (não acumula). O que passar disso a pessoa paga.</small>
      </section>

      <div class="actions-row">
        <Button label="Cancelar" severity="secondary" class="flex-1 btn-soft" @click="dialog = false" />
        <Button
          type="submit"
          :label="isEditing ? 'Salvar' : 'Cadastrar'"
          severity="success"
          :loading="loading"
          class="flex-1"
        />
      </div>
    </Form>

    <CadastroItemFormDialog
      v-model="cadastroItem.open"
      :tipo="cadastroItem.tipo"
      :titulo="cadastroItem.titulo"
      :label="cadastroItem.label"
      @saved="cadastroItem.onSaved"
    />
  </Dialog>
</template>

<style scoped>
.carregando {
  display: flex;
  justify-content: center;
  padding: 48px 0;
  font-size: 2rem;
}

.pessoa-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.secao {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.secao + .secao {
  border-top: 1px solid var(--p-content-border-color);
  padding-top: 18px;
}

.secao-titulo {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--p-text-muted-color);
}

.grade {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  gap: 12px;
}

/* Input (inline) e Select/DatePicker (inline-flex) alinham pela linha de base dentro do FloatLabel,
   o que desloca os campos lado a lado; como itens de flex ficam todos no topo, com a mesma altura. */
.pessoa-form :deep(.p-floatlabel) {
  display: flex;
  flex-direction: column;
}

/* Anula o margin-top global do 1º campo do diálogo (style.css): aqui cada seção/grade tem
   seu próprio "primeiro campo" e a margem desalinhava os campos lado a lado. */
.pessoa-form .secao :deep(.p-floatlabel:first-child) {
  margin-top: 0;
}

.span-2 {
  grid-column: span 2;
}

.pergunta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.pergunta-label {
  font-size: 15px;
  font-weight: 500;
}

.com-botao {
  display: flex;
  align-items: center;
  gap: 4px;
}

.filho-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border: 1px solid var(--p-content-border-color);
  border-radius: 12px;
  background: var(--p-content-hover-background);
}

.filho-header {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
}

.filho-numero {
  font-size: 13px;
  font-weight: 700;
  color: var(--p-text-muted-color);
}

.ajuda {
  color: var(--p-text-muted-color);
}

.sugestoes-titulo {
  padding: 8px 12px 4px;
  font-size: 12px;
  font-weight: 700;
  color: var(--p-text-muted-color);
}

.sugestao {
  display: flex;
  flex-direction: column;
}

.docs-lista {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.doc-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 8px 8px 12px;
  border: 1px solid var(--p-content-border-color);
  border-radius: 10px;
}

.doc-item.novo {
  border-style: dashed;
}

.doc-icone {
  font-size: 1.3rem;
  color: var(--brand);
}

.doc-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow-wrap: anywhere;
}

.actions-row {
  display: flex;
  gap: 8px;
}

.flex-1 {
  flex: 1;
  min-width: 0;
}

@media (max-width: 640px) {
  .grade {
    grid-template-columns: minmax(0, 1fr);
  }

  .span-2 {
    grid-column: auto;
  }
}
</style>
