<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import IconButton from '@/components/IconButton.vue'
import ComidaBebidaIcone from '@/components/ComidaBebidaIcone.vue'
import EmptyState from '@/components/EmptyState.vue'
import EventoResumoDialog from '@/components/EventoResumoDialog.vue'
import { eventosApi } from '@/api/eventos.api'
import { useNotify } from '@/composables/useNotify'
import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'

const CATEGORIAS = [
  { tipo: 'comida', label: 'Comidas' },
  { tipo: 'bebida', label: 'Bebidas' },
]

const route = useRoute()
const router = useRouter()
const { notify } = useNotify()

const evento = ref(null)
const produtos = ref([])
const loading = ref(true)
const categoria = ref('comida')
const carrinho = reactive({})
const conferirOpen = ref(false)
const resumoOpen = ref(false)
const registrando = ref(false)

const produtosDaCategoria = computed(() => produtos.value.filter((p) => p.tipo === categoria.value))

const itensCarrinho = computed(() =>
  produtos.value
    .filter((p) => carrinho[p.id] > 0)
    .map((p) => ({ ...p, quantidade: carrinho[p.id], subtotal: carrinho[p.id] * p.valor })),
)
const totalItens = computed(() => itensCarrinho.value.reduce((s, i) => s + i.quantidade, 0))
const totalValor = computed(() => itensCarrinho.value.reduce((s, i) => s + i.subtotal, 0))

const qtdNaCategoria = (tipo) =>
  itensCarrinho.value.filter((i) => i.tipo === tipo).reduce((s, i) => s + i.quantidade, 0)

function somar(produto, n = 1) {
  const atual = carrinho[produto.id] ?? 0
  carrinho[produto.id] = Math.min(999, Math.max(0, atual + n))
}

function limpar() {
  Object.keys(carrinho).forEach((k) => delete carrinho[k])
}

async function load() {
  loading.value = true
  try {
    const [e, p] = await Promise.all([eventosApi.get(route.params.id), eventosApi.cardapio(route.params.id)])
    evento.value = e.data
    produtos.value = p.data
    if (!p.data.some((x) => x.tipo === categoria.value) && p.data.length) categoria.value = p.data[0].tipo
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao abrir o evento', 'error')
    router.replace('/eventos')
  } finally {
    loading.value = false
  }
}

