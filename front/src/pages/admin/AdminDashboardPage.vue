<script setup>
import { ref, computed, onMounted } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import { adminApi } from '@/api/admin.api'
import { useNotify } from '@/composables/useNotify'
import UsuarioFormDialog from '@/components/UsuarioFormDialog.vue'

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
    rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-gray-light' },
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

    <div class="usuarios-list">
      <div v-for="usuario in usuarios" :key="usuario.id" class="usuario-card">
        <div class="usuario-info">
          <span class="usuario-nome">{{ usuario.nome }}</span>
          <span class="usuario-login">Login: {{ usuario.login }}</span>
          <div class="modulos-tags">
            <Tag v-for="m in usuario.modulos" :key="m" :value="MODULO_LABELS[m] ?? m" severity="danger" />
          </div>
        </div>
        <div class="usuario-acoes">
          <Button label="Editar" icon="pi pi-pencil" @click="openEditarUsuario(usuario)" />
          <Button label="Trocar senha" icon="pi pi-lock" severity="secondary" @click="openSenhaUsuario(usuario)" />
          <Button label="Excluir" icon="pi pi-trash" severity="danger" @click="confirmDeleteUsuario(usuario)" />
        </div>
      </div>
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

.topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 28px;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
}

.page-sub {
  font-size: 16px;
  color: var(--p-text-muted-color);
  margin-top: 4px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 36px;
}

.stat-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-card-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 1.5rem;
}

.stat-card-body {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 26px;
  font-weight: 800;
}

.stat-label {
  font-size: 15px;
  color: var(--p-text-muted-color);
  margin-top: 2px;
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

.usuarios-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.usuario-card {
  background: var(--p-content-background);
  border: 1px solid var(--p-content-border-color);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.usuario-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.usuario-nome {
  font-size: 19px;
  font-weight: 700;
}

.usuario-login {
  font-size: 16px;
  color: var(--p-text-muted-color);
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
