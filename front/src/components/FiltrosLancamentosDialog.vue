<script setup>
import { ref, computed } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import SelectButton from 'primevue/selectbutton'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import Select from 'primevue/select'
import Chip from 'primevue/chip'
import CampoIcone from '@/components/CampoIcone.vue'
import IconButton from '@/components/IconButton.vue'
import { filtrosExtrasVazios, labelValorComSinal, opcoesDeConta } from '@/utils/filtros-financeiro'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  filtros: { type: Object, required: true },
  contas: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:modelValue', 'apply'])

const opcoesConta = computed(() => opcoesDeConta(props.contas))

const opcoesNota = [
  { label: 'Todas', value: null },
  { label: 'Com nota', value: 'com' },
  { label: 'Sem nota', value: 'sem' },
]

// structuredClone recusa os proxies reativos do Vue; os filtros só têm números, textos e listas.
const copiar = (filtros) => JSON.parse(JSON.stringify(filtros))

const form = ref(filtrosExtrasVazios())
const novoValor = ref(null)
const novoTexto = ref('')

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const faixaInvalida = computed(
  () => form.value.valorMin != null && form.value.valorMax != null && form.value.valorMin > form.value.valorMax,
)

function aoAbrir() {
  form.value = copiar({ ...filtrosExtrasVazios(), ...props.filtros })
  novoValor.value = null
  novoTexto.value = ''
}

function adicionarValor() {
  const v = novoValor.value
  if (v == null || v === 0) return
  if (!form.value.excluirValores.includes(v)) form.value.excluirValores.push(v)
  novoValor.value = null
}

function adicionarTexto() {
  const t = novoTexto.value.replaceAll('|', ' ').trim()
  if (!t) return
  if (!form.value.excluirTextos.some((x) => x.toLowerCase() === t.toLowerCase())) form.value.excluirTextos.push(t)
  novoTexto.value = ''
}

function limpar() {
  form.value = filtrosExtrasVazios()
  novoValor.value = null
  novoTexto.value = ''
}

function aplicar() {
  if (faixaInvalida.value) return
  adicionarValor()
  adicionarTexto()
  form.value.documento = form.value.documento.trim()
  emit('apply', copiar(form.value))
  visible.value = false
}
</script>

