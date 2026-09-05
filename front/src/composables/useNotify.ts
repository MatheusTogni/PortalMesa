import { useToast } from 'primevue/usetoast'

const SEVERITY_MAP: Record<string, string> = {
  success: 'success',
  error: 'error',
  warning: 'warn',
  info: 'info',
}

export function useNotify() {
  const toast = useToast()

  function notify(message: string, type: string = 'success') {
    toast.add({
      severity: SEVERITY_MAP[type] ?? 'info',
      summary: message,
      life: 3000,
    })
  }

  return { notify }
}
