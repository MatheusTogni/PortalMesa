<script setup>
import { ref, computed, watch } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import ComidaBebidaIcone from '@/components/ComidaBebidaIcone.vue'
import EmptyState from '@/components/EmptyState.vue'
import { eventosApi } from '@/api/eventos.api'
import { useNotify } from '@/composables/useNotify'
import { formatCurrency } from '@/utils/currency'

// `ajustavel` = admin: botões −/+ por produto para corrigir o que o vendedor registrou errado.
const props = defineProps({
  modelValue: Boolean,
  evento: { type: Object, default: null },
  ajustavel: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'ajustado'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const resumo = ref({ itens: [], total: 0 })
const produtos = ref([])
const loading = ref(false)
const salvando = ref(false)

const grupos = computed(() => [
  { tipo: 'comida', label: 'Comidas' },
  { tipo: 'bebida', label: 'Bebidas' },
].map((g) => ({ ...g, itens: linhas.value.filter((i) => i.tipo === g.tipo) }))
  .filter((g) => g.itens.length))

// No ajuste, aparecem também os produtos ativos ainda sem venda (para somar um que faltou).
const linhas = computed(() => {
  if (!props.ajustavel) return resumo.value.itens
  const vendidos = new Set(resumo.value.itens.map((i) => i.produto_id))
  const semVenda = produtos.value
    .filter((p) => p.ativo && !vendidos.has(p.id))
    .map((p) => ({ produto_id: p.id, nome: p.nome, tipo: p.tipo, quantidade: 0, total: 0 }))
  return [...resumo.value.itens, ...semVenda]
})

const totalItens = computed(() => resumo.value.itens.reduce((s, i) => s + i.quantidade, 0))

async function load() {
  loading.value = true
  try {
    const [r, p] = await Promise.all([
      eventosApi.resumo(props.evento.id),
      props.ajustavel ? eventosApi.listProdutos() : Promise.resolve({ data: [] }),
    ])
    resumo.value = r.data
    produtos.value = p.data
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao carregar resumo', 'error')
    dialog.value = false
  } finally {
    loading.value = false
  }
}

async function ajustar(item, quantidade) {
  salvando.value = true
  try {
    const { data } = await eventosApi.ajustar(props.evento.id, item.produto_id, quantidade)
    resumo.value = data
    emit('ajustado', data)
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao ajustar', 'error')
  } finally {
    salvando.value = false
  }
}

watch(() => props.modelValue, (open) => { if (open && props.evento) load() })
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '520px' }" :breakpoints="{ '560px': '95vw' }">
    <template #header>
      <span class="font-bold">Resumo · {{ evento?.nome }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="dialog = false" />
    </template>

    <EmptyState v-if="loading" loading />

    <template v-else>
      <div class="total-box">
        <span class="total-label">Total vendido</span>
        <span class="total-valor">{{ formatCurrency(resumo.total) }}</span>
        <span class="total-itens">{{ totalItens }} {{ totalItens === 1 ? 'item' : 'itens' }}</span>
      </div>

      <EmptyState v-if="linhas.length === 0" icon="pi pi-inbox" message="Nada vendido ainda" />

      <div v-for="g in grupos" :key="g.tipo" class="grupo">
        <h4 class="grupo-titulo"><ComidaBebidaIcone :tipo="g.tipo" /> {{ g.label }}</h4>
        <div v-for="item in g.itens" :key="item.produto_id" class="linha">
          <span class="linha-nome">{{ item.nome }}</span>
          <template v-if="ajustavel">
            <IconButton
              tipo="exclui" icon="pi pi-minus"
              aria-label="Retirar 1"
              :disabled="salvando || item.quantidade <= 0"
              @click="ajustar(item, -1)"
            />
            <span class="linha-qtd">{{ item.quantidade }}</span>
            <IconButton tipo="grava" icon="pi pi-plus" aria-label="Somar 1" :disabled="salvando" @click="ajustar(item, 1)" />
          </template>
          <span v-else class="linha-qtd">{{ item.quantidade }}×</span>
          <span class="linha-total">{{ formatCurrency(item.total) }}</span>
        </div>
      </div>

      <p v-if="ajustavel" class="dica">Use − e + para corrigir o que foi registrado errado. Cada toque grava na hora.</p>

      <Button label="Fechar" severity="danger" class="w-full mt-3" @click="dialog = false" />
    </template>
  </Dialog>
</template>

<style scoped>
.total-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 16px;
  margin-bottom: 16px;
  border-radius: 14px;
  background: rgba(34, 197, 94, 0.1);
}

.total-label {
  font-size: 0.9rem;
  color: var(--p-text-muted-color);
}

.total-valor {
  font-size: 2rem;
  font-weight: 800;
  color: var(--p-green-600);
}

.total-itens {
  color: var(--p-text-muted-color);
}

.grupo + .grupo {
  margin-top: 12px;
}

.grupo-titulo {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 6px;
  font-size: 0.95rem;
  color: var(--p-text-muted-color);
}

.linha {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  border-bottom: 1px solid var(--border);
}

.linha-nome {
  flex: 1;
  font-weight: 600;
}

.linha-qtd {
  min-width: 36px;
  text-align: center;
  font-weight: 700;
}

.linha-total {
  min-width: 96px;
  text-align: right;
}

.dica {
  margin: 12px 0 0;
  font-size: 0.85rem;
  color: var(--p-text-muted-color);
}

.w-full {
  width: 100%;
}

.mt-3 {
  margin-top: 16px;
}
</style>
