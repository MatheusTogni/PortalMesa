<template>
  <div class="space-y-4">
    <!-- Botões -->
    <div class="grid grid-cols-2 gap-2 animate-fade-in-up">
      <NuxtLink to="/roupas/nova?tipo=entrada" class="flex-1">
        <button class="w-full flex items-center justify-center gap-2 bg-green-700 active:bg-green-800 active:scale-[0.97] text-white text-sm font-semibold px-3.5 py-3 rounded-xl transition-all shadow-lg shadow-green-900/30">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>
          Entrada
        </button>
      </NuxtLink>
      <NuxtLink to="/roupas/nova?tipo=saida" class="flex-1">
        <button class="w-full flex items-center justify-center gap-2 bg-red-600 active:bg-red-700 active:scale-[0.97] text-white text-sm font-semibold px-3.5 py-3 rounded-xl transition-all shadow-lg shadow-red-900/30">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"/></svg>
          Saída
        </button>
      </NuxtLink>
    </div>

    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-md shadow-black/30">
      <div v-if="pending" class="p-4 space-y-3">
        <div v-for="i in 5" :key="i" class="h-16 bg-zinc-800 rounded-xl animate-pulse" />
      </div>

      <div v-else-if="!retiradas?.length" class="py-16 flex flex-col items-center gap-3 text-center px-4">
        <div class="w-16 h-16 rounded-2xl bg-red-600/10 border border-red-600/20 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-red-600/60" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clip-rule="evenodd"/><path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z"/></svg>
        </div>
        <p class="text-zinc-300 font-semibold">Nenhum registro ainda</p>
        <p class="text-zinc-600 text-sm">Use os botões acima para registrar entrada ou saída</p>
      </div>

      <div v-else class="divide-y divide-zinc-800/70">
        <div
          v-for="(r, i) in retiradas"
          :key="r.id"
          class="flex items-center gap-3 px-4 py-3.5 animate-fade-in-up"
          :style="{ animationDelay: i * 45 + 'ms' }"
        >
          <!-- Badge tipo com borda colorida -->
          <div class="shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center border"
            :class="r.tipo === 'entrada'
              ? 'bg-green-500/10 border-green-600/30'
              : 'bg-red-600/10 border-red-600/25'">
            <svg v-if="r.tipo === 'entrada'" xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/>
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"/>
            </svg>
          </div>

          <div class="flex-1 min-w-0">
            <NuxtLink :to="`/pessoas/${r.pessoa_id}`" class="font-semibold text-white truncate block active:text-red-400 transition-colors">
              {{ r.pessoa_nome }}
            </NuxtLink>
            <div class="flex items-center gap-1.5 mt-1 flex-wrap">
              <span v-if="r.qtd_roupas > 0"
                class="text-xs px-2 py-0.5 rounded-full font-medium"
                :class="r.tipo === 'entrada' ? 'bg-green-500/10 text-green-400 border border-green-600/20' : 'bg-zinc-800 text-zinc-300 border border-zinc-700'">{{ r.qtd_roupas }} roupa{{ r.qtd_roupas !== 1 ? 's' : '' }}</span>
              <span v-if="r.qtd_calcados > 0"
                class="text-xs px-2 py-0.5 rounded-full font-medium"
                :class="r.tipo === 'entrada' ? 'bg-green-500/10 text-green-400 border border-green-600/20' : 'bg-zinc-800 text-zinc-300 border border-zinc-700'">{{ r.qtd_calcados }} par{{ r.qtd_calcados !== 1 ? 'es' : '' }}</span>
              <span v-if="r.qtd_acessorios > 0"
                class="text-xs px-2 py-0.5 rounded-full font-medium"
                :class="r.tipo === 'entrada' ? 'bg-green-500/10 text-green-400 border border-green-600/20' : 'bg-zinc-800 text-zinc-300 border border-zinc-700'">{{ r.qtd_acessorios }} acessório{{ r.qtd_acessorios !== 1 ? 's' : '' }}</span>
              <span class="text-xs text-zinc-600">{{ formatDate(r.data_movimentacao) }}</span>
            </div>
          </div>
          <button class="p-2 text-zinc-600 active:text-red-400 active:bg-red-400/10 active:scale-90 rounded-xl transition-all shrink-0" @click="confirmarRemover(r)">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
          </button>
        </div>
      </div>

      <div v-if="retiradas?.length" class="px-4 py-3 border-t border-zinc-800/70 flex items-center justify-between">
        <p class="text-xs text-zinc-600">{{ retiradas?.length }} registro{{ retiradas?.length !== 1 ? 's' : '' }}</p>
        <div class="flex gap-2">
          <span class="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-600/20">{{ totais.entradas }} entrada{{ totais.entradas !== 1 ? 's' : '' }}</span>
          <span class="text-xs px-2 py-0.5 rounded-full bg-red-600/10 text-red-400 border border-red-600/20">{{ totais.saidas }} saída{{ totais.saidas !== 1 ? 's' : '' }}</span>
        </div>
      </div>
    </div>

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
              <h2 class="font-semibold text-white">Remover retirada</h2>
              <p class="text-xs text-zinc-500">Esta ação não pode ser desfeita</p>
            </div>
          </div>
          <p class="text-sm text-zinc-400 mb-6">Remover retirada de <span class="text-white font-semibold">{{ selecionada?.pessoa_nome }}</span>?</p>
          <div class="flex gap-3">
            <button class="flex-1 px-4 py-3 text-sm rounded-xl bg-zinc-800 active:bg-zinc-700 active:scale-95 text-zinc-300 font-medium transition-all" @click="modalAberto = false">Cancelar</button>
            <button class="flex-1 px-4 py-3 text-sm rounded-xl bg-red-600 active:bg-red-700 active:scale-95 text-white font-semibold transition-all shadow-lg shadow-red-900/30 disabled:opacity-50" :disabled="removendo" @click="remover">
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
const modalAberto = ref(false)
const selecionada = ref<any>(null)
const removendo = ref(false)

const { data: retiradas, pending, refresh } = await useAsyncData('retiradas', () => get<any[]>('/roupas'), { server: false })

const totais = computed(() => ({
  entradas:   retiradas.value?.filter((r: any) => r.tipo === 'entrada').length ?? 0,
  saidas:     retiradas.value?.filter((r: any) => r.tipo === 'saida').length ?? 0,
  roupas:     retiradas.value?.filter((r: any) => r.tipo === 'saida').reduce((a: number, r: any) => a + Number(r.qtd_roupas), 0) ?? 0,
  calcados:   retiradas.value?.filter((r: any) => r.tipo === 'saida').reduce((a: number, r: any) => a + Number(r.qtd_calcados), 0) ?? 0,
  acessorios: retiradas.value?.filter((r: any) => r.tipo === 'saida').reduce((a: number, r: any) => a + Number(r.qtd_acessorios), 0) ?? 0,
}))

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('pt-BR')
}

function confirmarRemover(r: any) {
  selecionada.value = r
  modalAberto.value = true
}

async function remover() {
  removendo.value = true
  await del(`/roupas/${selecionada.value.id}`)
  modalAberto.value = false
  removendo.value = false
  refresh()
}
</script>
