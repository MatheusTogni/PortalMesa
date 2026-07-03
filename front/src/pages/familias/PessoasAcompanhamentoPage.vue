<template>
  <div class="px-4 pt-5" style="padding-bottom: 96px">

    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 16px">
      <v-text-field
        v-model="search"
        placeholder="Buscar pessoa..."
        prepend-inner-icon="mdi-magnify"
        clearable
        variant="outlined"
        rounded="lg"
        density="compact"
        hide-details
        bg-color="#141E28"
        style="flex: 1"
        @update:model-value="debouncedSearch"
        @click:clear="onClear"
      />
      <v-btn
        icon="mdi-account-plus"
        color="#4DB6AC"
        variant="flat"
        rounded="lg"
        size="default"
        @click="formOpen = true"
      />
    </div>

    <div v-if="loading" class="state-center">
      <v-progress-circular indeterminate color="#4DB6AC" size="36" />
    </div>

    <div v-else-if="pessoas.length === 0" class="state-center">
      <v-icon size="48" color="rgba(255,255,255,0.15)">mdi-account-off-outline</v-icon>
      <p class="text-body-2 text-medium-emphasis mt-2">Nenhuma pessoa encontrada</p>
    </div>

    <template v-else>
      <v-card
        v-for="p in pessoas"
        :key="p.id"
        rounded="xl"
        class="pessoa-card mb-2"
        @click="pessoaSelecionada = p; detalheOpen = true"
      >
        <div class="pessoa-row">
          <v-avatar size="42" rounded="lg" style="background: linear-gradient(135deg,#3E7DCA,#576470); flex-shrink: 0">
            <span class="text-white font-weight-bold" style="font-size: 14px">{{ initials(p.nome) }}</span>
          </v-avatar>
          <div class="pessoa-info">
            <span class="pessoa-nome">{{ p.nome }}</span>
            <span v-if="p.telefone" class="pessoa-detalhe">{{ p.telefone }}</span>
            <span v-if="p.bairro" class="pessoa-detalhe">{{ p.bairro }}</span>
          </div>
          <v-icon size="16" color="rgba(255,255,255,0.2)">mdi-chevron-right</v-icon>
        </div>
      </v-card>
    </template>

    <!-- Dialog de detalhe / edição -->
    <v-dialog v-model="detalheOpen" max-width="480" persistent scrollable>
      <v-card v-if="pessoaSelecionada" rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(77,182,172,0.3)">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <div style="display: flex; align-items: center; gap: 10px">
            <v-avatar size="36" rounded="lg" style="background: linear-gradient(135deg,#3E7DCA,#576470)">
              <span class="text-white font-weight-bold" style="font-size: 12px">{{ initials(pessoaSelecionada.nome) }}</span>
            </v-avatar>
            <span class="text-subtitle-1 font-weight-bold">{{ pessoaSelecionada.nome }}</span>
          </div>
          <v-btn icon="mdi-close" variant="text" size="small" @click="detalheOpen = false" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <v-card-text class="px-6 py-4">
          <div class="detalhe-grid">
            <div v-if="pessoaSelecionada.telefone" class="detalhe-item">
              <v-icon size="16" color="#4DB6AC">mdi-phone-outline</v-icon>
              <span>{{ pessoaSelecionada.telefone }}</span>
            </div>
            <div v-if="pessoaSelecionada.documento" class="detalhe-item">
              <v-icon size="16" color="#4DB6AC">mdi-card-account-details-outline</v-icon>
              <span>{{ pessoaSelecionada.documento }}</span>
            </div>
            <div v-if="pessoaSelecionada.genero" class="detalhe-item">
              <v-icon size="16" color="#4DB6AC">mdi-account-outline</v-icon>
              <span>{{ pessoaSelecionada.genero }}</span>
            </div>
            <div v-if="pessoaSelecionada.data_nascimento" class="detalhe-item">
              <v-icon size="16" color="#4DB6AC">mdi-cake-variant-outline</v-icon>
              <span>{{ formatDate(pessoaSelecionada.data_nascimento) }}</span>
            </div>
            <div v-if="pessoaSelecionada.nacionalidade" class="detalhe-item">
              <v-icon size="16" color="#4DB6AC">mdi-flag-outline</v-icon>
              <span>{{ pessoaSelecionada.nacionalidade }}</span>
            </div>
            <div v-if="pessoaSelecionada.endereco" class="detalhe-item">
              <v-icon size="16" color="#4DB6AC">mdi-home-outline</v-icon>
              <span>{{ pessoaSelecionada.endereco }}</span>
            </div>
            <div v-if="pessoaSelecionada.bairro" class="detalhe-item">
              <v-icon size="16" color="#4DB6AC">mdi-map-marker-outline</v-icon>
              <span>{{ pessoaSelecionada.bairro }}</span>
            </div>
            <div v-if="pessoaSelecionada.observacoes" class="detalhe-item" style="grid-column: 1 / -1">
              <v-icon size="16" color="#4DB6AC">mdi-note-text-outline</v-icon>
              <span>{{ pessoaSelecionada.observacoes }}</span>
            </div>
          </div>
          <div v-if="!temAlgumDetalhe" class="text-body-2 text-medium-emphasis text-center py-2">
            Nenhuma informação adicional
          </div>
        </v-card-text>
        <v-divider style="opacity: 0.1" />
        <v-card-actions class="px-6 pb-5 pt-3" style="gap: 8px">
          <v-btn color="error" variant="outlined" rounded="lg" class="text-none" size="small" @click="confirmDelete = true">
            <v-icon size="15" class="mr-1">mdi-delete</v-icon> Apagar
          </v-btn>
          <v-spacer />
          <v-btn color="#4DB6AC" variant="flat" rounded="lg" class="text-none" size="small" @click="detalheOpen = false; editOpen = true">
            <v-icon size="15" class="mr-1">mdi-pencil</v-icon> Editar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog confirmar exclusão -->
    <v-dialog v-model="confirmDelete" max-width="340" persistent>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(255,82,82,0.3)">
        <v-card-title class="px-6 py-4">
          <span class="text-subtitle-1 font-weight-bold">Apagar pessoa?</span>
        </v-card-title>
        <v-card-text class="px-6 pb-2">Esta ação não pode ser desfeita.</v-card-text>
        <v-card-actions class="px-6 pb-5" style="gap: 8px">
          <v-btn color="#5A6573" variant="flat" rounded="lg" class="text-none" @click="confirmDelete = false">Cancelar</v-btn>
          <v-spacer />
          <v-btn color="error" variant="flat" rounded="lg" class="text-none" :loading="deleting" @click="deletar">Apagar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Form cadastro/edição -->
    <PessoaAcompanhamentoFormDialog
      v-model="formOpen"
      :pessoa="null"
      @saved="onSaved"
    />
    <PessoaAcompanhamentoFormDialog
      v-model="editOpen"
      :pessoa="pessoaSelecionada"
      @saved="onEdited"
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted, defineAsyncComponent } from 'vue'
import { pessoasAcompanhamentoApi } from '@/api/pessoasAcompanhamento.api'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { useDebounce } from '@/composables/useDebounce'

