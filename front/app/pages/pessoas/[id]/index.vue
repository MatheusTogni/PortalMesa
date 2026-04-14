<template>
  <div class="space-y-4">
    <div class="flex items-center gap-3">
      <NuxtLink to="/pessoas" class="inline-flex items-center gap-2 text-sm text-zinc-500 active:text-zinc-300 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd"/></svg>
        Pessoas
      </NuxtLink>
      <span class="text-gray-700">/</span>
      <span class="text-sm text-zinc-300">{{ pessoa?.nome }}</span>
    </div>

    <!-- Profile card -->
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-red-600/10 border border-red-600/20 flex items-center justify-center text-xl font-bold text-red-400 shrink-0">
            {{ pessoa?.nome?.charAt(0)?.toUpperCase() }}
          </div>
          <div class="min-w-0">
            <h2 class="text-lg font-bold text-white truncate">{{ pessoa?.nome }}</h2>
            <p class="text-xs text-zinc-500 mt-0.5">Membro desde {{ formatDate(pessoa?.created_at) }}</p>
          </div>
        </div>
        <NuxtLink :to="`/pessoas/${route.params.id}/editar`">
          <button class="flex items-center gap-1.5 px-3 py-2 text-sm bg-zinc-800 active:bg-zinc-700 border border-zinc-700 text-zinc-300 rounded-xl transition-colors shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
            Editar
          </button>
        </NuxtLink>
      </div>

      <div class="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-zinc-800">
        <div class="bg-zinc-800/50 rounded-xl p-3">
          <p class="text-xs text-zinc-500 mb-1">Telefone</p>
          <p class="text-sm font-medium text-white">{{ pessoa?.telefone || '—' }}</p>
        </div>
        <div class="bg-zinc-800/50 rounded-xl p-3">
          <p class="text-xs text-zinc-500 mb-1">Bairro</p>
          <p class="text-sm font-medium text-white">{{ pessoa?.bairro || '—' }}</p>
        </div>
        <div class="bg-zinc-800/50 rounded-xl p-3 col-span-2">
          <p class="text-xs text-zinc-500 mb-1">Endereço</p>
          <p class="text-sm font-medium text-white">{{ pessoa?.endereco || '—' }}</p>
        </div>
      </div>
    </div>

    <!-- Roupas card -->
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
      <div class="px-4 py-4 border-b border-zinc-800 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-lg bg-red-600/10 flex items-center justify-center shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-red-400" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clip-rule="evenodd"/><path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z"/></svg>
          </div>
          <span class="font-semibold text-white text-sm">Histórico</span>
        </div>
        <div class="flex gap-3 text-xs text-zinc-500">
          <span>🧥 <span class="text-zinc-300 font-semibold">{{ totaisPessoa.roupas }}</span></span>
          <span>👟 <span class="text-zinc-300 font-semibold">{{ totaisPessoa.calcados }}</span></span>
          <span>🎒 <span class="text-zinc-300 font-semibold">{{ totaisPessoa.acessorios }}</span></span>
        </div>
      </div>

      <div v-if="!retiradas?.length" class="py-12 flex flex-col items-center gap-2 text-center">
        <p class="text-zinc-600 text-sm">Nenhuma movimentação registrada.</p>
      </div>
      <div v-else class="divide-y divide-zinc-800">
        <div v-for="r in retiradas" :key="r.id" class="flex items-center gap-3 px-4 py-3.5">
          <div class="shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
            :class="r.tipo === 'entrada' ? 'bg-green-500/10' : 'bg-red-600/10'">
            <svg v-if="r.tipo === 'entrada'" xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/>
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"/>
            </svg>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span v-if="r.qtd_roupas > 0" class="text-xs px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-300">{{ r.qtd_roupas }} roupa{{ r.qtd_roupas !== 1 ? 's' : '' }}</span>
              <span v-if="r.qtd_calcados > 0" class="text-xs px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-300">{{ r.qtd_calcados }} par{{ r.qtd_calcados !== 1 ? 'es' : '' }}</span>
              <span v-if="r.qtd_acessorios > 0" class="text-xs px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-300">{{ r.qtd_acessorios }} acessório{{ r.qtd_acessorios !== 1 ? 's' : '' }}</span>
              <span class="text-xs text-zinc-500">{{ formatDate(r.data_movimentacao) }}</span>
            </div>
            <p v-if="r.observacoes" class="text-xs text-zinc-500 mt-1 truncate">{{ r.observacoes }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { get } = useApi()
const route = useRoute()

const [{ data: pessoa }, { data: retiradas }, { data: totalData }] = await Promise.all([
  useAsyncData('pessoa-detalhe', () => get<any>(`/pessoas/${route.params.id}`), { server: false }),
  useAsyncData('pessoa-retiradas', () => get<any[]>(`/roupas/pessoa/${route.params.id}`), { server: false }),
  useAsyncData('pessoa-total', () => get<any>(`/roupas/pessoa/${route.params.id}/total`), { server: false }),
])

const totaisPessoa = computed(() => ({
  roupas:     totalData.value?.total_roupas ?? 0,
  calcados:   totalData.value?.total_calcados ?? 0,
  acessorios: totalData.value?.total_acessorios ?? 0,
}))

function formatDate(d: string) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('pt-BR')
}
</script>
