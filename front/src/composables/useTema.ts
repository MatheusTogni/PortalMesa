import { ref, computed } from 'vue'

type Tema = 'claro' | 'escuro'

const STORAGE_KEY = 'tema'
const CLASSE_ESCURO = 'app-dark' // também é o darkModeSelector do PrimeVue (main.ts)

function preferido(): Tema {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY)
    if (salvo === 'claro' || salvo === 'escuro') return salvo
  } catch {
    // localStorage indisponível (modo privado): segue a preferência do sistema
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro'
}

const tema = ref<Tema>(preferido())

function aplicar() {
  document.documentElement.classList.toggle(CLASSE_ESCURO, tema.value === 'escuro')
}

// Chamado no main.ts antes do mount, para a tela já abrir no tema certo.
export function iniciarTema() {
  aplicar()
}

export function useTema() {
  const escuro = computed(() => tema.value === 'escuro')

  function alternarTema() {
    tema.value = escuro.value ? 'claro' : 'escuro'
    try {
      localStorage.setItem(STORAGE_KEY, tema.value)
    } catch {
      // sem persistência, mas o tema muda na sessão
    }
    aplicar()
  }

  return { tema, escuro, alternarTema }
}
