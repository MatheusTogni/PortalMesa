<script setup>
import { ref, computed, onMounted } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { socialApi } from '@/api/social.api'
import { useNotify } from '@/composables/useNotify'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import IconButton from '@/components/IconButton.vue'
import OficinaFormDialog from '@/components/OficinaFormDialog.vue'

const { notify } = useNotify()
const confirm = useConfirm()

const loading = ref(false)
const oficinas = ref([])
const search = ref('')
const formOpen = ref(false)
const editando = ref(null)

const filtradas = computed(() => {
  const termo = search.value.trim().toLowerCase()
  if (!termo) return oficinas.value
  return oficinas.value.filter((o) => o.nome.toLowerCase().includes(termo))
})

async function load() {
  loading.value = true
  try {
    const { data } = await socialApi.listOficinas()
    oficinas.value = data
  } catch {
    notify('Erro ao carregar oficinas', 'error')
  } finally {
    loading.value = false
  }
}

function abrirNova() {
  editando.value = null
  formOpen.value = true
}

function abrirEditar(oficina) {
  editando.value = oficina
  formOpen.value = true
}

function onSalva() {
  notify(editando.value ? 'Oficina atualizada!' : 'Oficina cadastrada!')
  load()
}

function confirmarExclusao(oficina) {
  const vinculos = oficina.total_pessoas
    ? ` ${oficina.total_pessoas} ${oficina.total_pessoas === 1 ? 'pessoa participa' : 'pessoas participam'} dela e o vínculo será removido.`
    : ''
  confirm.require({
    message: `Excluir a oficina "${oficina.nome}"?${vinculos}`,
    header: 'Excluir Oficina',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await socialApi.removeOficina(oficina.id)
        notify('Oficina excluída')
        load()
      } catch {
        notify('Erro ao excluir oficina', 'error')
      }
    },
  })
}

onMounted(load)
</script>

<template>
  <div class="oficinas-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar oficina...">
      <template #actions>
        <Button label="Nova Oficina" icon="pi pi-plus" severity="success" @click="abrirNova" />
      </template>
    </ListToolbar>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="filtradas.length === 0" icon="pi pi-palette" message="Nenhuma oficina cadastrada" />

    <DataTable v-else :value="filtradas" dataKey="id">
      <Column field="nome" header="Nome" />
      <Column header="Descrição">
        <template #body="{ data }">{{ data.descricao || '—' }}</template>
      </Column>
      <Column field="total_pessoas" header="Participantes" />
      <Column header="Ações">
        <template #body="{ data }">
          <div class="acoes">
            <IconButton icon="pi pi-pencil" aria-label="Editar" @click="abrirEditar(data)" />
            <IconButton icon="pi pi-trash" aria-label="Excluir" @click="confirmarExclusao(data)" />
          </div>
        </template>
      </Column>
    </DataTable>

    <OficinaFormDialog v-model="formOpen" :oficina="editando" @saved="onSalva" />
  </div>
</template>

<style scoped>
.oficinas-page {
  display: flex;
  flex-direction: column;
}

.acoes {
  display: flex;
}
</style>
