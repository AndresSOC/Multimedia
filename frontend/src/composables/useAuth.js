import { reactive, computed } from 'vue'
import { api } from '../services/api.js'

const state = reactive({
  usuario: null,
  ready: false
})

export function useAuth() {
  const loggedIn = computed(() => !!state.usuario)
  const usuario = computed(() => state.usuario)
  const ready = computed(() => state.ready)

  const login = async (email, password) => {
    const data = await api.post('/auth/login', { email, password })
    state.usuario = data.usuario ? { ...data.usuario } : null
    return data
  }

  const register = async (nombre, email, password) => {
    const data = await api.post('/auth/register', { nombre, email, password })
    return data
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      state.usuario = null
    }
  }

  const checkSession = async () => {
    try {
      const data = await api.get('/auth/check-session')
      if (data.usuario) {
        state.usuario = { ...data.usuario }
      }
      return data.ok
    } catch {
      state.usuario = null
      return false
    } finally {
      state.ready = true
    }
  }

  const updateUsuario = (data) => {
    state.usuario = { ...(state.usuario || {}), ...data }
  }

  const isAdmin = computed(() => state.usuario?.admin === 1 || state.usuario?.admin === true)

  return { usuario, loggedIn, ready, isAdmin, login, register, logout, checkSession, updateUsuario }
}
