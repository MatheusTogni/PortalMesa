<template>
  <div class="page-wrap">
    <div v-if="loading" class="state-center">
      <v-progress-circular indeterminate color="#4DB6AC" size="40" />
    </div>

    <template v-else-if="familia">
      <!-- Info da família -->
      <div class="familia-header">
        <div class="familia-avatar-lg">
          <v-icon size="32" color="#4DB6AC">mdi-home-heart</v-icon>
        </div>
        <div class="familia-header-info">
          <h2 class="familia-nome">{{ familia.nome }}</h2>
          <span class="familia-data">Cadastrada em {{ formatDate(familia.created_at) }}</span>
        </div>
      </div>

      <!-- Ações -->
      <div class="acoes-row">
        <v-btn variant="outlined" rounded="lg" size="small" class="text-none" color="#4DB6AC" @click="editOpen = true">
          <v-icon size="15" class="mr-1">mdi-pencil</v-icon> Editar
        </v-btn>
        <v-btn variant="outlined" rounded="lg" size="small" class="text-none" color="error" @click="confirmDeleteOpen = true">
          <v-icon size="15" class="mr-1">mdi-delete</v-icon> Apagar
        </v-btn>
        <v-btn variant="flat" rounded="lg" size="small" class="text-none" color="#4DB6AC" @click="vincularOpen = true">
          <v-icon size="15" class="mr-1">mdi-account-plus</v-icon> Vincular
        </v-btn>
      </div>

      <!-- Membros -->
      <div class="section-header">
        <span class="section-title">Membros</span>
        <span class="section-count">{{ membros.length }}</span>
      </div>

      <div v-if="loadingMembros" class="state-center">
        <v-progress-circular indeterminate color="#4DB6AC" size="32" />
      </div>

      <div v-else-if="membros.length === 0" class="state-center">
        <v-icon size="40" color="rgba(255,255,255,0.15)">mdi-account-off-outline</v-icon>
        <p class="text-body-2 text-medium-emphasis">Nenhum membro vinculado</p>
      </div>

      <template v-else>
        <v-card
          v-for="m in membros"
          :key="m.id"
          class="membro-card mb-2"
          rounded="xl"
        >
          <div class="membro-row">
            <v-avatar size="40" rounded="lg" style="background: linear-gradient(135deg,#3E7DCA,#576470)">
              <span class="text-white font-weight-bold" style="font-size: 13px">{{ initials(m.nome) }}</span>
            </v-avatar>
            <div class="membro-info">
              <span class="membro-nome">{{ m.nome }}</span>
              <span v-if="m.telefone" class="membro-tel">{{ m.telefone }}</span>
            </div>
            <v-btn icon size="x-small" variant="text" @click="desvincular(m)">
              <v-icon size="16" color="rgba(255,255,255,0.3)">mdi-link-off</v-icon>
            </v-btn>
          </div>
        </v-card>
      </template>
    </template>

    <!-- Dialog editar -->
    <v-dialog v-model="editOpen" max-width="400" persistent>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(77,182,172,0.3)">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Editar Família</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="editOpen = false" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <v-card-text class="px-6 py-5">
          <v-text-field v-model="editNome" label="Nome da família" variant="outlined" rounded="lg" density="comfortable" bg-color="#141E28" hide-details autofocus @keyup.enter="salvarEdit" />
        </v-card-text>
        <v-card-actions class="px-6 pb-5" style="gap: 8px">
          <v-btn color="error" variant="flat" rounded="lg" class="text-none" @click="editOpen = false">Cancelar</v-btn>
          <v-spacer />
          <v-btn color="#4DB6AC" variant="flat" rounded="lg" class="text-none" :loading="saving" :disabled="!editNome.trim()" @click="salvarEdit">Salvar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog vincular -->
    <PessoaAcompanhamentoFormDialog
      v-model="pessoaFormOpen"
      :pessoa="null"
      :nome-inicial="vincularSearch"
      :familia-id="familia?.id"
      @saved="onPessoaCriada"
    />
    <v-dialog v-model="vincularOpen" max-width="480" persistent>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(77,182,172,0.3)">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">Vincular Membro</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="vincularOpen = false; vincularSearch = ''; vincularResultados = []" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <v-card-text class="px-6 py-5">
          <v-text-field v-model="vincularSearch" label="Buscar por nome" prepend-inner-icon="mdi-magnify" variant="outlined" rounded="lg" density="comfortable" bg-color="#141E28" hide-details autofocus @update:model-value="debouncedVincular" />
          <div v-if="loadingVincular" class="mt-4 text-center">
            <v-progress-circular indeterminate color="#4DB6AC" size="28" />
          </div>
          <div v-else-if="vincularResultados.length > 0" class="mt-3" style="display: flex; flex-direction: column; gap: 6px">
            <div
              v-for="r in vincularResultados"
              :key="r.id"
              class="vincular-item"
              :class="{ 'ja-vinculado': r.familia_id }"
              @click="!r.familia_id && vincularMembro(r)"
            >
              <v-avatar size="36" rounded="lg" style="background: linear-gradient(135deg,#3E7DCA,#576470)">
                <span class="text-white font-weight-bold" style="font-size: 12px">{{ initials(r.nome) }}</span>
              </v-avatar>
              <div style="flex: 1; min-width: 0">
                <div class="font-weight-semibold text-body-2 text-truncate">{{ r.nome }}</div>
                <div v-if="r.telefone" class="text-caption text-medium-emphasis">{{ r.telefone }}</div>
              </div>
              <span v-if="r.familia_id" class="text-caption" style="color: rgba(255,255,255,0.3); font-size: 10px">já vinculado</span>
            </div>
          </div>
          <div v-else-if="vincularSearch.length > 1" class="mt-4 text-center">
            <p class="text-body-2 text-medium-emphasis mb-2">Nenhuma pessoa encontrada</p>
            <v-btn
              color="success"
              variant="tonal"
              size="small"
              rounded="lg"
              prepend-icon="mdi-account-plus"
              class="text-none"
              @click="pessoaFormOpen = true"
            >
              Cadastrar nova pessoa
            </v-btn>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Confirm delete -->
    <v-dialog v-model="confirmDeleteOpen" max-width="360" persistent>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(255,82,82,0.3)">
        <v-card-title class="px-6 py-4">
          <span class="text-subtitle-1 font-weight-bold">Apagar família?</span>
        </v-card-title>
        <v-card-text class="px-6 pb-2">Os membros <strong>não</strong> serão apagados, apenas desvinculados.</v-card-text>
        <v-card-actions class="px-6 pb-5" style="gap: 8px">
          <v-btn color="#5A6573" variant="flat" rounded="lg" class="text-none" @click="confirmDeleteOpen = false">Cancelar</v-btn>
          <v-spacer />
          <v-btn color="error" variant="flat" rounded="lg" class="text-none" :loading="deleting" @click="deletar">Apagar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { familiasApi } from '@/api/familias.api'
