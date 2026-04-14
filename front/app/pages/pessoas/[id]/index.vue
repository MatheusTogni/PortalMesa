<template>
  <div class="space-y-4">
    <div class="flex items-center gap-3 animate-fade-in-up">
      <NuxtLink to="/pessoas" class="inline-flex items-center gap-2 text-sm text-zinc-500 active:text-zinc-300 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd"/></svg>
        Pessoas
      </NuxtLink>
      <span class="text-zinc-700">/</span>
      <span class="text-sm text-zinc-400 truncate">{{ pessoa?.nome }}</span>
    </div>

    <!-- Profile card -->
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-md shadow-black/30 animate-fade-in-up" style="animation-delay:40ms">
      <!-- Faixa topo com gradiente -->
      <div class="h-1.5 w-full" style="background: linear-gradient(90deg, #AF1D36 0%, #8f1830 60%, #333031 100%)" />
      <div class="p-4">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold shrink-0 shadow-lg"
              :style="{ background: `hsl(${(pessoa?.nome?.charCodeAt(0) ?? 65) * 5 % 360}, 50%, 20%)`, color: `hsl(${(pessoa?.nome?.charCodeAt(0) ?? 65) * 5 % 360}, 70%, 70%)`, border: `2px solid hsl(${(pessoa?.nome?.charCodeAt(0) ?? 65) * 5 % 360}, 40%, 30%)` }">
              {{ pessoa?.nome?.charAt(0)?.toUpperCase() }}
            </div>
            <div class="min-w-0">
              <h2 class="text-lg font-bold text-white truncate">{{ pessoa?.nome }}</h2>
              <p class="text-xs text-zinc-500 mt-0.5">Membro desde {{ formatDate(pessoa?.created_at) }}</p>
            </div>
          </div>
          <NuxtLink :to="`/pessoas/${route.params.id}/editar`">
            <button class="flex items-center gap-1.5 px-3 py-2 text-sm bg-zinc-800 active:bg-zinc-700 active:scale-95 border border-zinc-700 text-zinc-300 rounded-xl transition-all shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
              Editar
            </button>
          </NuxtLink>
        </div>

        <div class="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-zinc-800">
          <div class="bg-zinc-800/60 rounded-xl p-3 border border-zinc-700/40">
            <p class="text-xs text-zinc-500 mb-1 flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>
              Telefone
            </p>
            <p class="text-sm font-semibold text-white">{{ pessoa?.telefone || '—' }}</p>
          </div>
          <div class="bg-zinc-800/60 rounded-xl p-3 border border-zinc-700/40">
            <p class="text-xs text-zinc-500 mb-1 flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/></svg>
              Bairro
            </p>
            <p class="text-sm font-semibold text-white">{{ pessoa?.bairro || '—' }}</p>
          </div>
          <div class="bg-zinc-800/60 rounded-xl p-3 border border-zinc-700/40 col-span-2">
            <p class="text-xs text-zinc-500 mb-1 flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3" viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/></svg>
              Endereço
            </p>
            <p class="text-sm font-semibold text-white">{{ pessoa?.endereco || '—' }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Roupas card -->
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-md shadow-black/30 animate-fade-in-up" style="animation-delay:80ms">
      <div class="px-4 py-3.5 border-b border-zinc-800 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-lg bg-red-600/10 border border-red-600/20 flex items-center justify-center shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-red-400" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clip-rule="evenodd"/><path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z"/></svg>
          </div>
          <span class="font-semibold text-white text-sm">Histórico</span>
        </div>
        <div class="flex gap-2 text-xs">
          <span class="px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400">🧥 {{ totaisPessoa.roupas }}</span>
          <span class="px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400">👟 {{ totaisPessoa.calcados }}</span>
          <span class="px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400">🎒 {{ totaisPessoa.acessorios }}</span>
        </div>
      </div>

      <div v-if="!retiradas?.length" class="py-12 flex flex-col items-center gap-2 text-center px-4">
        <div class="w-12 h-12 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-1">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-zinc-600" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clip-rule="evenodd"/><path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z"/></svg>
        </div>
        <p class="text-zinc-500 text-sm">Nenhuma movimentação registrada.</p>
      </div>
      <div v-else class="divide-y divide-zinc-800/70">
        <div v-for="(r, i) in retiradas" :key="r.id"
          class="flex items-center gap-3 px-4 py-3.5 animate-fade-in-up"
          :style="{ animationDelay: (i * 40 + 100) + 'ms' }">
          <div class="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center border"
            :class="r.tipo === 'entrada' ? 'bg-green-500/10 border-green-600/25' : 'bg-red-600/10 border-red-600/20'">
            <svg v-if="r.tipo === 'entrada'" xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/>
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"/>
            </svg>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span v-if="r.qtd_roupas > 0"
                class="text-xs px-2 py-0.5 rounded-full border font-medium"
                :class="r.tipo === 'entrada' ? 'bg-green-500/10 text-green-400 border-green-600/20' : 'bg-zinc-800 text-zinc-300 border-zinc-700'">{{ r.qtd_roupas }} roupa{{ r.qtd_roupas !== 1 ? 's' : '' }}</span>
              <span v-if="r.qtd_calcados > 0"
                class="text-xs px-2 py-0.5 rounded-full border font-medium"
                :class="r.tipo === 'entrada' ? 'bg-green-500/10 text-green-400 border-green-600/20' : 'bg-zinc-800 text-zinc-300 border-zinc-700'">{{ r.qtd_calcados }} par{{ r.qtd_calcados !== 1 ? 'es' : '' }}</span>
              <span v-if="r.qtd_acessorios > 0"
                class="text-xs px-2 py-0.5 rounded-full border font-medium"
                :class="r.tipo === 'entrada' ? 'bg-green-500/10 text-green-400 border-green-600/20' : 'bg-zinc-800 text-zinc-300 border-zinc-700'">{{ r.qtd_acessorios }} acessório{{ r.qtd_acessorios !== 1 ? 's' : '' }}</span>
              <span class="text-xs text-zinc-600">{{ formatDate(r.data_movimentacao) }}</span>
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