<template>
  <Dialog v-model:visible="visible" modal :draggable="false" :style="{ width: '440px' }" @show="aoAbrir">
    <template #header><span class="font-bold">Mais filtros</span></template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="visible = false" />
    </template>

    <section class="secao">
      <h3 class="secao-titulo">Conta</h3>
      <FloatLabel variant="in">
        <IconField>
          <CampoIcone campo="conta_bancaria" />
          <Select inputId="filtroConta" v-model="form.conta" :options="opcoesConta" optionLabel="label" optionValue="value" fluid />
        </IconField>
        <label for="filtroConta">Conta</label>
      </FloatLabel>
    </section>

    <section class="secao">
      <h3 class="secao-titulo">Nota fiscal</h3>
      <SelectButton v-model="form.nota" :options="opcoesNota" optionLabel="label" optionValue="value" :allowEmpty="false" />
      <small class="ajuda">"Sem nota" mostra só as saídas sem nota anexada.</small>
    </section>

    <section class="secao">
      <h3 class="secao-titulo">Documento</h3>
      <FloatLabel variant="in">
        <IconField>
          <CampoIcone campo="documento" />
          <InputText id="filtroDocumento" v-model="form.documento" maxlength="60" fluid @keydown.enter.prevent="aplicar" />
        </IconField>
        <label for="filtroDocumento">Número do documento (contém)</label>
      </FloatLabel>
    </section>

    <section class="secao">
      <h3 class="secao-titulo">Faixa de valor</h3>
      <div class="linha-dupla">
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="valor" />
            <InputNumber id="filtroValorMin" v-model="form.valorMin" mode="currency" currency="BRL" locale="pt-BR" :min="0" fluid />
          </IconField>
          <label for="filtroValorMin">Mínimo</label>
        </FloatLabel>
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="valor" />
            <InputNumber id="filtroValorMax" v-model="form.valorMax" mode="currency" currency="BRL" locale="pt-BR" :min="0" fluid />
          </IconField>
          <label for="filtroValorMax">Máximo</label>
        </FloatLabel>
      </div>
      <small v-if="faixaInvalida" class="erro">O mínimo não pode ser maior que o máximo.</small>
      <small v-else class="ajuda">Vale para entradas e saídas (sem olhar o sinal).</small>
    </section>

    <section class="secao">
      <h3 class="secao-titulo">Esconder valores</h3>
      <div class="linha-adicionar">
        <FloatLabel variant="in" class="flex-1">
          <IconField>
            <CampoIcone campo="valor" />
            <InputNumber
              id="filtroEsconderValor"
              v-model="novoValor"
              mode="currency"
              currency="BRL"
              locale="pt-BR"
              fluid
              @keydown.enter.prevent="adicionarValor"
            />
          </IconField>
          <label for="filtroEsconderValor">Valor (negativo = saída)</label>
        </FloatLabel>
        <IconButton icon="pi pi-plus" tipo="grava" aria-label="Adicionar valor" @click="adicionarValor" />
      </div>
      <small class="ajuda">30 esconde entradas de R$ 30,00; −30 esconde saídas de R$ 30,00.</small>
      <div v-if="form.excluirValores.length" class="chips">
        <Chip
          v-for="(v, i) in form.excluirValores"
          :key="v"
          :label="labelValorComSinal(v)"
          removable
          :class="v < 0 ? 'chip-saida' : 'chip-entrada'"
          @remove="form.excluirValores.splice(i, 1)"
        />
      </div>
    </section>

    <section class="secao">
      <h3 class="secao-titulo">Esconder por texto</h3>
      <div class="linha-adicionar">
        <FloatLabel variant="in" class="flex-1">
          <IconField>
            <CampoIcone campo="texto" />
            <InputText id="filtroEsconderTexto" v-model="novoTexto" maxlength="60" fluid @keydown.enter.prevent="adicionarTexto" />
          </IconField>
          <label for="filtroEsconderTexto">Texto no nome ou histórico</label>
        </FloatLabel>
        <IconButton icon="pi pi-plus" tipo="grava" aria-label="Adicionar texto" @click="adicionarTexto" />
      </div>
      <div v-if="form.excluirTextos.length" class="chips">
        <Chip
          v-for="(t, i) in form.excluirTextos"
          :key="t"
          :label="t"
          removable
          @remove="form.excluirTextos.splice(i, 1)"
        />
      </div>
    </section>

    <!-- No rodapé do Dialog os botões ficam visíveis enquanto o conteúdo rola. -->
    <template #footer>
      <div class="actions-row">
        <Button label="Limpar" severity="danger" class="btn-soft" @click="limpar" />
        <span class="flex-1" />
        <Button label="Fechar" severity="danger" @click="visible = false" />
        <Button label="Aplicar" :disabled="faixaInvalida" @click="aplicar" />
      </div>
    </template>
  </Dialog>
</template>

<style scoped>
.secao {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--p-content-border-color);
}

.secao-titulo {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-h);
}

.ajuda {
  color: var(--p-text-muted-color);
}

.erro {
  color: var(--p-red-600);
}

.linha-dupla {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.linha-adicionar {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* O style.css dá margem ao primeiro campo do diálogo; aqui os campos ficam lado a lado e devem alinhar. */
.secao .linha-dupla > .p-floatlabel:first-child,
.secao .linha-adicionar > .p-floatlabel:first-child {
  margin-top: 0;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip-entrada {
  color: var(--p-green-700);
}

.chip-saida {
  color: var(--p-red-700);
}

.actions-row {
  display: flex;
  gap: 8px;
  width: 100%;
  padding-top: 16px;
  border-top: 1px solid var(--p-content-border-color);
}

.secao:last-of-type {
  border-bottom: 0;
  margin-bottom: 0;
}

.flex-1 {
  flex: 1;
}

@media (max-width: 480px) {
  .linha-dupla {
    grid-template-columns: 1fr;
  }
}
</style>