import { useDebounce } from '@/composables/useDebounce'
import PessoaAcompanhamentoFormDialog from '@/components/PessoaAcompanhamentoFormDialog.vue'

const route = useRoute()
const router = useRouter()
const snackbar = useSnackbarStore()

const familia = ref(null)
const membros = ref([])
const loading = ref(false)
const loadingMembros = ref(false)

const editOpen = ref(false)
const editNome = ref('')
const saving = ref(false)

const vincularOpen = ref(false)
const vincularSearch = ref('')
const vincularResultados = ref([])
const loadingVincular = ref(false)
const pessoaFormOpen = ref(false)

const confirmDeleteOpen = ref(false)
const deleting = ref(false)

const debouncedVincular = useDebounce(() => {
  if (vincularSearch.value.length < 2) { vincularResultados.value = []; return }
  buscarMembros()
})

function formatDate(str) {
  if (!str) return ''
  return new Date(str).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function initials(nome) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}


async function load() {
  loading.value = true
  try {
    const [familiaRes, membrosRes] = await Promise.all([
      familiasApi.get(route.params.id),
      familiasApi.getMembros(route.params.id),
    ])
    familia.value = familiaRes.data
    editNome.value = familia.value.nome
    membros.value = membrosRes.data
  } catch {
    snackbar.notify('Erro ao carregar família', 'error')
  } finally {
    loading.value = false
  }
}

