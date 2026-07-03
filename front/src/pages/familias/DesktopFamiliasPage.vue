<template>
  <div class="app-shell">

    <!-- ── Sidebar ── -->
    <aside class="sidebar">
      <div class="sidebar-top">
        <div class="sidebar-brand">
          <div class="brand-logo">
            <img src="/logo.jpeg" alt="Mesa" class="brand-img" />
          </div>
          <span class="brand-name">Mesa</span>
        </div>

        <div class="sidebar-section-label">Módulo</div>
        <div class="sidebar-module-badge">
          <v-icon size="16" color="#4DB6AC">mdi-home-heart</v-icon>
          <span>Famílias</span>
        </div>

        <div class="sidebar-section-label" style="margin-top: 28px">Visualizar</div>
        <nav class="sidebar-nav">
          <button class="nav-item" :class="{ accent: viewAtiva === 'familias' }" @click="viewAtiva = 'familias'; familiaAtiva = null">
            <div class="nav-icon" style="background: rgba(77,182,172,0.2)">
              <v-icon size="18" color="#4DB6AC">mdi-home-group</v-icon>
            </div>
            <span>Famílias</span>
          </button>
          <button class="nav-item" :class="{ accent: viewAtiva === 'pessoas' }" @click="viewAtiva = 'pessoas'; familiaAtiva = null; loadPessoas()">
            <div class="nav-icon" style="background: rgba(77,182,172,0.2)">
              <v-icon size="18" color="#4DB6AC">mdi-account-group</v-icon>
            </div>
            <span>Pessoas</span>
          </button>
        </nav>

        <div class="sidebar-section-label" style="margin-top: 28px">Ações</div>
        <nav class="sidebar-nav">
          <button v-if="viewAtiva === 'familias'" class="nav-item accent" @click="familiaFormOpen = true; familiaEdit = null">
            <div class="nav-icon" style="background: rgba(77,182,172,0.2)">
              <v-icon size="18" color="#4DB6AC">mdi-home-plus</v-icon>
            </div>
            <span>Nova Família</span>
          </button>
          <button v-else class="nav-item accent" @click="pessoaNovaOpen = true">
            <div class="nav-icon" style="background: rgba(77,182,172,0.2)">
              <v-icon size="18" color="#4DB6AC">mdi-account-plus</v-icon>
            </div>
            <span>Nova Pessoa</span>
          </button>
        </nav>

        <div class="sidebar-section-label" style="margin-top: 28px">Famílias</div>
        <div class="familia-list">
          <div v-if="loading" class="list-loading">
            <v-progress-circular indeterminate color="#4DB6AC" size="24" />
          </div>
          <template v-else>
            <button
              v-for="f in familias"
              :key="f.id"
              class="sidebar-list-item"
              :class="{ active: familiaAtiva?.id === f.id }"
              @click="selectFamilia(f)"
            >
              <v-icon size="14" color="#4DB6AC">mdi-home-outline</v-icon>
              <span class="list-item-nome">{{ f.nome }}</span>
            </button>
            <div v-if="familias.length === 0" class="list-empty">Nenhuma família</div>
          </template>
        </div>
      </div>

      <div class="sidebar-bottom">
        <button class="nav-item logout" @click="handleLogout">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="logout-svg" aria-hidden="true"><path d="M17 7L15.59 8.41L18.17 11H8V13H18.17L15.59 15.58L17 17L22 12M4 5H12V3H4C2.9 3 2 3.9 2 5V19C2 20.1 2.9 21 4 21H12V19H4V5Z" /></svg>
          <span>Sair</span>
        </button>
      </div>
    </aside>

    <!-- ── Main ── -->
    <main class="main-content">

      <!-- Top bar -->
      <div class="topbar">
        <div>
          <h1 class="topbar-title">{{ viewAtiva === 'pessoas' ? 'Pessoas' : 'Famílias' }}</h1>
          <p class="topbar-sub">{{ viewAtiva === 'pessoas' ? 'Pessoas de acompanhamento cadastradas' : 'Gerencie famílias e seus membros' }}</p>
        </div>
        <div style="display: flex; gap: 10px">
          <div class="search-wrap">
            <v-text-field
              v-if="viewAtiva === 'familias'"
              v-model="search"
              placeholder="Buscar família..."
              prepend-inner-icon="mdi-magnify"
              clearable
              variant="outlined"
              rounded="xl"
              density="compact"
              hide-details
              bg-color="#1A2535"
              style="width: 240px"
              @update:model-value="debouncedSearch"
              @click:clear="onSearchClear"
            />
            <v-text-field
              v-else
              v-model="searchPessoas"
              placeholder="Buscar pessoa..."
              prepend-inner-icon="mdi-magnify"
              clearable
              variant="outlined"
              rounded="xl"
              density="compact"
              hide-details
              bg-color="#1A2535"
              style="width: 240px"
              @update:model-value="debouncedSearchPessoas"
              @click:clear="onSearchPessoasClear"
            />
          </div>
        </div>
      </div>

      <!-- Stat cards -->
      <div class="stats-row">
        <div v-for="(card, i) in statCards" :key="card.label" class="stat-card" :style="{ animationDelay: `${i * 60}ms` }">
          <div class="stat-card-icon" :style="{ background: card.bg }">
            <v-icon size="22" :color="card.color">{{ card.icon }}</v-icon>
          </div>
          <div class="stat-card-body">
            <span class="stat-value">{{ loading ? '–' : card.value }}</span>
            <span class="stat-label">{{ card.label }}</span>
          </div>
        </div>
      </div>

      <!-- ── View: Famílias ── -->
      <template v-if="viewAtiva === 'familias'">
        <!-- Listagem -->
        <template v-if="!familiaAtiva">
          <div class="section-header">
            <h2 class="section-title">Todas as Famílias</h2>
            <span class="section-count">{{ familias.length }} família{{ familias.length !== 1 ? 's' : '' }}</span>
          </div>

          <div v-if="loading" class="state-center">
            <v-progress-circular indeterminate color="#4DB6AC" size="44" />
          </div>

          <div v-else-if="familias.length === 0" class="state-center state-empty">
            <v-icon size="52" color="rgba(255,255,255,0.15)">mdi-home-off-outline</v-icon>
            <p>Nenhuma família cadastrada</p>
            <button class="btn-ghost" @click="familiaFormOpen = true; familiaEdit = null">Cadastrar família</button>
          </div>

          <div v-else class="familias-grid">
            <div
              v-for="(f, i) in familias"
              :key="f.id"
              class="familia-card"
              :style="{ animationDelay: `${i * 30}ms` }"
              @click="selectFamilia(f)"
            >
              <div class="familia-card-avatar">
                <v-icon size="24" color="#4DB6AC">mdi-home-heart</v-icon>
              </div>
              <div class="familia-card-body">
                <span class="familia-card-nome">{{ f.nome }}</span>
                <span class="familia-card-data">Desde {{ formatDate(f.created_at) }}</span>
              </div>
              <v-icon size="18" color="rgba(255,255,255,0.2)">mdi-chevron-right</v-icon>
            </div>
          </div>
        </template>

        <!-- Detalhe da família selecionada -->
        <template v-else>
          <div class="detalhe-header">
            <button class="btn-back" @click="familiaAtiva = null">
              <v-icon size="16">mdi-arrow-left</v-icon>
              <span>Voltar</span>
            </button>
            <div class="detalhe-titulo">
              <v-icon size="22" color="#4DB6AC">mdi-home-heart</v-icon>
              <h2>{{ familiaAtiva.nome }}</h2>
            </div>
            <div style="display: flex; gap: 8px">
              <button class="btn-ghost" @click="familiaEdit = familiaAtiva; familiaFormOpen = true">
                <v-icon size="15">mdi-pencil</v-icon> Editar
              </button>
              <button class="btn-ghost danger" @click="confirmDeleteOpen = true">
                <v-icon size="15">mdi-delete</v-icon> Apagar
              </button>
            </div>
          </div>

          <div class="section-header" style="margin-top: 24px">
            <h2 class="section-title">Membros</h2>
            <span class="section-count">{{ membros.length }} membro{{ membros.length !== 1 ? 's' : '' }}</span>
            <button class="btn-ghost" style="margin-left: auto" @click="vincularOpen = true">
              <v-icon size="15">mdi-account-plus</v-icon> Vincular membro
            </button>
          </div>

          <div v-if="loadingMembros" class="state-center">
            <v-progress-circular indeterminate color="#4DB6AC" size="44" />
          </div>

          <div v-else-if="membros.length === 0" class="state-center state-empty">
            <v-icon size="52" color="rgba(255,255,255,0.15)">mdi-account-off-outline</v-icon>
            <p>Nenhum membro vinculado</p>
            <button class="btn-ghost" @click="vincularOpen = true">Vincular membro</button>
          </div>

          <div v-else class="membros-grid">
            <div v-for="(m, i) in membros" :key="m.id" class="membro-card" :style="{ animationDelay: `${i * 30}ms` }">
              <v-avatar size="42" rounded="lg" style="background: linear-gradient(135deg,#3E7DCA,#576470)">
                <span class="text-white font-weight-bold text-subtitle-2">{{ initials(m.nome) }}</span>
              </v-avatar>
              <div class="membro-card-body">
                <span class="membro-nome">{{ m.nome }}</span>
                <span v-if="m.telefone" class="membro-info"><v-icon size="11">mdi-phone</v-icon> {{ m.telefone }}</span>
              </div>
              <button class="btn-desvincular" @click="desvincular(m)">
                <v-icon size="16" color="rgba(255,255,255,0.3)">mdi-link-off</v-icon>
              </button>
            </div>
          </div>
        </template>
      </template>

      <!-- ── View: Pessoas ── -->
      <template v-else>
        <div class="section-header">
          <h2 class="section-title">Todas as Pessoas</h2>
          <span class="section-count">{{ pessoas.length }} pessoa{{ pessoas.length !== 1 ? 's' : '' }}</span>
        </div>

        <div v-if="loadingPessoas" class="state-center">
          <v-progress-circular indeterminate color="#4DB6AC" size="44" />
        </div>

        <div v-else-if="pessoas.length === 0" class="state-center state-empty">
          <v-icon size="52" color="rgba(255,255,255,0.15)">mdi-account-off-outline</v-icon>
          <p>Nenhuma pessoa cadastrada</p>
          <button class="btn-ghost" @click="pessoaNovaOpen = true">Cadastrar pessoa</button>
        </div>

        <div v-else class="pessoas-grid">
          <div
            v-for="(p, i) in pessoas"
            :key="p.id"
            class="pessoa-card-desktop"
            :style="{ animationDelay: `${i * 20}ms` }"
            @click="pessoaSelecionada = p; pessoaDetalheOpen = true"
          >
            <v-avatar size="40" rounded="lg" style="background: linear-gradient(135deg,#3E7DCA,#576470); flex-shrink: 0">
              <span class="text-white font-weight-bold" style="font-size: 13px">{{ initials(p.nome) }}</span>
            </v-avatar>
            <div class="pessoa-card-body">
              <span class="pessoa-card-nome">{{ p.nome }}</span>
              <span v-if="p.telefone" class="pessoa-card-info">{{ p.telefone }}</span>
              <span v-else-if="p.bairro" class="pessoa-card-info">{{ p.bairro }}</span>
            </div>
            <v-icon size="16" color="rgba(255,255,255,0.2)">mdi-chevron-right</v-icon>
          </div>
        </div>
      </template>

    </main>

    <!-- ── Dialogs ── -->

    <!-- Form família -->
    <v-dialog v-model="familiaFormOpen" max-width="400" persistent>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(77,182,172,0.3)">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <span class="text-subtitle-1 font-weight-bold">{{ familiaEdit ? 'Editar Família' : 'Nova Família' }}</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="familiaFormOpen = false" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <v-card-text class="px-6 py-5">
          <v-text-field
            v-model="familiaFormNome"
            label="Nome da família"
            placeholder="Ex: Família Silva"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#141E28"
            hide-details
            autofocus
            @keyup.enter="salvarFamilia"
          />
        </v-card-text>
        <v-card-actions class="px-6 pb-5" style="gap: 8px">
          <v-btn color="error" variant="flat" rounded="lg" class="text-none" @click="familiaFormOpen = false">Cancelar</v-btn>
          <v-spacer />
          <v-btn color="#4DB6AC" variant="flat" rounded="lg" class="text-none" :loading="saving" :disabled="!familiaFormNome.trim()" @click="salvarFamilia">
            Salvar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Vincular membro -->
    <PessoaAcompanhamentoFormDialog
      v-model="pessoaFormOpen"
      :pessoa="null"
      :nome-inicial="vincularSearch"
      :familia-id="familiaAtiva?.id"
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
          <v-text-field
            v-model="vincularSearch"
            label="Buscar por nome"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            bg-color="#141E28"
            hide-details
            autofocus
            @update:model-value="debouncedVincularSearch"
          />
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
              <span v-if="r.familia_id" class="text-caption" style="color: rgba(255,255,255,0.3); font-size: 10px; white-space: nowrap">já vinculado</span>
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

    <!-- Nova pessoa (view pessoas) -->
    <PessoaAcompanhamentoFormDialog
      v-model="pessoaNovaOpen"
      :pessoa="null"
      @saved="onPessoaNovaSalva"
    />

    <!-- Detalhe pessoa -->
    <v-dialog v-model="pessoaDetalheOpen" max-width="480" persistent scrollable>
      <v-card v-if="pessoaSelecionada" rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(77,182,172,0.3)">
        <v-card-title class="px-6 py-4" style="display: flex; align-items: center; justify-content: space-between">
          <div style="display: flex; align-items: center; gap: 10px">
            <v-avatar size="36" rounded="lg" style="background: linear-gradient(135deg,#3E7DCA,#576470)">
              <span class="text-white font-weight-bold" style="font-size: 12px">{{ initials(pessoaSelecionada.nome) }}</span>
            </v-avatar>
            <span class="text-subtitle-1 font-weight-bold">{{ pessoaSelecionada.nome }}</span>
          </div>
          <v-btn icon="mdi-close" variant="text" size="small" @click="pessoaDetalheOpen = false" />
        </v-card-title>
        <v-divider style="opacity: 0.1" />
        <v-card-text class="px-6 py-4">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px">
            <div v-if="pessoaSelecionada.telefone" style="display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: rgba(255,255,255,0.75)">
              <v-icon size="16" color="#4DB6AC">mdi-phone-outline</v-icon>
              <span>{{ pessoaSelecionada.telefone }}</span>
            </div>
            <div v-if="pessoaSelecionada.documento" style="display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: rgba(255,255,255,0.75)">
              <v-icon size="16" color="#4DB6AC">mdi-card-account-details-outline</v-icon>
              <span>{{ pessoaSelecionada.documento }}</span>
            </div>
            <div v-if="pessoaSelecionada.genero" style="display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: rgba(255,255,255,0.75)">
              <v-icon size="16" color="#4DB6AC">mdi-account-outline</v-icon>
              <span>{{ pessoaSelecionada.genero }}</span>
            </div>
            <div v-if="pessoaSelecionada.data_nascimento" style="display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: rgba(255,255,255,0.75)">
              <v-icon size="16" color="#4DB6AC">mdi-cake-variant-outline</v-icon>
              <span>{{ formatDate(pessoaSelecionada.data_nascimento) }}</span>
            </div>
            <div v-if="pessoaSelecionada.nacionalidade" style="display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: rgba(255,255,255,0.75)">
              <v-icon size="16" color="#4DB6AC">mdi-flag-outline</v-icon>
              <span>{{ pessoaSelecionada.nacionalidade }}</span>
            </div>
            <div v-if="pessoaSelecionada.bairro" style="display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: rgba(255,255,255,0.75)">
              <v-icon size="16" color="#4DB6AC">mdi-map-marker-outline</v-icon>
              <span>{{ pessoaSelecionada.bairro }}</span>
            </div>
            <div v-if="pessoaSelecionada.endereco" style="display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: rgba(255,255,255,0.75); grid-column: 1 / -1">
              <v-icon size="16" color="#4DB6AC">mdi-home-outline</v-icon>
              <span>{{ pessoaSelecionada.endereco }}</span>
            </div>
            <div v-if="pessoaSelecionada.observacoes" style="display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: rgba(255,255,255,0.75); grid-column: 1 / -1">
              <v-icon size="16" color="#4DB6AC">mdi-note-text-outline</v-icon>
              <span>{{ pessoaSelecionada.observacoes }}</span>
            </div>
          </div>
          <p v-if="!pessoaSelecionada.telefone && !pessoaSelecionada.documento && !pessoaSelecionada.genero && !pessoaSelecionada.data_nascimento && !pessoaSelecionada.bairro && !pessoaSelecionada.endereco" class="text-body-2 text-medium-emphasis text-center py-2">
            Nenhuma informação adicional
          </p>
        </v-card-text>
        <v-divider style="opacity: 0.1" />
        <v-card-actions class="px-6 pb-5 pt-3" style="gap: 8px">
          <v-btn color="error" variant="outlined" rounded="lg" class="text-none" size="small" @click="pessoaDetalheOpen = false; confirmDeletePessoaOpen = true">
            <v-icon size="15" class="mr-1">mdi-delete</v-icon> Apagar
          </v-btn>
          <v-spacer />
          <v-btn color="#4DB6AC" variant="flat" rounded="lg" class="text-none" size="small" @click="pessoaDetalheOpen = false; pessoaEditOpen = true">
            <v-icon size="15" class="mr-1">mdi-pencil</v-icon> Editar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Editar pessoa -->
    <PessoaAcompanhamentoFormDialog
      v-model="pessoaEditOpen"
      :pessoa="pessoaSelecionada"
      @saved="onPessoaEditada"
    />

    <!-- Confirm delete pessoa -->
    <v-dialog v-model="confirmDeletePessoaOpen" max-width="340" persistent>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(255,82,82,0.3)">
        <v-card-title class="px-6 py-4">
          <span class="text-subtitle-1 font-weight-bold">Apagar pessoa?</span>
        </v-card-title>
        <v-card-text class="px-6 pb-2">Esta ação não pode ser desfeita.</v-card-text>
        <v-card-actions class="px-6 pb-5" style="gap: 8px">
          <v-btn color="#5A6573" variant="flat" rounded="lg" class="text-none" @click="confirmDeletePessoaOpen = false">Cancelar</v-btn>
          <v-spacer />
          <v-btn color="error" variant="flat" rounded="lg" class="text-none" :loading="deletingPessoa" @click="deletarPessoa">Apagar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Confirm delete família -->
    <v-dialog v-model="confirmDeleteOpen" max-width="360" persistent>
      <v-card rounded="xl" style="background-color: #1E2530; border: 1px solid rgba(255,82,82,0.3)">
        <v-card-title class="px-6 py-4">
          <span class="text-subtitle-1 font-weight-bold">Apagar família?</span>
        </v-card-title>
        <v-card-text class="px-6 pb-2">
          Os membros <strong>não</strong> serão apagados, apenas desvinculados.
        </v-card-text>
        <v-card-actions class="px-6 pb-5" style="gap: 8px">
          <v-btn color="#5A6573" variant="flat" rounded="lg" class="text-none" @click="confirmDeleteOpen = false">Cancelar</v-btn>
          <v-spacer />
          <v-btn color="error" variant="flat" rounded="lg" class="text-none" :loading="deleting" @click="deletarFamilia">Apagar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<script setup>
