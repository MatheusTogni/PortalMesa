import { ref, onMounted, onBeforeUnmount } from 'vue'

// Mesmo corte do layout mobile do ListToolbar (640px): abaixo disso a tela troca tabela por cartões.
export function useTelaEstreita(largura = 640) {
  const consulta = window.matchMedia(`(max-width: ${largura}px)`)
  const estreita = ref(consulta.matches)
  const atualizar = (e: MediaQueryListEvent) => {
    estreita.value = e.matches
  }
  onMounted(() => consulta.addEventListener('change', atualizar))
  onBeforeUnmount(() => consulta.removeEventListener('change', atualizar))
  return estreita
}