async function buscarMembros() {
  loadingVincular.value = true
  try {
    const { data } = await familiasApi.buscarMembros(vincularSearch.value)
    vincularResultados.value = data
  } catch {
    snackbar.notify('Erro ao buscar membros', 'error')
  } finally {
    loadingVincular.value = false
  }
}

async function salvarEdit() {
  if (!editNome.value.trim()) return
  saving.value = true
  try {
    await familiasApi.update(familia.value.id, { nome: editNome.value.trim() })
    familia.value = { ...familia.value, nome: editNome.value.trim() }
    snackbar.notify('Família atualizada!')
    editOpen.value = false
  } catch (err) {
    const msg = err?.response?.data?.message
    snackbar.notify(msg ?? 'Erro ao atualizar família', 'info')
  } finally {
    saving.value = false
  }
}

async function vincularMembro(membro) {
  try {
    await familiasApi.vincular(familia.value.id, membro.id)
    snackbar.notify(`${membro.nome} vinculado!`)
    vincularOpen.value = false
    vincularSearch.value = ''
    vincularResultados.value = []
    const { data } = await familiasApi.getMembros(familia.value.id)
    membros.value = data
  } catch {
    snackbar.notify('Erro ao vincular', 'error')
  }
}

async function onPessoaCriada(pessoa) {
  snackbar.notify(`${pessoa.nome} cadastrado e vinculado!`)
  pessoaFormOpen.value = false
  vincularOpen.value = false
  vincularSearch.value = ''
  vincularResultados.value = []
  const { data } = await familiasApi.getMembros(familia.value.id)
  membros.value = data
}

async function desvincular(membro) {
  try {
    await familiasApi.desvincular(membro.id)
    membros.value = membros.value.filter(m => m.id !== membro.id)
    snackbar.notify(`${membro.nome} desvinculado`)
  } catch {
    snackbar.notify('Erro ao desvincular', 'error')
  }
}

async function deletar() {
  deleting.value = true
  try {
    await familiasApi.remove(familia.value.id)
    snackbar.notify('Família apagada')
    router.push('/familias-lista')
  } catch {
    snackbar.notify('Erro ao apagar família', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.page-wrap { padding: 16px 16px 96px; }
.state-center { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 60px 0; }

.familia-header { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.familia-avatar-lg { width: 60px; height: 60px; border-radius: 16px; background: rgba(77,182,172,0.15); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.familia-nome { font-size: 18px; font-weight: 700; color: white; margin: 0; }
.familia-data { font-size: 12px; color: rgba(255,255,255,0.4); }

.acoes-row { display: flex; gap: 8px; margin-bottom: 24px; flex-wrap: wrap; }

.section-header { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.section-title { font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.08em; }
.section-count { font-size: 11px; color: rgba(255,255,255,0.3); background: rgba(255,255,255,0.06); border-radius: 20px; padding: 2px 8px; }

.membro-card { background-color: #1A2535 !important; border: 1px solid rgba(255,255,255,0.07) !important; }
.membro-row { display: flex; align-items: center; gap: 10px; padding: 12px 14px; }
.membro-info { flex: 1; min-width: 0; }
.membro-nome { display: block; font-size: 14px; font-weight: 600; color: white; }
.membro-tel { display: block; font-size: 11px; color: rgba(255,255,255,0.4); margin-top: 2px; }

.vincular-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; background: #141E28; border: 1px solid rgba(255,255,255,0.07); cursor: pointer; transition: border-color 0.15s; }
.vincular-item:hover:not(.ja-vinculado) { border-color: rgba(77,182,172,0.4); }
.vincular-item.ja-vinculado { opacity: 0.45; cursor: default; }
</style>
