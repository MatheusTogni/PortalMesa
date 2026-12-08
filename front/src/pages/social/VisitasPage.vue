<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { socialApi } from '@/api/social.api'
import { useNotify } from '@/composables/useNotify'
import { formatDateTime } from '@/utils/date'
import ListToolbar from '@/components/ListToolbar.vue'
import EmptyState from '@/components/EmptyState.vue'
import IconButton from '@/components/IconButton.vue'
import VisitaFormDialog from '@/components/VisitaFormDialog.vue'

const router = useRouter()
const { notify } = useNotify()
const confirm = useConfirm()

const loading = ref(false)
const visitas = ref([])
const search = ref('')
const formOpen = ref(false)
const editando = ref(null)

const filtradas = computed(() => {
  const termo = search.value.trim().toLowerCase()
  if (!termo) return visitas.value
  return visitas.value.filter((v) => v.pessoa_nome.toLowerCase().includes(termo))
})

async function load() {
  loading.value = true
  try {
    const { data } = await socialApi.listVisitas()
    visitas.value = data
  } catch {
    notify('Erro ao carregar visitas', 'error')
  } finally {
    loading.value = false
  }
}

function abrirNova() {
  editando.value = null
  formOpen.value = true
}

function abrirEditar(visita) {
  editando.value = visita
  formOpen.value = true
}

function onSalva() {
  notify(editando.value ? 'Visita atualizada!' : 'Visita registrada!')
  load()
}

function confirmarExclusao(visita) {
  confirm.require({
    message: `Excluir a visita a ${visita.pessoa_nome} de ${formatDateTime(visita.data_hora)}?`,
    header: 'Excluir Visita',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: async () => {
      try {
        await socialApi.removeVisita(visita.id)
        notify('Visita excluída')
        load()
      } catch {
        notify('Erro ao excluir visita', 'error')
      }
    },
  })
}

onMounted(load)
</script>

<template>
  <div class="visitas-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar por pessoa...">
      <template #actions>
        <Button label="Registrar Visita" icon="pi pi-plus" severity="success" @click="abrirNova" />
      </template>
    </ListToolbar>

    <EmptyState v-if="loading" loading />

    <EmptyState v-else-if="filtradas.length === 0" icon="pi pi-home" message="Nenhuma visita registrada" />

    <DataTable v-else :value="filtradas" :paginator="filtradas.length > 20" :rows="20" dataKey="id">
      <Column header="Data e hora">
        <template #body="{ data }"><span class="nowrap">{{ formatDateTime(data.data_hora) }}</span></template>
      </Column>
      <Column header="Pessoa">
        <template #body="{ data }">
          <a class="link-pessoa" @click="router.push(`/social/pessoas/${data.pessoa_id}`)">{{ data.pessoa_nome }}</a>
        </template>
      </Column>
      <Column header="Relato">
        <template #body="{ data }"><span class="relato">{{ data.relato }}</span></template>
      </Column>
      <Column header="Registrado por">
        <template #body="{ data }">{{ data.usuario_nome || '—' }}</template>
      </Column>
      <Column header="Ações">
        <template #body="{ data }">
          <div class="acoes">
            <IconButton tipo="grava" icon="pi pi-pencil" aria-label="Editar" @click="abrirEditar(data)" />
            <IconButton tipo="exclui" icon="pi pi-trash" aria-label="Excluir" @click="confirmarExclusao(data)" />
          </div>
        </template>
      </Column>
    </DataTable>

    <VisitaFormDialog v-model="formOpen" :visita="editando" @saved="onSalva" />
  </div>
</template>

<style scoped>
.visitas-page {
  display: flex;
  flex-direction: column;
}

.link-pessoa {
  color: var(--brand);
  cursor: pointer;
  font-weight: 600;
  white-space: nowrap;
}

.nowrap {
  white-space: nowrap;
}

.relato {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}

.acoes {
  display: flex;
}
</style>
