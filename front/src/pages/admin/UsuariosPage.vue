<script setup>
import { ref, computed, onMounted } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { adminApi } from '@/api/admin.api'
import { useNotify } from '@/composables/useNotify'
import UsuarioFormDialog from '@/components/UsuarioFormDialog.vue'
import ListToolbar from '@/components/ListToolbar.vue'
import IconButton from '@/components/IconButton.vue'
import { modulosConfig } from '@/config/modulos.js'

const { notify } = useNotify()
const confirm = useConfirm()

const loading = ref(false)
const usuarios = ref([])
const search = ref('')

const usuarioFormOpen = ref(false)
const usuarioFormModo = ref('criar')
const usuarioSelecionado = ref(null)

const filteredUsuarios = computed(() => {
  const termo = search.value.trim().toLowerCase()
  if (!termo) return usuarios.value
  return usuarios.value.filter((u) => u.nome?.toLowerCase().includes(termo) || u.login?.toLowerCase().includes(termo))
})

async function loadData() {
  loading.value = true
  try {
    usuarios.value = await adminApi.getUsuarios()
  } catch {
    notify('Erro ao carregar dados', 'error')
  } finally {
    loading.value = false
  }
}

function openNovoUsuario() {
  usuarioSelecionado.value = null
  usuarioFormModo.value = 'criar'
  usuarioFormOpen.value = true
}

function openEditarUsuario(usuario) {
  usuarioSelecionado.value = usuario
  usuarioFormModo.value = 'editar'
  usuarioFormOpen.value = true
}

function openSenhaUsuario(usuario) {
  usuarioSelecionado.value = usuario
  usuarioFormModo.value = 'senha'
  usuarioFormOpen.value = true
}

function confirmDeleteUsuario(usuario) {
  confirm.require({
    message: `Tem certeza que deseja excluir o usuário "${usuario.nome}"?`,
    header: 'Excluir usuário',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' },
    accept: () => deletarUsuario(usuario),
  })
}

async function deletarUsuario(usuario) {
  try {
    await adminApi.removeUsuario(usuario.id)
    notify('Usuário excluído')
    await loadData()
  } catch {
    notify('Erro ao excluir usuário', 'error')
  }
}

function onUsuarioSalvo() {
  loadData()
}

onMounted(loadData)
</script>

<template>
  <div class="admin-page">
    <ListToolbar v-model:search="search" search-placeholder="Buscar por nome ou login...">
      <template #actions>
        <Button label="Novo Usuário" severity="success" icon="pi pi-user-plus" @click="openNovoUsuario" />
      </template>
    </ListToolbar>

    <div class="section-header">
      <h2 class="section-title">Usuários</h2>
      <span class="section-count">{{ filteredUsuarios.length }} usuário{{ filteredUsuarios.length !== 1 ? 's' : '' }}</span>
    </div>

    <DataTable :value="filteredUsuarios" dataKey="id">
      <Column field="nome" header="Nome" />
      <Column field="login" header="Login" />
      <Column header="Módulos">
        <template #body="{ data }">
          <div class="modulos-tags">
            <Tag
              v-for="m in data.modulos"
              :key="m"
              :value="modulosConfig[m]?.label ?? m"
              :style="{ background: `color-mix(in srgb, ${modulosConfig[m]?.cor ?? '#666'} 15%, transparent)`, color: modulosConfig[m]?.cor ?? '#666' }"
            />
          </div>
        </template>
      </Column>
      <Column header="Ações">
        <template #body="{ data }">
          <div class="usuario-acoes">
            <IconButton tipo="grava" icon="pi pi-pencil" aria-label="Editar" @click="openEditarUsuario(data)" />
            <IconButton tipo="seguranca" icon="pi pi-lock" aria-label="Trocar senha" @click="openSenhaUsuario(data)" />
            <IconButton tipo="exclui" icon="pi pi-trash" aria-label="Excluir" @click="confirmDeleteUsuario(data)" />
          </div>
        </template>
      </Column>
    </DataTable>

    <UsuarioFormDialog
      v-model="usuarioFormOpen"
      :usuario="usuarioSelecionado"
      :modo="usuarioFormModo"
      @saved="onUsuarioSalvo"
    />
  </div>
</template>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}

.section-title {
  font-size: 19px;
  font-weight: 700;
}

.section-count {
  font-size: 15px;
  color: var(--p-text-muted-color);
  background: var(--p-content-hover-background);
  border-radius: 20px;
  padding: 4px 12px;
}

.modulos-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 4px;
}

.usuario-acoes {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
</style>
