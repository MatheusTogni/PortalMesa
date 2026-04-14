<template>
  <div class="max-w-xl">
    <NuxtLink to="/roupas" class="inline-flex items-center gap-2 text-sm text-zinc-500 active:text-zinc-300 transition-colors mb-6">
      <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd"/></svg>
      Voltar para Roupas
    </NuxtLink>

    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-zinc-800 flex items-center gap-3">
        <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          :class="form.tipo === 'entrada' ? 'bg-green-500/10' : 'bg-red-600/10'">
          <svg v-if="form.tipo === 'entrada'" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div>
          <h2 class="font-semibold text-white">{{ form.tipo === 'entrada' ? 'Registrar Entrada' : 'Registrar Saída' }}</h2>
          <p class="text-xs" :class="form.tipo === 'entrada' ? 'text-green-500' : 'text-red-500'">{{ form.tipo === 'entrada' ? 'Itens recebidos no estoque' : 'Itens doados a uma pessoa' }}</p>
        </div>
      </div>

      <form @submit.prevent="salvar" class="p-5 space-y-5">

        <!-- Pessoa -->
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Pessoa *</label>
          <select v-model="form.pessoa_id" required
            class="w-full px-4 py-3 text-sm bg-zinc-800 border border-zinc-700 text-white rounded-xl focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/50 transition-all">
            <option value="" disabled>Selecione uma pessoa</option>
            <option v-for="p in pessoas" :key="p.id" :value="p.id">{{ p.nome }}</option>
          </select>
        </div>

        <!-- Quantidades -->
        <div class="space-y-2">
          <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Quantidades</label>
          <div class="grid grid-cols-3 gap-2">
            <div class="space-y-1">
              <p class="text-xs text-zinc-500 text-center">Roupas</p>
              <input v-model.number="form.qtd_roupas" type="number" min="0"
                class="w-full px-3 py-3 text-sm text-center bg-zinc-800 border border-zinc-700 text-white rounded-xl focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/50 transition-all" />
            </div>
            <div class="space-y-1">
              <p class="text-xs text-zinc-500 text-center">Calçados</p>
              <input v-model.number="form.qtd_calcados" type="number" min="0"
                class="w-full px-3 py-3 text-sm text-center bg-zinc-800 border border-zinc-700 text-white rounded-xl focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/50 transition-all" />
            </div>
            <div class="space-y-1">
              <p class="text-xs text-zinc-500 text-center">Acessórios</p>
              <input v-model.number="form.qtd_acessorios" type="number" min="0"
                class="w-full px-3 py-3 text-sm text-center bg-zinc-800 border border-zinc-700 text-white rounded-xl focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/50 transition-all" />
            </div>
          </div>
        </div>

        <!-- Observações -->
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Observações</label>
          <textarea v-model="form.observacoes" rows="2" placeholder="Informações adicionais (opcional)..."
            class="w-full px-4 py-3 text-sm bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-600 rounded-xl focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/50 transition-all resize-none" />
        </div>

        <div class="flex gap-3 pt-1">
          <NuxtLink to="/roupas" class="flex-1">
            <button type="button" class="w-full px-4 py-3 text-sm rounded-xl bg-zinc-800 active:bg-zinc-700 text-zinc-300 font-medium transition-colors">Cancelar</button>
          </NuxtLink>
          <button type="submit" :disabled="salvando || !form.pessoa_id"
            class="flex-1 px-4 py-3 text-sm rounded-xl text-white font-semibold transition-colors disabled:opacity-50"
            :class="form.tipo === 'entrada' ? 'bg-green-600 active:bg-green-700' : 'bg-red-600 active:bg-red-700'">
            {{ salvando ? 'Salvando...' : (form.tipo === 'entrada' ? 'Registrar Entrada' : 'Registrar Saída') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const { get, post } = useApi()
const router = useRouter()
const route = useRoute()
const salvando = ref(false)

const { data: pessoas } = await useAsyncData('pessoas-select', () => get<any[]>('/pessoas'), { server: false })

const tipo = (route.query.tipo === 'entrada' ? 'entrada' : 'saida') as 'entrada' | 'saida'

const form = reactive({
  tipo,
  pessoa_id: '',
  qtd_roupas: 0,
  qtd_calcados: 0,
  qtd_acessorios: 0,
  observacoes: '',
})

async function salvar() {
  salvando.value = true
  await post('/roupas', form)
  router.push('/roupas')
}
</script>