import { ref, computed, defineAsyncComponent, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useSnackbarStore } from '@/stores/snackbar.store'
import { familiasApi } from '@/api/familias.api'
import { pessoasAcompanhamentoApi } from '@/api/pessoasAcompanhamento.api'
import { useDebounce } from '@/composables/useDebounce'

const PessoaAcompanhamentoFormDialog = defineAsyncComponent(() => import('@/components/PessoaAcompanhamentoFormDialog.vue'))

const auth = useAuthStore()
const snackbar = useSnackbarStore()
const router = useRouter()

const viewAtiva = ref('familias')

const loading = ref(false)
const familias = ref([])
const search = ref('')
const familiaAtiva = ref(null)
const membros = ref([])
const loadingMembros = ref(false)

const familiaFormOpen = ref(false)
const familiaEdit = ref(null)
const familiaFormNome = ref('')
const saving = ref(false)

const vincularOpen = ref(false)
const vincularSearch = ref('')
const vincularResultados = ref([])
const loadingVincular = ref(false)
const pessoaFormOpen = ref(false)

const confirmDeleteOpen = ref(false)
const deleting = ref(false)

const pessoas = ref([])
const loadingPessoas = ref(false)
const searchPessoas = ref('')
const pessoaSelecionada = ref(null)
const pessoaNovaOpen = ref(false)
const pessoaDetalheOpen = ref(false)
const pessoaEditOpen = ref(false)
const confirmDeletePessoaOpen = ref(false)
const deletingPessoa = ref(false)

