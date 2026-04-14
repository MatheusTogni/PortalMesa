<template>
  <div class="space-y-4">
    <!-- Header -->
    <div class="flex items-center gap-3 animate-fade-in-up">
      <div class="relative flex-1">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/>
        </svg>
        <input
          v-model="search"
          type="text"
          placeholder="Buscar pessoa..."
          class="w-full pl-9 pr-4 py-2.5 text-sm bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-600 rounded-xl focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-600/20 transition-all"
        />
      </div>
      <NuxtLink to="/pessoas/novo">
        <button class="flex items-center gap-1.5 bg-red-600 active:bg-red-700 active:scale-95 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-red-900/30 shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>
          Novo
        </button>
      </NuxtLink>
    </div>

    <!-- Lista -->
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-md shadow-black/30">
      <!-- loading skeleton -->
      <div v-if="pending" class="p-4 space-y-3">
        <div v-for="i in 5" :key="i" class="h-16 bg-zinc-800 rounded-xl animate-pulse" />
      </div>

      <div v-else-if="!pessoas?.length" class="py-16 flex flex-col items-center gap-3 text-center px-4">
        <div class="w-16 h-16 rounded-2xl bg-red-600/10 border border-red-600/20 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-red-600/60" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
          </svg>
        </div>
        <p class="text-zinc-300 font-semibold">Nenhuma pessoa encontrada</p>
        <p class="text-zinc-600 text-sm">Cadastre a primeira pessoa para começar</p>
        <NuxtLink to="/pessoas/novo">
          <button class="mt-1 px-4 py-2 text-sm bg-red-600 active:bg-red-700 text-white rounded-xl font-medium transition-colors">Cadastrar agora</button>
        </NuxtLink>
      </div>

      <div v-else class="divide-y divide-zinc-800/70">
        <NuxtLink
          v-for="(p, i) in pessoas"
          :key="p.id"
          :to="`/pessoas/${p.id}`"
          class="group flex items-center gap-3 px-4 py-3.5 active:bg-zinc-800/80 transition-colors animate-fade-in-up"
          :style="{ animationDelay: i * 45 + 'ms' }"
        >
          <!-- Avatar com inicial -->
          <div class="w-11 h-11 rounded-2xl flex items-center justify-center text-sm font-bold shrink-0 transition-all"
            :style="{ background: `hsl(${(p.nome?.charCodeAt(0) ?? 65) * 5 % 360}, 50%, 25%)`, color: `hsl(${(p.nome?.charCodeAt(0) ?? 65) * 5 % 360}, 70%, 75%)`, border: `1.5px solid hsl(${(p.nome?.charCodeAt(0) ?? 65) * 5 % 360}, 40%, 35%)` }">
            {{ p.nome?.charAt(0)?.toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-semibold text-white truncate group-active:text-red-400 transition-colors">{{ p.nome }}</p>
            <p class="text-xs text-zinc-500 mt-0.5 truncate">{{ p.telefone || p.bairro || 'Sem contato' }}</p>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <NuxtLink :to="`/pessoas/${p.id}/editar`" @click.stop>
              <button class="p-2 text-zinc-600 active:text-zinc-200 active:bg-zinc-700 rounded-lg transition-all active:scale-90" title="Editar">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
              </button>
            </NuxtLink>
            <button class="p-2 text-zinc-600 active:text-red-400 active:bg-red-400/10 rounded-lg transition-all active:scale-90" title="Remover" @click.stop.prevent="confirmarRemover(p)">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
            </button>
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-zinc-700 group-active:text-red-500 transition-colors ml-1" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
            </svg>
          </div>
        </NuxtLink>
      </div>

      <!-- Footer count -->
      <div v-if="pessoas?.length" class="px-4 py-3 border-t border-zinc-800/70 flex items-center justify-between">
        <p class="text-xs text-zinc-600">{{ pessoas?.length }} pessoa{{ pessoas?.length !== 1 ? 's' : '' }} cadastrada{{ pessoas?.length !== 1 ? 's' : '' }}</p>
        <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse" title="Online"></div>
      </div>
    </div>

    <!-- Modal -->
    <Transition
      enter-active-class="transition-all duration-200"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition-all duration-150"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95">
      <div v-if="modalAberto" class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div class="bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl shadow-black/50 p-6 w-full max-w-sm">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-xl bg-red-600/15 border border-red-600/20 flex items-center justify-center shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
            </div>
            <div>
              <h2 class="font-semibold text-white">Remover pessoa</h2>
              <p class="text-xs text-zinc-500">Esta ação não pode ser desfeita</p>
            </div>
          </div>
          <p class="text-sm text-zinc-400 mb-6">Remover <span class="text-white font-semibold">{{ selecionada?.nome }}</span>?</p>
          <div class="flex gap-3">
            <button class="flex-1 px-4 py-3 text-sm rounded-xl bg-zinc-800 active:bg-zinc-700 active:scale-95 text-zinc-300 transition-all font-medium" @click="modalAberto = false">Cancelar</button>
            <button class="flex-1 px-4 py-3 text-sm rounded-xl bg-red-600 active:bg-red-700 active:scale-95 text-white transition-all font-semibold shadow-lg shadow-red-900/30 disabled:opacity-50" :disabled="removendo" @click="remover">
              {{ removendo ? 'Removendo...' : 'Remover' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
const { get, del } = useApi()
const search = ref('')
const modalAberto = ref(false)
const selecionada = ref<any>(null)
const removendo = ref(false)

const { data: pessoas, pending, refresh } = await useAsyncData(
  'pessoas',
  () => get<any[]>(`/pessoas${search.value ? `?search=${encodeURIComponent(search.value)}` : ''}`),
  { watch: [search], server: false },
)

function confirmarRemover(p: any) {
  selecionada.value = p
  modalAberto.value = true
}

async function remover() {
  removendo.value = true
  await del(`/pessoas/${selecionada.value.id}`)
  modalAberto.value = false
  removendo.value = false
  refresh()
}
</script>
