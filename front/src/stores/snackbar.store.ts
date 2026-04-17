import { defineStore } from 'pinia'
import { ref } from 'vue'

type SnackbarColor = 'success' | 'error' | 'warning' | 'info'

export const useSnackbarStore = defineStore('snackbar', () => {
  const show = ref(false)
  const message = ref('')
  const color = ref<SnackbarColor>('success')

  function notify(msg: string, type: SnackbarColor = 'success') {
    message.value = msg
    color.value = type
    show.value = true
  }

  return { show, message, color, notify }
})
