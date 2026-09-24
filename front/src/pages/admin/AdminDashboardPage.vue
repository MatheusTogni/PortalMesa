<script setup>
import { ref, computed, onMounted } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import { adminApi } from '@/api/admin.api'
import { useNotify } from '@/composables/useNotify'
import UsuarioFormDialog from '@/components/UsuarioFormDialog.vue'
import StatDisplay from '@/components/StatDisplay.vue'
import { modulosConfig } from '@/config/modulos.js'

const { notify } = useNotify()
const confirm = useConfirm()

const loading = ref(false)
const resumo = ref(null)
const usuarios = ref([])

const usuarioFormOpen = ref(false)
const usuarioFormModo = ref('criar')
const usuarioSelecionado = ref(null)

const statCards = computed(() => [
  { label: 'Pessoas (Roupas)', value: resumo.value?.roupas?.total_pessoas ?? '–', icon: 'pi pi-shopping-bag' },
  { label: 'Peças doadas', value: resumo.value?.roupas?.total_pecas_doadas ?? '–', icon: 'pi pi-heart' },
  { label: 'Famílias cadastradas', value: resumo.value?.familias?.total_familias ?? '–', icon: 'pi pi-home' },
  { label: 'Membros vinculados', value: resumo.value?.familias?.membros_vinculados ?? '–', icon: 'pi pi-users' },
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
    rejectProps: { label: 'Cancelar', severity: 'secondary' },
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
      <h1 class="page-title">Painel Administrativo</h1>
      <Button label="Novo Usuário" icon="pi pi-user-plus" @click="openNovoUsuario" />
    </div>

    <div class="stats-row">
      <StatDisplay
        v-for="card in statCards"
        :key="card.label"
        :label="card.label"
        :value="loading ? '–' : card.value"
        :icon="card.icon"
        :color="modulosConfig.admin.cor"
      />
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
            <Tag
              v-for="m in usuario.modulos"
              :key="m"
              :value="modulosConfig[m]?.label ?? m"
              :style="{ background: `color-mix(in srgb, ${modulosConfig[m]?.cor ?? '#666'} 15%, transparent)`, color: modulosConfig[m]?.cor ?? '#666' }"
            />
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
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-bottom: 28px;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
  text-align: center;
  font-family: var(--font-heading);
  color: var(--text-h);
}

.stats-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 36px;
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