const debouncedSearch = useDebounce(() => loadFamilias())
const debouncedVincularSearch = useDebounce(() => {
  if (vincularSearch.value.length < 2) { vincularResultados.value = []; return }
  buscarMembros()
})

const statCards = computed(() => [
  { label: 'Famílias cadastradas', value: familias.value.length, icon: 'mdi-home-group', color: '#4DB6AC', bg: 'rgba(77,182,172,0.12)' },
  { label: 'Membros vinculados', value: membros.value.length, icon: 'mdi-account-multiple', color: '#7EB8FF', bg: 'rgba(126,184,255,0.12)' },
])

function formatDate(str) {
  if (!str) return ''
  const d = new Date(str)
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function initials(nome) {
  if (!nome) return ''
  return nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

function onSearchClear() {
  search.value = ''
  loadFamilias()
}

async function loadFamilias() {
  loading.value = true
  try {
    const { data } = await familiasApi.list(search.value || undefined)
    familias.value = data
  } catch {
    snackbar.notify('Erro ao carregar famílias', 'error')
  } finally {
    loading.value = false
  }
}

async function selectFamilia(f) {
  familiaAtiva.value = f
  loadingMembros.value = true
  try {
    const { data } = await familiasApi.getMembros(f.id)
    membros.value = data
  } catch {
    snackbar.notify('Erro ao carregar membros', 'error')
  } finally {
    loadingMembros.value = false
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

function openFamiliaForm(f = null) {
  familiaEdit.value = f
  familiaFormNome.value = f?.nome ?? ''
  familiaFormOpen.value = true
}

async function salvarFamilia() {
  if (!familiaFormNome.value.trim()) return
  saving.value = true
  try {
    if (familiaEdit.value) {
      await familiasApi.update(familiaEdit.value.id, { nome: familiaFormNome.value.trim() })
      snackbar.notify('Família atualizada!')
      if (familiaAtiva.value?.id === familiaEdit.value.id) {
        familiaAtiva.value = { ...familiaAtiva.value, nome: familiaFormNome.value.trim() }
      }
    } else {
      await familiasApi.create({ nome: familiaFormNome.value.trim() })
      snackbar.notify('Família cadastrada!')
    }
    familiaFormOpen.value = false
    familiaFormNome.value = ''
    await loadFamilias()
  } catch (err) {
    const msg = err?.response?.data?.message
    snackbar.notify(msg ?? 'Erro ao salvar família', 'info')
  } finally {
    saving.value = false
  }
}

async function vincularMembro(membro) {
  try {
    await familiasApi.vincular(familiaAtiva.value.id, membro.id)
    snackbar.notify(`${membro.nome} vinculado!`)
    vincularOpen.value = false
    vincularSearch.value = ''
    vincularResultados.value = []
    const { data } = await familiasApi.getMembros(familiaAtiva.value.id)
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
  const { data } = await familiasApi.getMembros(familiaAtiva.value.id)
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

async function deletarFamilia() {
  deleting.value = true
  try {
    await familiasApi.remove(familiaAtiva.value.id)
    snackbar.notify('Família apagada')
    confirmDeleteOpen.value = false
    familiaAtiva.value = null
    await loadFamilias()
  } catch {
    snackbar.notify('Erro ao apagar família', 'error')
  } finally {
    deleting.value = false
  }
}

async function loadPessoas() {
  loadingPessoas.value = true
  try {
    const { data } = await pessoasAcompanhamentoApi.list(searchPessoas.value || undefined)
    pessoas.value = data
  } catch {
    snackbar.notify('Erro ao carregar pessoas', 'error')
  } finally {
    loadingPessoas.value = false
  }
}

const debouncedSearchPessoas = useDebounce(() => loadPessoas())

function onSearchPessoasClear() {
  searchPessoas.value = ''
  loadPessoas()
}

function onPessoaNovaSalva() {
  snackbar.notify('Pessoa cadastrada!')
  loadPessoas()
}

function onPessoaEditada() {
  snackbar.notify('Pessoa atualizada!')
  pessoaEditOpen.value = false
  loadPessoas()
}

async function deletarPessoa() {
  deletingPessoa.value = true
  try {
    await pessoasAcompanhamentoApi.remove(pessoaSelecionada.value.id)
    snackbar.notify('Pessoa apagada!')
    confirmDeletePessoaOpen.value = false
    pessoaSelecionada.value = null
    await loadPessoas()
  } catch {
    snackbar.notify('Erro ao apagar pessoa', 'error')
  } finally {
    deletingPessoa.value = false
  }
}

function handleLogout() {
  auth.logout()
  router.push('/login')
}

onMounted(loadFamilias)
</script>

<style scoped>
.app-shell { height: 100vh; display: flex; background: #0F1923; overflow: hidden; }

.sidebar { width: 240px; flex-shrink: 0; background: #141E28; border-right: 1px solid rgba(255,255,255,0.06); display: flex; flex-direction: column; overflow: hidden; }
.sidebar-top { flex: 1; overflow-y: auto; padding: 20px 14px 12px; }
.sidebar-bottom { padding: 12px 14px 20px; border-top: 1px solid rgba(255,255,255,0.06); }

.sidebar-brand { display: flex; align-items: center; gap: 10px; margin-bottom: 28px; padding: 0 4px; }
.brand-logo { width: 36px; height: 36px; border-radius: 10px; overflow: hidden; flex-shrink: 0; box-shadow: 0 0 0 1px rgba(77,182,172,0.25); }
.brand-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.brand-name { font-size: 16px; font-weight: 700; color: white; letter-spacing: -0.01em; }

.sidebar-section-label { font-size: 10px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.3); margin-bottom: 8px; padding: 0 4px; }

.sidebar-module-badge { display: flex; align-items: center; gap: 8px; background: rgba(77,182,172,0.08); border: 1px solid rgba(77,182,172,0.2); border-radius: 10px; padding: 8px 12px; font-size: 13px; font-weight: 600; color: rgba(255,255,255,0.9); }

.sidebar-nav { display: flex; flex-direction: column; gap: 2px; }

.nav-item { display: flex; align-items: center; gap: 10px; padding: 9px 10px; border-radius: 10px; border: none; background: transparent; color: rgba(255,255,255,0.65); font-size: 13px; font-weight: 500; cursor: pointer; transition: background 0.15s, color 0.15s; width: 100%; text-align: left; }
.nav-item:hover { background: rgba(255,255,255,0.06); color: white; }
.nav-item.accent { background: rgba(77,182,172,0.1); color: #4DB6AC; font-weight: 600; }
.nav-item.accent:hover { background: rgba(77,182,172,0.18); }
.nav-item.logout { color: rgba(255,255,255,0.5); }
.nav-item.logout:hover { background: rgba(255,82,82,0.08); color: #ff5252; }
.logout-svg { width: 18px; height: 18px; fill: currentColor; flex-shrink: 0; }

.nav-icon { width: 30px; height: 30px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

.familia-list { display: flex; flex-direction: column; gap: 2px; }
.list-loading { display: flex; justify-content: center; padding: 16px 0; }
.list-empty { font-size: 12px; color: rgba(255,255,255,0.3); padding: 8px 10px; }
.list-item-nome { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.sidebar-list-item { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 8px; border: none; background: transparent; color: rgba(255,255,255,0.55); font-size: 12.5px; cursor: pointer; transition: background 0.15s, color 0.15s; width: 100%; text-align: left; }
.sidebar-list-item:hover, .sidebar-list-item.active { background: rgba(77,182,172,0.1); color: #4DB6AC; }

.main-content { flex: 1; min-width: 0; overflow-y: auto; padding: 36px 40px; display: flex; flex-direction: column; }

.topbar { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 28px; }
.topbar-title { font-size: 26px; font-weight: 800; color: white; letter-spacing: -0.02em; line-height: 1.1; }
.topbar-sub { font-size: 13px; color: rgba(255,255,255,0.4); margin-top: 4px; }

.stats-row { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin-bottom: 36px; }
.stat-card { background: #1A2535; border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 20px; display: flex; align-items: center; gap: 16px; animation: fadeUp 0.4s ease both; }
.stat-card-icon { width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.stat-card-body { display: flex; flex-direction: column; }
.stat-value { font-size: 26px; font-weight: 800; color: white; line-height: 1; letter-spacing: -0.02em; }
.stat-label { font-size: 12px; color: rgba(255,255,255,0.45); margin-top: 3px; }

.section-header { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
.section-title { font-size: 15px; font-weight: 700; color: rgba(255,255,255,0.85); }
.section-count { font-size: 12px; color: rgba(255,255,255,0.3); background: rgba(255,255,255,0.06); border-radius: 20px; padding: 2px 10px; }

.state-center { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 80px 0; flex: 1; }
.state-empty p { font-size: 14px; color: rgba(255,255,255,0.3); }

.btn-ghost { background: none; border: 1px solid rgba(77,182,172,0.3); border-radius: 8px; padding: 6px 14px; font-size: 12px; color: #4DB6AC; cursor: pointer; transition: background 0.15s; display: inline-flex; align-items: center; gap: 5px; }
.btn-ghost:hover { background: rgba(77,182,172,0.08); }
.btn-ghost.danger { border-color: rgba(255,82,82,0.3); color: #ff5252; }
.btn-ghost.danger:hover { background: rgba(255,82,82,0.08); }

.familias-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
.familia-card { background: #1A2535; border: 1px solid rgba(255,255,255,0.07); border-radius: 14px; padding: 16px 20px; display: flex; align-items: center; gap: 14px; cursor: pointer; animation: fadeUp 0.35s ease both; transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s; }
.familia-card:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(0,0,0,0.35); border-color: rgba(77,182,172,0.3); }
.familia-card-avatar { width: 44px; height: 44px; border-radius: 12px; background: rgba(77,182,172,0.12); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.familia-card-body { flex: 1; min-width: 0; }
.familia-card-nome { display: block; font-size: 14px; font-weight: 600; color: white; }
.familia-card-data { display: block; font-size: 11px; color: rgba(255,255,255,0.35); margin-top: 3px; }

.detalhe-header { display: flex; align-items: center; gap: 16px; margin-bottom: 8px; }
.btn-back { background: none; border: none; color: rgba(255,255,255,0.45); font-size: 13px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; padding: 0; transition: color 0.15s; }
.btn-back:hover { color: white; }
.detalhe-titulo { display: flex; align-items: center; gap: 10px; flex: 1; }
.detalhe-titulo h2 { font-size: 20px; font-weight: 700; color: white; }

.membros-grid { display: flex; flex-direction: column; gap: 8px; }
.membro-card { background: #1A2535; border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; animation: fadeUp 0.35s ease both; }
.membro-card-body { flex: 1; min-width: 0; }
.membro-nome { display: block; font-size: 14px; font-weight: 600; color: white; }
.membro-info { display: flex; align-items: center; gap: 4px; font-size: 11px; color: rgba(255,255,255,0.4); margin-top: 2px; }
.membro-chip { flex-shrink: 0; }
.btn-desvincular { background: none; border: none; cursor: pointer; padding: 4px; border-radius: 6px; display: flex; align-items: center; transition: background 0.15s; }
.btn-desvincular:hover { background: rgba(255,82,82,0.1); }

.vincular-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; background: #141E28; border: 1px solid rgba(255,255,255,0.07); cursor: pointer; transition: border-color 0.15s, background 0.15s; }
.vincular-item:hover:not(.ja-vinculado) { border-color: rgba(77,182,172,0.4); background: rgba(77,182,172,0.05); }
.vincular-item.ja-vinculado { opacity: 0.45; cursor: default; }

.pessoas-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }
.pessoa-card-desktop { background: #1A2535; border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; cursor: pointer; animation: fadeUp 0.35s ease both; transition: border-color 0.15s, transform 0.15s; }
.pessoa-card-desktop:hover { border-color: rgba(77,182,172,0.3); transform: translateY(-2px); }
.pessoa-card-body { flex: 1; min-width: 0; }
.pessoa-card-nome { display: block; font-size: 14px; font-weight: 600; color: white; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pessoa-card-info { display: block; font-size: 11px; color: rgba(255,255,255,0.35); margin-top: 2px; }

@keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
</style>
