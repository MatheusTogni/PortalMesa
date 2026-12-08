<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import ToggleSwitch from 'primevue/toggleswitch'
import { eventosApi } from '@/api/eventos.api'
import { useNotify } from '@/composables/useNotify'
import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import IconButton from '@/components/IconButton.vue'
import ComidaBebidaIcone from '@/components/ComidaBebidaIcone.vue'
import EventoFormDialog from '@/components/EventoFormDialog.vue'
import ProdutoFormDialog from '@/components/ProdutoFormDialog.vue'
import EventoResumoDialog from '@/components/EventoResumoDialog.vue'

const { notify } = useNotify()
const confirm = useConfirm()

const aba = ref('eventos')
const search = ref('')
const loading = ref(false)

const eventos = ref([])
const produtos = ref([])

const eventoFormOpen = ref(false)
const eventoEditando = ref(null)
const produtoFormOpen = ref(false)
const produtoEditando = ref(null)
const resumoOpen = ref(false)
const eventoResumo = ref(null)

const filtrar = (lista) => {
  const termo = search.value.trim().toLowerCase()
  return termo ? lista.filter((i) => i.nome.toLowerCase().includes(termo)) : lista
}
const eventosFiltrados = computed(() => filtrar(eventos.value))
const produtosFiltrados = computed(() => filtrar(produtos.value))

async function load() {
  loading.value = true
  try {
    if (aba.value === 'eventos') eventos.value = (await eventosApi.list()).data
    else produtos.value = (await eventosApi.listProdutos()).data
  } catch {
    notify('Erro ao carregar', 'error')
  } finally {
    loading.value = false
  }
}

function novo() {
  if (aba.value === 'eventos') {
    eventoEditando.value = null
    eventoFormOpen.value = true
  } else {
    produtoEditando.value = null
    produtoFormOpen.value = true
  }
}

function editarEvento(e) {
  eventoEditando.value = e
  eventoFormOpen.value = true
}

function editarProduto(p) {
  produtoEditando.value = p
  produtoFormOpen.value = true
}

function abrirResumo(e) {
  eventoResumo.value = e
  resumoOpen.value = true
}

async function alternarSituacao(e, aberto) {
  try {
    const { data } = await eventosApi.situacao(e.id, aberto)
    Object.assign(e, data)
    notify(aberto ? `"${e.nome}" aberto para vendas` : `"${e.nome}" fechado`)
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao alterar a situação', 'error')
  }
}

function onAjustado(resumo) {
  if (eventoResumo.value) eventoResumo.value.total = resumo.total
}

function excluirEvento(e) {
  confirm.require({
    message: `Excluir o evento "${e.nome}"? Tudo o que foi registrado nele também será apagado.`,
    header: 'Excluir evento',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await eventosApi.remove(e.id)
        notify('Evento excluído')
        load()
      } catch (err) {
        notify(err?.response?.data?.message ?? 'Erro ao excluir evento', 'error')
      }
    },
  })
}

function excluirProduto(p) {
  confirm.require({
    message: `Excluir o produto "${p.nome}"?`,
    header: 'Excluir produto',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await eventosApi.removeProduto(p.id)
        notify('Produto excluído')
        load()
      } catch (err) {
        notify(err?.response?.data?.message ?? 'Erro ao excluir produto', 'error')
      }
    },
  })
}

watch(aba, () => {
  search.value = ''
  load()
})

onMounted(load)
</script>

