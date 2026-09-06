import { ref } from 'vue'

interface Favorito {
  to: string
  label: string
  icon: string
  modulo: string
}

const STORAGE_KEY = 'favoritos'

function load(): Favorito[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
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
