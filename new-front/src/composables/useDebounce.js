import { onUnmounted } from 'vue'

export function useDebounce(fn, delay = 400) {
  let timer = null

  function debounced(...args) {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }

  onUnmounted(() => clearTimeout(timer))

  return debounced
}