<template>
  <div class="eventos-admin">
    <Tabs v-model:value="aba" scrollable class="abas">
      <TabList>
        <Tab value="eventos"><i class="pi pi-ticket" /> Eventos</Tab>
        <Tab value="produtos"><i class="pi pi-box" /> Produtos</Tab>
      </TabList>
    </Tabs>

    <ListToolbar
      v-model:search="search"
      :search-placeholder="aba === 'eventos' ? 'Buscar evento...' : 'Buscar produto...'"
    >
      <template #actions>
        <Button
          :label="aba === 'eventos' ? 'Novo Evento' : 'Novo Produto'"
          icon="pi pi-plus"
          severity="success"
          @click="novo"
        />
      </template>
    </ListToolbar>

    <EmptyState v-if="loading" loading />

    <template v-else-if="aba === 'eventos'">
      <EmptyState v-if="eventosFiltrados.length === 0" icon="pi pi-ticket" message="Nenhum evento cadastrado" />
      <DataTable v-else :value="eventosFiltrados" :paginator="eventosFiltrados.length > 20" :rows="20" dataKey="id">
        <Column field="nome" header="Evento" />
        <Column header="Data" style="width: 120px">
          <template #body="{ data }">{{ formatDate(data.data) }}</template>
        </Column>
        <Column header="Situação" style="width: 160px">
          <template #body="{ data }">
            <label class="situacao">
              <ToggleSwitch :modelValue="data.aberto" @update:modelValue="(v) => alternarSituacao(data, v)" />
              <Tag :value="data.aberto ? 'Aberto' : 'Fechado'" :severity="data.aberto ? 'success' : 'secondary'" />
            </label>
          </template>
        </Column>
        <Column header="Total vendido" style="width: 140px">
          <template #body="{ data }">{{ formatCurrency(data.total) }}</template>
        </Column>
        <Column header="Ações" style="width: 150px">
          <template #body="{ data }">
            <div class="acoes">
              <IconButton tipo="consulta" icon="pi pi-chart-bar" aria-label="Resumo e ajustes" @click="abrirResumo(data)" />
              <IconButton tipo="grava" icon="pi pi-pencil" aria-label="Editar" @click="editarEvento(data)" />
              <IconButton tipo="exclui" icon="pi pi-trash" aria-label="Excluir" @click="excluirEvento(data)" />
            </div>
          </template>
        </Column>
      </DataTable>
    </template>

    <template v-else>
      <EmptyState v-if="produtosFiltrados.length === 0" icon="pi pi-box" message="Nenhum produto cadastrado" />
      <DataTable v-else :value="produtosFiltrados" :paginator="produtosFiltrados.length > 20" :rows="20" dataKey="id">
        <Column field="nome" header="Produto" />
        <Column header="Tipo" style="width: 130px">
          <template #body="{ data }">
            <span class="tipo">
              <ComidaBebidaIcone :tipo="data.tipo" />
              {{ data.tipo === 'comida' ? 'Comida' : 'Bebida' }}
            </span>
          </template>
        </Column>
        <Column header="Valor" style="width: 120px">
          <template #body="{ data }">{{ formatCurrency(data.valor) }}</template>
        </Column>
        <Column header="Situação" style="width: 110px">
          <template #body="{ data }">
            <Tag :value="data.ativo ? 'Ativo' : 'Inativo'" :severity="data.ativo ? 'success' : 'secondary'" />
          </template>
        </Column>
        <Column header="Ações" style="width: 110px">
          <template #body="{ data }">
            <div class="acoes">
              <IconButton tipo="grava" icon="pi pi-pencil" aria-label="Editar" @click="editarProduto(data)" />
              <IconButton tipo="exclui" icon="pi pi-trash" aria-label="Excluir" @click="excluirProduto(data)" />
            </div>
          </template>
        </Column>
      </DataTable>
    </template>

    <EventoFormDialog
      v-model="eventoFormOpen"
      :evento="eventoEditando"
      @saved="notify(eventoEditando ? 'Evento atualizado!' : 'Evento cadastrado!'); load()"
    />
    <ProdutoFormDialog
      v-model="produtoFormOpen"
      :produto="produtoEditando"
      @saved="notify(produtoEditando ? 'Produto atualizado!' : 'Produto cadastrado!'); load()"
    />
    <EventoResumoDialog v-model="resumoOpen" :evento="eventoResumo" ajustavel @ajustado="onAjustado" />
  </div>
</template>

<style scoped>
.eventos-admin {
  display: flex;
  flex-direction: column;
}

.abas {
  margin-bottom: 16px;
}

.abas i {
  margin-right: 6px;
}

.situacao {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.tipo {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.acoes {
  display: flex;
}
</style>
