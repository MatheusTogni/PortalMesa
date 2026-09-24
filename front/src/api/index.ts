import axios from 'axios'

export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? 'https://oficina.mesaumlugarparatodos.com'}/api`,
  timeout: 10000,
})

api.interceptors.request.use(async (config) => {
  const { useAuthStore } = await import('@/stores/auth.store')
  const token = useAuthStore().getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const isLoginRequest = error.config?.url?.includes('/auth/login')
    if (error.response?.status === 401 && !isLoginRequest) {
      const { useAuthStore } = await import('@/stores/auth.store')
      useAuthStore().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)
