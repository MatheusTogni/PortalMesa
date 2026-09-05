import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/api'

interface User {
  id: string
  nome: string
  login: string
  modulos: string[]
}

function isTokenValid(token: string | null): boolean {
  if (!token) return false
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<User | null>(JSON.parse(localStorage.getItem('user') || 'null'))

  const isAuthenticated = computed(() => isTokenValid(token.value))

  function hasModulo(modulo: string) {
    return !!user.value?.modulos?.includes(modulo)
  }

  async function login(login: string, senha: string) {
    const { data } = await api.post('/auth/login', { login, senha })
    token.value = data.access_token
    user.value = data.user
    localStorage.setItem('token', data.access_token)
    localStorage.setItem('user', JSON.stringify(data.user))
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  function getToken() {
    return token.value
  }

  return { token, user, isAuthenticated, hasModulo, login, logout, getToken }
})
