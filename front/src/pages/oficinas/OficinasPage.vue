<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import { oficinasApi } from '@/api/oficinas.api'
import { useNotify } from '@/composables/useNotify'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import IconButton from '@/components/IconButton.vue'
import OficinaFormDialog from '@/components/OficinaFormDialog.vue'

const router = useRouter()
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
    const { data } = await oficinasApi.list()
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
  confirm.require({
    message: `Excluir a oficina "${oficina.nome}"? As inscrições e todo o histórico de chamadas dela serão apagados. Para só parar de usar, edite e marque como encerrada.`,
    header: 'Excluir Oficina',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await oficinasApi.remove(oficina.id)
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

    <DataTable v-else :value="filtradas" dataKey="id" class="oficinas-table" @row-click="router.push(`/oficinas/${$event.data.id}`)">
      <Column header="Nome">
        <template #body="{ data }">
          {{ data.nome }}
          <Tag v-if="!data.ativa" value="Encerrada" severity="secondary" class="tag-status" />
        </template>
      </Column>
      <Column header="Dias e horário">
        <template #body="{ data }">{{ data.dias_horario || '—' }}</template>
      </Column>
      <Column header="Professores">
        <template #body="{ data }">{{ data.professores.map((p) => p.nome).join(', ') || '—' }}</template>
      </Column>
      <Column field="total_inscritos" header="Inscritos" />
      <Column header="Ações">
        <template #body="{ data }">
          <div class="acoes" @click.stop>
            <IconButton tipo="consulta" icon="pi pi-users" aria-label="Ver inscritos" @click="router.push(`/oficinas/${data.id}`)" />
            <IconButton tipo="grava" icon="pi pi-pencil" aria-label="Editar" @click="abrirEditar(data)" />
            <IconButton tipo="exclui" icon="pi pi-trash" aria-label="Excluir" @click="confirmarExclusao(data)" />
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

.oficinas-table :deep(tbody tr) {
  cursor: pointer;
}

.tag-status {
  margin-left: 6px;
}

.acoes {
  display: flex;
}
</style>
