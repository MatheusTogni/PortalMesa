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
  // Incrementado pela página ao substituir o arquivo, para recarregar a prévia.
  versao: { type: Number, default: 0 },
  enviando: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'substituir', 'removida'])

const confirm = useConfirm()
const { notify } = useNotify()

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const url = ref(null)
const carregando = ref(false)
const ehPdf = computed(() => props.lancamento?.nf_mime_type === 'application/pdf')

function liberarUrl() {
  if (url.value) URL.revokeObjectURL(url.value)
  url.value = null
}

async function carregar() {
  liberarUrl()
  if (!props.lancamento?.nf_nome) return
  carregando.value = true
  try {
    const { data } = await financeiroApi.baixarNota(props.lancamento.id)
    url.value = URL.createObjectURL(data)
  } catch {
    notify('Erro ao abrir a nota fiscal', 'error')
  } finally {
    carregando.value = false
  }
}

watch(
  () => [props.modelValue, props.versao],
  ([aberto]) => (aberto ? carregar() : liberarUrl()),
)

function baixar() {
  if (!url.value) return
  const link = document.createElement('a')
  link.href = url.value
  link.download = props.lancamento.nf_nome
  link.click()
}

function confirmarExclusao() {
  confirm.require({
    message: `Excluir a nota fiscal "${props.lancamento.nf_nome}"?`,
    header: 'Excluir Nota Fiscal',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await financeiroApi.removerNota(props.lancamento.id)
        notify('Nota fiscal excluída')
        emit('removida', props.lancamento.id)
        visible.value = false
      } catch (err) {
        notify(err?.response?.data?.message ?? 'Erro ao excluir a nota fiscal', 'error')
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
        <span class="nome-arquivo">{{ lancamento?.nf_nome }}</span>
      </div>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="visible = false" />
    </template>

    <div class="previa">
      <ProgressSpinner v-if="carregando" style="width: 48px; height: 48px" />
      <template v-else-if="url">
        <iframe v-if="ehPdf" :src="url" title="Nota fiscal" class="previa-pdf" />
        <img v-else :src="url" alt="Nota fiscal" class="previa-imagem" />
      </template>
    </div>

    <template #footer>
      <div class="acoes">
        <Button label="Excluir" icon="pi pi-trash" severity="danger" class="btn-soft" @click="confirmarExclusao" />
        <Button
          label="Substituir"
          icon="pi pi-upload"
          severity="success"
          class="btn-soft"
          :loading="enviando"
          @click="emit('substituir', lancamento)"
        />
        <Button label="Baixar" icon="pi pi-download" class="btn-soft" :disabled="!url" @click="baixar" />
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
}

@media (max-width: 480px) {
  .acoes > * {
    flex: 1 1 calc(50% - 4px);
  }
}
</style>
