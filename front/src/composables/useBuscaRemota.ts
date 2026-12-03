import { ref } from 'vue'
import { useNotify } from './useNotify'

const LIMITE_SUGESTOES = 20

// Sugestões de um AutoComplete buscadas no servidor só com o que foi digitado.
// Use com :delay (debounce) e :minLength no AutoComplete; ele mostra o carregando enquanto busca.
// Evita baixar e desenhar listas inteiras (milhares de pessoas travam a tela, principalmente no celular).
export function useBuscaRemota<T extends { id: string }>(
  buscar: (termo: string, limite: number) => Promise<{ data: T[] }>,
  opcoes: { ignorar?: () => Iterable<string | null | undefined> } = {},
) {
  const { notify } = useNotify()
  const sugestoes = ref<T[]>([])
  let ultimaBusca = 0

  async function onComplete(event: { query: string }) {
    const busca = ++ultimaBusca
    try {
      const { data } = await buscar(event.query.trim(), LIMITE_SUGESTOES + 10)
      if (busca !== ultimaBusca) return // chegou depois de uma busca mais nova
      const ignorados = new Set(opcoes.ignorar?.() ?? [])
      sugestoes.value = data.filter((item) => !ignorados.has(item.id)).slice(0, LIMITE_SUGESTOES)
    } catch {
      if (busca !== ultimaBusca) return
      sugestoes.value = []
      notify('Erro ao buscar', 'error')
    }
  }

  function limpar() {
    ultimaBusca++
    sugestoes.value = []
  }

  return { sugestoes, onComplete, limpar }
}
