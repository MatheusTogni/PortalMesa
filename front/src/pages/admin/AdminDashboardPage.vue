<script setup>
import { ref, computed, onMounted } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import { adminApi } from '@/api/admin.api'
import { useNotify } from '@/composables/useNotify'
import UsuarioFormDialog from '@/components/UsuarioFormDialog.vue'
import IconButton from '@/components/IconButton.vue'

const { notify } = useNotify()
const confirm = useConfirm()

const loading = ref(false)
const resumo = ref(null)
const usuarios = ref([])

const usuarioFormOpen = ref(false)
const usuarioFormModo = ref('criar')
const usuarioSelecionado = ref(null)

const MODULO_LABELS = {
  roupas: 'Doação de Roupas',
  familias: 'Famílias',
  admin: 'Administração',
  esportes: 'Esportes',
  artes: 'Artes',
}

const statCards = computed(() => [
  { label: 'Pessoas (Roupas)', value: resumo.value?.roupas?.total_pessoas ?? '–', icon: 'pi pi-shopping-bag', color: '#7EB8FF', bg: 'rgba(126,184,255,0.12)' },
  { label: 'Peças doadas', value: resumo.value?.roupas?.total_pecas_doadas ?? '–', icon: 'pi pi-heart', color: '#FF9800', bg: 'rgba(255,152,0,0.12)' },
  { label: 'Famílias cadastradas', value: resumo.value?.familias?.total_familias ?? '–', icon: 'pi pi-home', color: '#4DB6AC', bg: 'rgba(77,182,172,0.12)' },
  { label: 'Membros vinculados', value: resumo.value?.familias?.membros_vinculados ?? '–', icon: 'pi pi-users', color: '#9C27B0', bg: 'rgba(156,39,176,0.12)' },
])

async function loadData() {
  loading.value = true
  try {
    const [resumoData, usuariosData] = await Promise.all([
      adminApi.getResumo(),
      adminApi.getUsuarios(),
    ])
    resumo.value = resumoData
    usuarios.value = usuariosData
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
    rejectProps: { label: 'Cancelar', severity: 'secondary', outlined: true },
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
    <div class="topbar">
      <div>
        <h1 class="page-title">Painel Administrativo</h1>
        <p class="page-sub">Relatórios consolidados e gestão de usuários</p>
      </div>
      <Button label="Novo Usuário" icon="pi pi-user-plus" severity="danger" @click="openNovoUsuario" />
    </div>

    <div class="stats-row">
      <div v-for="card in statCards" :key="card.label" class="stat-card">
        <div class="stat-card-icon" :style="{ background: card.bg }">
          <i :class="card.icon" :style="{ color: card.color }" />
        </div>
        <div class="stat-card-body">
          <span class="stat-value">{{ loading ? '–' : card.value }}</span>
          <span class="stat-label">{{ card.label }}</span>
        </div>
      </div>
    </div>

    <div class="section-header">
      <h2 class="section-title">Usuários</h2>
      <span class="section-count">{{ usuarios.length }} usuário{{ usuarios.length !== 1 ? 's' : '' }}</span>
    </div>

    <div class="table-scroll">
      <DataTable :value="usuarios" :loading="loading" class="usuarios-table">
        <Column field="nome" header="Nome" />
        <Column field="login" header="Login" />
        <Column header="Módulos">
          <template #body="{ data }">
            <div class="modulos-tags">
              <Tag v-for="m in data.modulos" :key="m" :value="MODULO_LABELS[m] ?? m" severity="danger" />
            </div>
          </template>
        </Column>
        <Column header="Ações" style="width: 140px">
          <template #body="{ data }">
            <div class="row-actions">
              <IconButton icon="pi pi-pencil" size="small" @click="openEditarUsuario(data)" />
              <IconButton icon="pi pi-lock" size="small" severity="secondary" @click="openSenhaUsuario(data)" />
              <IconButton icon="pi pi-trash" size="small" severity="danger" @click="confirmDeleteUsuario(data)" />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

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

.table-scroll {
  overflow-x: auto;
}

.topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
}

.page-title {
  font-size: 22px;
  font-weight: 800;
}

.page-sub {
  font-size: 13px;
  color: var(--p-text-muted-color);
  margin-top: 4px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 14px;
  margin-bottom: 32px;
}

.stat-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 16px;
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-card-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 1.3rem;
}

.stat-card-body {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 24px;
  font-weight: 800;
}

.stat-label {
  font-size: 12px;
  color: var(--p-text-muted-color);
  margin-top: 2px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.section-title {
  font-size: 15px;
  font-weight: 700;
}

.section-count {
  font-size: 12px;
  color: var(--p-text-muted-color);
  background: var(--p-content-hover-background);
  border-radius: 20px;
  padding: 2px 10px;
}

.modulos-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.row-actions {
  display: flex;
  gap: 6px;
}
</style>
