import { ref } from 'vue'

interface Favorito {
  to: string
  label: string
  icon: string
  modulo: string
}

const STORAGE_KEY = 'favoritos'

// Telas que mudaram de endereço na reorganização do menu.
const ROTAS_MOVIDAS: Record<string, Pick<Favorito, 'to' | 'label' | 'icon'>> = {
  '/roupas': { to: '/roupas/indicadores', label: 'Indicadores', icon: 'pi pi-chart-bar' },
  '/roupas/movimentacoes': { to: '/roupas', label: 'Movimentações', icon: 'pi pi-arrow-right-arrow-left' },
  '/social/oficinas': { to: '/oficinas', label: 'Oficinas', icon: 'pi pi-palette' },
}
const VERSAO_ROTAS = 2

function load(): Favorito[] {
  try {
    const lista: Favorito[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (Number(localStorage.getItem(`${STORAGE_KEY}_versao`)) >= VERSAO_ROTAS) return lista
    const migrada = lista.map((f) => (ROTAS_MOVIDAS[f.to] ? { ...f, ...ROTAS_MOVIDAS[f.to] } : f))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrada))
    localStorage.setItem(`${STORAGE_KEY}_versao`, String(VERSAO_ROTAS))
    return migrada
  } catch {
    return []
  }
}

const favoritos = ref<Favorito[]>(load())

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favoritos.value))
}

export function useFavoritos() {
  function isFavorito(to: string) {
    return favoritos.value.some((f) => f.to === to)
  }

  function toggleFavorito(item: Favorito) {
    if (isFavorito(item.to)) {
      favoritos.value = favoritos.value.filter((f) => f.to !== item.to)
    } else {
      favoritos.value = [...favoritos.value, item]
    }
    persist()
  }

  return { favoritos, isFavorito, toggleFavorito }
}
