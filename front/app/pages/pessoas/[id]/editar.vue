<template>
  <div class="max-w-xl">
    <NuxtLink :to="`/pessoas/${route.params.id}`" class="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-6">
      <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd"/></svg>
      Voltar
    </NuxtLink>

    <div v-if="pessoa" class="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
      <div class="px-6 py-5 border-b border-zinc-800 flex items-center gap-3">
        <div class="w-9 h-9 rounded-xl bg-red-600/10 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
        </div>
        <div>
          <h2 class="font-semibold text-white">Editar Pessoa</h2>
          <p class="text-xs text-zinc-500">{{ pessoa.nome }}</p>
        </div>
      </div>

      <form @submit.prevent="salvar" class="p-6 space-y-5">
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Nome completo *</label>
          <input v-model="form.nome" type="text" required
            class="w-full px-4 py-3 text-sm bg-zinc-800 border border-zinc-700 text-white rounded-xl focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/50 transition-all" />
        </div>

        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Telefone</label>
          <input v-model="form.telefone" type="tel"
            class="w-full px-4 py-3 text-sm bg-zinc-800 border border-zinc-700 text-white rounded-xl focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/50 transition-all" />
        </div>

        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Endereço</label>
          <input v-model="form.endereco" type="text"
            class="w-full px-4 py-3 text-sm bg-zinc-800 border border-zinc-700 text-white rounded-xl focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/50 transition-all" />
        </div>

        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Bairro</label>
          <input v-model="form.bairro" type="text"
            class="w-full px-4 py-3 text-sm bg-zinc-800 border border-zinc-700 text-white rounded-xl focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/50 transition-all" />
        </div>
        <div class="flex gap-3 pt-2">
          <NuxtLink :to="`/pessoas/${route.params.id}`" class="flex-1">
            <button type="button" class="w-full px-4 py-3 text-sm rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium transition-colors">Cancelar</button>
          </NuxtLink>
          <button type="submit" :disabled="salvando"
            class="flex-1 px-4 py-3 text-sm rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition-colors shadow-lg shadow-red-950 disabled:opacity-50">
            {{ salvando ? 'Salvando...' : 'Salvar Alterações' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const { get, put } = useApi()
const route = useRoute()
const router = useRouter()
const salvando = ref(false)

const { data: pessoa } = await useAsyncData('pessoa-edit', () => get<any>(`/pessoas/${route.params.id}`), { server: false })

const form = reactive({
  nome: pessoa.value?.nome ?? '',
  telefone: pessoa.value?.telefone ?? '',
  endereco: pessoa.value?.endereco ?? '',
  bairro: pessoa.value?.bairro ?? '',
})

async function salvar() {
  salvando.value = true
  await put(`/pessoas/${route.params.id}`, form)
  router.push(`/pessoas/${route.params.id}`)
}
</script>
