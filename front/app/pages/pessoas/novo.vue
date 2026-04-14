<template>
  <div class="max-w-xl">
    <NuxtLink to="/pessoas" class="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-6">
      <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd"/></svg>
      Voltar para Pessoas
    </NuxtLink>

    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
      <div class="px-6 py-5 border-b border-zinc-800 flex items-center gap-3">
        <div class="w-9 h-9 rounded-xl bg-red-600/10 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"/></svg>
        </div>
        <div>
          <h2 class="font-semibold text-white">Nova Pessoa</h2>
          <p class="text-xs text-zinc-500">Preencha os dados do novo membro</p>
        </div>
      </div>

      <form @submit.prevent="salvar" class="p-6 space-y-5">
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Nome completo *</label>
          <input v-model="form.nome" type="text" required placeholder="Ex: João da Silva"
            class="w-full px-4 py-3 text-sm bg-zinc-800 border border-zinc-700 text-white placeholder-gray-600 rounded-xl focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/50 transition-all" />
        </div>

        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Telefone</label>
          <input v-model="form.telefone" type="tel" placeholder="(11) 99999-9999"
            class="w-full px-4 py-3 text-sm bg-zinc-800 border border-zinc-700 text-white placeholder-gray-600 rounded-xl focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/50 transition-all" />
        </div>

        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Endereço</label>
          <input v-model="form.endereco" type="text" placeholder="Rua, número, complemento"
            class="w-full px-4 py-3 text-sm bg-zinc-800 border border-zinc-700 text-white placeholder-gray-600 rounded-xl focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/50 transition-all" />
        </div>

        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Bairro</label>
          <input v-model="form.bairro" type="text" placeholder="Nome do bairro"
            class="w-full px-4 py-3 text-sm bg-zinc-800 border border-zinc-700 text-white placeholder-gray-600 rounded-xl focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/50 transition-all" />
        </div>

        <div class="flex gap-3 pt-2">
          <NuxtLink to="/pessoas" class="flex-1">
            <button type="button" class="w-full px-4 py-3 text-sm rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium transition-colors">Cancelar</button>
          </NuxtLink>
          <button type="submit" :disabled="salvando"
            class="flex-1 px-4 py-3 text-sm rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition-colors shadow-lg shadow-red-950 disabled:opacity-50">
            {{ salvando ? 'Salvando...' : 'Cadastrar Pessoa' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const { post } = useApi()
const router = useRouter()
const salvando = ref(false)
const form = reactive({ nome: '', telefone: '', endereco: '', bairro: '' })

async function salvar() {
  salvando.value = true
  await post('/pessoas', form)
  router.push('/pessoas')
}
</script>