async function registrar() {
  registrando.value = true
  try {
    await eventosApi.registrar(
      evento.value.id,
      itensCarrinho.value.map((i) => ({ produto_id: i.id, quantidade: i.quantidade })),
    )
    notify(`Venda registrada: ${formatCurrency(totalValor.value)}`)
    limpar()
    conferirOpen.value = false
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao registrar a venda', 'error')
    conferirOpen.value = false
    await load()
  } finally {
    registrando.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="venda-page">
    <EmptyState v-if="loading" loading />

    <template v-else-if="evento">
      <div class="cabecalho">
        <div class="cabecalho-info">
          <span class="evento-nome">{{ evento.nome }}</span>
          <span class="evento-data"><i class="pi pi-calendar" /> {{ formatDate(evento.data) }}</span>
        </div>
        <Button label="Resumo" icon="pi pi-chart-bar" class="btn-soft" @click="resumoOpen = true" />
      </div>

      <div class="categorias">
        <button
          v-for="c in CATEGORIAS"
          :key="c.tipo"
          type="button"
          class="categoria"
          :class="{ ativa: categoria === c.tipo }"
          @click="categoria = c.tipo"
        >
          <ComidaBebidaIcone :tipo="c.tipo" class="categoria-icone" />
          <span>{{ c.label }}</span>
          <span v-if="qtdNaCategoria(c.tipo)" class="badge">{{ qtdNaCategoria(c.tipo) }}</span>
        </button>
      </div>

      <EmptyState
        v-if="produtosDaCategoria.length === 0"
        icon="pi pi-box"
        message="Nenhum produto cadastrado nesta categoria"
      />

      <div v-else class="grade">
        <div
          v-for="p in produtosDaCategoria"
          :key="p.id"
          class="produto"
          :class="{ selecionado: carrinho[p.id] > 0 }"
        >
          <button type="button" class="produto-toque" :aria-label="`Adicionar ${p.nome}`" @click="somar(p)">
            <span class="produto-nome">{{ p.nome }}</span>
            <span class="produto-valor">{{ formatCurrency(p.valor) }}</span>
          </button>
          <div class="contador">
            <button
              type="button"
              class="contador-btn"
              :disabled="!carrinho[p.id]"
              :aria-label="`Tirar 1 ${p.nome}`"
              @click="somar(p, -1)"
            >
              <i class="pi pi-minus" />
            </button>
            <span class="contador-qtd">{{ carrinho[p.id] ?? 0 }}</span>
            <button type="button" class="contador-btn mais" :aria-label="`Adicionar 1 ${p.nome}`" @click="somar(p)">
              <i class="pi pi-plus" />
            </button>
          </div>
        </div>
      </div>

      <div class="rodape">
        <div class="rodape-total">
          <span class="rodape-itens">{{ totalItens }} {{ totalItens === 1 ? 'item' : 'itens' }}</span>
          <span class="rodape-valor">{{ formatCurrency(totalValor) }}</span>
        </div>
        <IconButton
          v-if="totalItens"
          icon="pi pi-trash"
          aria-label="Limpar seleção"
          class="btn-limpar"
          @click="limpar"
        />
        <Button
          label="Registrar"
          icon="pi pi-check"
          severity="success"
          class="btn-registrar"
          :disabled="!totalItens"
          @click="conferirOpen = true"
        />
      </div>
    </template>

    <Dialog
      v-model:visible="conferirOpen"
      modal
      :draggable="false"
      :style="{ width: '460px' }"
      :breakpoints="{ '500px': '95vw' }"
    >
      <template #header>
        <span class="font-bold">Conferir venda</span>
      </template>
      <template #closebutton>
        <IconButton icon="pi pi-times" aria-label="Fechar" @click="conferirOpen = false" />
      </template>

      <div v-for="i in itensCarrinho" :key="i.id" class="conferir-linha">
        <span class="conferir-qtd">{{ i.quantidade }}×</span>
        <span class="conferir-nome">{{ i.nome }}</span>
        <span>{{ formatCurrency(i.subtotal) }}</span>
      </div>
      <div class="conferir-total">
        <span>Total</span>
        <span>{{ formatCurrency(totalValor) }}</span>
      </div>

      <div class="conferir-acoes">
        <Button label="Voltar" icon="pi pi-arrow-left" severity="danger" class="flex-1" @click="conferirOpen = false" />
        <Button
          label="Confirmar"
          icon="pi pi-check"
          severity="success"
          class="flex-1"
          :loading="registrando"
          @click="registrar"
        />
      </div>
    </Dialog>

    <EventoResumoDialog v-model="resumoOpen" :evento="evento" />
  </div>
</template>

<style scoped>
.venda-page {
  max-width: 960px;
  margin: 0 auto;
  padding-bottom: 110px;
}

.cabecalho {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.cabecalho-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.evento-nome {
  font-size: 1.25rem;
  font-weight: 800;
}

.evento-data {
  color: var(--p-text-muted-color);
  font-size: 0.9rem;
}

.categorias {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 14px;
}

.categoria {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 64px;
  border: 2px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  color: inherit;
  font: inherit;
  font-size: 1.15rem;
  font-weight: 700;
  cursor: pointer;
}

.categoria-icone {
  font-size: 1.6rem;
}

.categoria.ativa {
  border-color: #ea580c;
  background: #ea580c;
  color: #ffffff;
}

.badge {
  position: absolute;
  top: -8px;
  right: -6px;
  min-width: 26px;
  height: 26px;
  padding: 0 6px;
  border-radius: 13px;
  background: var(--p-green-600);
  color: #ffffff;
  font-size: 0.85rem;
  line-height: 26px;
}

.grade {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

@media (min-width: 640px) {
  .grade {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1024px) {
  .grade {
    grid-template-columns: repeat(4, 1fr);
  }
}

.produto {
  display: flex;
  flex-direction: column;
  border: 2px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  overflow: hidden;
}

.produto.selecionado {
  border-color: var(--p-green-500);
  background: rgba(34, 197, 94, 0.08);
}

.produto-toque {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 96px;
  padding: 14px 10px;
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: center;
  cursor: pointer;
}

.produto-toque:active {
  background: rgba(34, 197, 94, 0.15);
}

.produto-nome {
  font-size: 1.05rem;
  font-weight: 700;
}

.produto-valor {
  color: var(--p-text-muted-color);
  font-weight: 600;
}

.contador {
  display: flex;
  align-items: center;
  border-top: 1px solid var(--border);
}

.contador-btn {
  flex: 1;
  height: 52px;
  border: none;
  background: transparent;
  color: var(--p-red-500);
  font-size: 1.2rem;
  cursor: pointer;
}

.contador-btn.mais {
  color: var(--p-green-600);
}

.contador-btn:disabled {
  opacity: 0.3;
  cursor: default;
}

.contador-qtd {
  min-width: 44px;
  text-align: center;
  font-size: 1.3rem;
  font-weight: 800;
}

.rodape {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--border);
  background: var(--surface);
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.08);
}

.rodape-total {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.rodape-itens {
  font-size: 0.85rem;
  color: var(--p-text-muted-color);
}

.rodape-valor {
  font-size: 1.5rem;
  font-weight: 800;
}

.btn-registrar {
  min-width: 160px;
  min-height: 56px;
  font-size: 1.15rem;
}

.conferir-linha {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  border-bottom: 1px solid var(--border);
}

.conferir-qtd {
  min-width: 40px;
  font-weight: 800;
}

.conferir-nome {
  flex: 1;
}

.conferir-total {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  font-size: 1.3rem;
  font-weight: 800;
}

.conferir-acoes {
  display: flex;
  gap: 8px;
  margin-top: 18px;
}

.flex-1 {
  flex: 1;
}
</style>
