<script setup>
import { ref, computed, watch } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'
import { useConfirm } from 'primevue/useconfirm'
import IconButton from '@/components/IconButton.vue'
import { financeiroApi } from '@/api/financeiro.api'
import { useNotify } from '@/composables/useNotify'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  lancamento: { type: Object, default: null },
  // Incrementado pela página depois de anexar arquivos, para recarregar a lista.
  versao: { type: Number, default: 0 },
  enviando: { type: Boolean, default: false },
  progresso: { type: String, default: '' },
  somenteLeitura: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'adicionar', 'alteradas'])

const confirm = useConfirm()
const { notify } = useNotify()

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const notas = ref([])
const indice = ref(0)
const urls = ref({})
const carregandoLista = ref(false)
const carregandoArquivo = ref(false)

const atual = computed(() => notas.value[indice.value] ?? null)
const urlAtual = computed(() => (atual.value ? urls.value[atual.value.id] : null))
const ehPdf = computed(() => atual.value?.mime_type === 'application/pdf')

function liberarUrls() {
  Object.values(urls.value).forEach((u) => URL.revokeObjectURL(u))
  urls.value = {}
}

async function carregarArquivo() {
  const nota = atual.value
  if (!nota || urls.value[nota.id]) return
  carregandoArquivo.value = true
  try {
    const { data } = await financeiroApi.baixarNota(nota.id)
    urls.value = { ...urls.value, [nota.id]: URL.createObjectURL(data) }
  } catch {
    notify('Erro ao abrir o arquivo da nota fiscal', 'error')
  } finally {
    carregandoArquivo.value = false
  }
}

async function carregarLista({ irParaNovos = false } = {}) {
  if (!props.lancamento) return
  const anteriores = notas.value.length
  carregandoLista.value = true
  try {
    const { data } = await financeiroApi.notas(props.lancamento.id)
    notas.value = data
    emit('alteradas', props.lancamento.id, data.length)
    if (irParaNovos && data.length > anteriores) indice.value = anteriores
    else if (indice.value >= data.length) indice.value = Math.max(data.length - 1, 0)
  } catch {
    notify('Erro ao carregar a nota fiscal', 'error')
  } finally {
    carregandoLista.value = false
  }
}

watch(
  () => props.modelValue,
  (aberto) => {
    liberarUrls()
    notas.value = []
    indice.value = 0
    if (aberto) carregarLista()
  },
)

watch(
  () => props.versao,
  () => {
    if (props.modelValue) carregarLista({ irParaNovos: true })
  },
)

watch(atual, carregarArquivo)

function baixar() {
  if (!urlAtual.value) return
  const link = document.createElement('a')
  link.href = urlAtual.value
  link.download = atual.value.nome
  link.click()
}

function confirmarExclusao() {
  const nota = atual.value
  if (!nota) return
  confirm.require({
    message: `Excluir o arquivo "${nota.nome}"?`,
    header: 'Excluir Arquivo da Nota',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await financeiroApi.removerNota(nota.id)
        notify('Arquivo excluído')
        if (urls.value[nota.id]) URL.revokeObjectURL(urls.value[nota.id])
        notas.value = notas.value.filter((n) => n.id !== nota.id)
        if (indice.value >= notas.value.length) indice.value = Math.max(notas.value.length - 1, 0)
        emit('alteradas', props.lancamento.id, notas.value.length)
        if (!notas.value.length) visible.value = false
      } catch (err) {
        notify(err?.response?.data?.message ?? 'Erro ao excluir o arquivo', 'error')
      }
    },
  })
}
</script>

<template>
  <Dialog v-model:visible="visible" modal :draggable="false" :style="{ width: '720px' }" :breakpoints="{ '760px': '95vw' }">
    <template #header>
      <div class="titulo">
        <span class="font-bold">Nota fiscal</span>
        <span class="nome-arquivo">{{ atual?.nome }}</span>
      </div>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="visible = false" />
    </template>

    <div v-if="notas.length > 1" class="folhas">
      <IconButton icon="pi pi-chevron-left" aria-label="Arquivo anterior" :disabled="indice === 0" @click="indice--" />
      <div class="folhas-lista">
        <button
          v-for="(n, i) in notas"
          :key="n.id"
          type="button"
          class="folha"
          :class="{ ativa: i === indice }"
          :aria-label="`Arquivo ${i + 1}: ${n.nome}`"
          @click="indice = i"
        >
          <i :class="n.mime_type === 'application/pdf' ? 'pi pi-file-pdf' : 'pi pi-image'" />
          {{ i + 1 }}
        </button>
      </div>
      <IconButton
        icon="pi pi-chevron-right"
        aria-label="Próximo arquivo"
        :disabled="indice >= notas.length - 1"
        @click="indice++"
      />
    </div>

    <div class="previa">
      <ProgressSpinner v-if="carregandoLista || carregandoArquivo" style="width: 48px; height: 48px" />
      <template v-else-if="urlAtual">
        <iframe v-if="ehPdf" :src="urlAtual" title="Nota fiscal" class="previa-pdf" />
        <img v-else :src="urlAtual" alt="Nota fiscal" class="previa-imagem" />
      </template>
    </div>

    <template #footer>
      <div class="acoes">
        <Button v-if="!somenteLeitura" label="Excluir" icon="pi pi-trash" severity="danger" class="btn-soft" :disabled="!atual" @click="confirmarExclusao" />
        <Button
          v-if="!somenteLeitura"
          :label="enviando ? progresso || 'Enviando' : 'Adicionar arquivos'"
          icon="pi pi-plus"
          severity="success"
          class="btn-soft"
          :loading="enviando"
          @click="emit('adicionar', lancamento)"
        />
        <Button label="Baixar" icon="pi pi-download" class="btn-soft" :disabled="!urlAtual" @click="baixar" />
        <Button label="Fechar" severity="danger" @click="visible = false" />
      </div>
    </template>
  </Dialog>
</template>

<style scoped>
.titulo {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.nome-arquivo {
  font-size: 13px;
  color: var(--p-text-muted-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.folhas {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
}

.folhas-lista {
  display: flex;
  flex: 1;
  gap: 6px;
  overflow-x: auto;
  padding: 2px;
}

.folha {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding: 6px 12px;
  border-radius: 10px;
  border: 1px solid var(--p-content-border-color);
  background: transparent;
  color: var(--p-text-color);
  font-size: 14px;
  cursor: pointer;
}

.folha.ativa {
  background: color-mix(in srgb, var(--brand) 10%, transparent);
  border-color: var(--brand);
  color: var(--brand-dark);
  font-weight: 600;
}

.previa {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 240px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
}

.previa-imagem {
  display: block;
  max-width: 100%;
  max-height: 65vh;
  object-fit: contain;
}

.previa-pdf {
  width: 100%;
  height: 65vh;
  border: 0;
}

.acoes {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  width: 100%;
  padding-top: 16px;
  border-top: 1px solid var(--p-content-border-color);
}

@media (max-width: 480px) {
  .acoes > * {
    flex: 1 1 calc(50% - 4px);
  }
}
</style>
