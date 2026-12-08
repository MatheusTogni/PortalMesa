<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { socialApi } from '@/api/social.api'
import { useNotify } from '@/composables/useNotify'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import IconButton from '@/components/IconButton.vue'
import CadastroItemFormDialog from '@/components/CadastroItemFormDialog.vue'

const TIPOS = [
  { value: 'escolas', label: 'Escolas', singular: 'escola', novo: 'Nova Escola', icon: 'pi pi-building-columns', aviso: 'As pessoas vinculadas ficarão sem escola.' },
  { value: 'auxilios', label: 'Auxílios', singular: 'auxílio', novo: 'Novo Auxílio', icon: 'pi pi-gift', aviso: 'Ele será removido da ficha de quem o recebe.' },
  { value: 'areas-emprego', label: 'Áreas de emprego', singular: 'área de emprego', novo: 'Nova Área', icon: 'pi pi-briefcase', aviso: 'As pessoas vinculadas ficarão sem área.' },
]

const { notify } = useNotify()
const confirm = useConfirm()

const tipo = ref(TIPOS[0].value)
const tipoAtual = computed(() => TIPOS.find((t) => t.value === tipo.value))
const itens = ref([])
const loading = ref(false)
const search = ref('')
const formOpen = ref(false)
const editando = ref(null)

const filtrados = computed(() => {
  const termo = search.value.trim().toLowerCase()
  if (!termo) return itens.value
  return itens.value.filter((i) => i.nome.toLowerCase().includes(termo))
})

async function load() {
  loading.value = true
  try {
    const { data } = await socialApi.listCadastro(tipo.value)
    itens.value = data
  } catch {
    notify('Erro ao carregar cadastros', 'error')
  } finally {
    loading.value = false
  }
}

function abrirNovo() {
  editando.value = null
  formOpen.value = true
}

function abrirEditar(item) {
  editando.value = item
  formOpen.value = true
}

function onSalvo() {
  notify(editando.value ? 'Item atualizado!' : 'Item cadastrado!')
  load()
}

function confirmarExclusao(item) {
  confirm.require({
    message: `Excluir "${item.nome}"? ${tipoAtual.value.aviso}`,
    header: `Excluir ${tipoAtual.value.singular}`,
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await socialApi.removeCadastro(tipo.value, item.id)
        notify('Item excluído')
        load()
      } catch {
        notify('Erro ao excluir item', 'error')
      }
    },
  })
}

watch(tipo, () => {
  search.value = ''
  load()
})

onMounted(load)
</script>

<template>
  <div class="cadastros-page">
    <Tabs v-model:value="tipo" scrollable class="cadastros-tabs">
      <TabList>
        <Tab v-for="t in TIPOS" :key="t.value" :value="t.value"><i :class="t.icon" /> {{ t.label }}</Tab>
      </TabList>
    </Tabs>

    <ListToolbar v-model:search="search" :search-placeholder="`Buscar ${tipoAtual.singular}...`">
      <template #actions>
        <Button :label="tipoAtual.novo" icon="pi pi-plus" severity="success" @click="abrirNovo" />
      </template>
    </ListToolbar>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="filtrados.length === 0" :icon="tipoAtual.icon" message="Nenhum item cadastrado" />

    <DataTable v-else :value="filtrados" :paginator="filtrados.length > 20" :rows="20" dataKey="id">
      <Column field="nome" header="Nome" />
      <Column header="Ações" style="width: 120px">
        <template #body="{ data }">
          <div class="acoes">
            <IconButton tipo="grava" icon="pi pi-pencil" aria-label="Editar" @click="abrirEditar(data)" />
            <IconButton tipo="exclui" icon="pi pi-trash" aria-label="Excluir" @click="confirmarExclusao(data)" />
          </div>
        </template>
      </Column>
    </DataTable>

    <CadastroItemFormDialog
      v-model="formOpen"
      :tipo="tipo"
      :item="editando"
      :titulo="editando ? `Editar ${tipoAtual.singular}` : tipoAtual.novo"
      @saved="onSalvo"
    />
  </div>
</template>

<style scoped>
.cadastros-page {
  display: flex;
  flex-direction: column;
}

.cadastros-tabs {
  margin-bottom: 16px;
}

.cadastros-tabs i {
  margin-right: 6px;
}

.acoes {
  display: flex;
}
</style>