const PessoaAcompanhamentoFormDialog = defineAsyncComponent(() =>
  import('@/components/PessoaAcompanhamentoFormDialog.vue')
)

const snackbar = useSnackbarStore()

const pessoas = ref([])
const loading = ref(false)
const search = ref('')
const formOpen = ref(false)
const detalheOpen = ref(false)
const editOpen = ref(false)
const confirmDelete = ref(false)
const deleting = ref(false)
const pessoaSelecionada = ref(null)

const temAlgumDetalhe = computed(() => {
  const p = pessoaSelecionada.value
  if (!p) return false
  return !!(p.telefone || p.documento || p.genero || p.data_nascimento || p.nacionalidade || p.endereco || p.bairro || p.observacoes)
})

function initials(nome) {
  return nome?.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase() ?? ''
}

function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('pt-BR')
}

async function load(q) {
  loading.value = true
  try {
    const { data } = await pessoasAcompanhamentoApi.list(q || undefined)
    pessoas.value = data
  } finally {
    loading.value = false
  }
}

const debouncedSearch = useDebounce((v) => load(v), 400)

function onClear() {
  search.value = ''
  load('')
}

async function deletar() {
  deleting.value = true
  try {
    await pessoasAcompanhamentoApi.remove(pessoaSelecionada.value.id)
    snackbar.notify('Pessoa apagada!')
    confirmDelete.value = false
    detalheOpen.value = false
    pessoaSelecionada.value = null
    await load(search.value)
  } catch {
    snackbar.notify('Erro ao apagar pessoa', 'error')
  } finally {
    deleting.value = false
  }
}

function onSaved() {
  snackbar.notify('Pessoa cadastrada!')
  load(search.value)
}

function onEdited() {
  snackbar.notify('Pessoa atualizada!')
  editOpen.value = false
  load(search.value)
}

onMounted(() => load(''))
</script>

<style scoped>
.state-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 0;
  gap: 8px;
}

.pessoa-card {
  cursor: pointer;
  border: 1px solid rgba(77, 182, 172, 0.15);
  background-color: #1A2535;
  transition: border-color 0.15s;
}
.pessoa-card:hover {
  border-color: rgba(77, 182, 172, 0.4);
}
.pessoa-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
}
.pessoa-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.pessoa-nome {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pessoa-detalhe {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.detalhe-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.detalhe-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
}
</style>
