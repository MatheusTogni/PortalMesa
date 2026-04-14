<template>
  <div class="flex flex-col min-h-[calc(100dvh-8rem)] py-4 gap-4">

    <!-- Stats -->
    <div class="grid grid-cols-2 gap-3">
      <div class="stat-card animate-fade-in-up" style="animation-delay:0ms">
        <div class="stat-accent bg-red-600/30" />
        <p class="text-2xl font-bold text-white">{{ stats.totalPessoas }}</p>
        <p class="text-xs text-zinc-500 mt-0.5">pessoas</p>
      </div>
      <div class="stat-card animate-fade-in-up" style="animation-delay:60ms">
        <div class="stat-accent bg-zinc-600/40" />
        <p class="text-2xl font-bold text-white">{{ stats.totalMovimentacoes }}</p>
        <p class="text-xs text-zinc-500 mt-0.5 leading-tight text-center">movimentações</p>
      </div>
      <div class="stat-card animate-fade-in-up" style="animation-delay:120ms">
        <div class="stat-accent bg-red-600/40" />
        <p class="text-2xl font-bold text-red-400">{{ stats.totalPecasSaida }}</p>
        <p class="text-xs text-zinc-500 mt-0.5 leading-tight text-center">peças saídas</p>
      </div>
      <div class="stat-card animate-fade-in-up" style="animation-delay:180ms">
        <div class="stat-accent bg-green-600/40" />
        <p class="text-2xl font-bold text-green-400">{{ stats.totalPecasEntrada }}</p>
        <p class="text-xs text-zinc-500 mt-0.5 leading-tight text-center">peças entrada</p>
      </div>
    </div>

    <!-- Módulos -->
    <div class="grid grid-cols-2 gap-3">
      <NuxtLink to="/pessoas" class="module-card group animate-fade-in-up" style="animation-delay:240ms">
        <div class="module-icon">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
          </svg>
        </div>
        <div class="mt-3 text-left w-full">
          <p class="font-bold text-white text-sm">Pessoas</p>
          <p class="text-zinc-500 text-xs mt-0.5">Cadastro de membros</p>
        </div>
        <div class="mt-3 w-full flex justify-between items-center">
          <span class="text-xs text-zinc-600">{{ stats.totalPessoas }} registros</span>
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-zinc-600 group-active:text-red-500 transition-colors" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
          </svg>
        </div>
      </NuxtLink>

      <NuxtLink to="/roupas" class="module-card group animate-fade-in-up" style="animation-delay:300ms">
        <div class="module-icon">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clip-rule="evenodd"/>
            <path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z"/>
          </svg>
        </div>
        <div class="mt-3 text-left w-full">
          <p class="font-bold text-white text-sm">Roupas</p>
          <p class="text-zinc-500 text-xs mt-0.5">Doações e retiradas</p>
        </div>
        <div class="mt-3 w-full flex justify-between items-center">
          <span class="text-xs text-zinc-600">{{ stats.totalMovimentacoes }} movimentações</span>
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-zinc-600 group-active:text-red-500 transition-colors" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
          </svg>
        </div>
      </NuxtLink>
    </div>

  </div>
</template>

<script setup lang="ts">
const { get } = useApi()

const [{ data: pessoas }, { data: movimentacoes }] = await Promise.all([
  useAsyncData('dash-pessoas', () => get<any[]>('/pessoas'), { server: false }),
  useAsyncData('dash-retiradas', () => get<any[]>('/roupas'), { server: false }),
])

const stats = computed(() => ({
  totalPessoas: pessoas.value?.length ?? 0,
  totalMovimentacoes: movimentacoes.value?.length ?? 0,
  totalPecasSaida: movimentacoes.value
    ?.filter((r: any) => r.tipo === 'saida')
    .reduce((acc: number, r: any) => acc + Number(r.qtd_roupas) + Number(r.qtd_calcados) + Number(r.qtd_acessorios), 0) ?? 0,
  totalPecasEntrada: movimentacoes.value
    ?.filter((r: any) => r.tipo === 'entrada')
    .reduce((acc: number, r: any) => acc + Number(r.qtd_roupas) + Number(r.qtd_calcados) + Number(r.qtd_acessorios), 0) ?? 0,
}))
</script>

<style scoped>
@reference "~/assets/css/main.css";

.stat-card {
  @apply relative flex flex-col items-center justify-center p-4 rounded-2xl bg-zinc-900 border border-red-600/20 shadow-md shadow-black/30 overflow-hidden;
}
.stat-accent {
  @apply absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl;
}
.module-card {
  @apply relative flex flex-col p-5 rounded-2xl bg-zinc-900 border border-red-600/20 shadow-md shadow-black/30 active:scale-[0.97] active:border-red-600/50 transition-all duration-150 cursor-pointer overflow-hidden;
}
.module-card::after {
  content: '';
  @apply absolute inset-0 bg-red-600/0 active:bg-red-600/5 transition-colors duration-150 pointer-events-none rounded-2xl;
}
.module-icon {
  @apply w-12 h-12 rounded-xl bg-zinc-800 group-active:bg-red-600/25 flex items-center justify-center text-red-600 transition-all duration-150;
  box-shadow: 0 0 0 0 rgb(175 29 54 / 0);
}
.module-card:active .module-icon {
  box-shadow: 0 0 12px rgb(175 29 54 / 0.4);
}
</style>
