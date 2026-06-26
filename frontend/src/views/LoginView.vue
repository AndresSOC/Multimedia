<template>
  <div class="auth-wrapper">
    <div class="auth-box">
      <div class="auth-header">
        <h1>Iniciar <span>Sesión</span></h1>
        <p>Bienvenido de vuelta a DigitalNET</p>
      </div>
      <div id="alert-area">
        <div v-if="error" class="alert alert-error">{{ error }}</div>
      </div>
      <div class="form-box">
        <form @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="email">EMAIL</label>
            <input type="email" id="email" v-model="email" placeholder="correo@ejemplo.com" autocomplete="email" required>
          </div>
          <div class="form-group">
            <label for="password">CONTRASEÑA</label>
            <input type="password" id="password" v-model="password" placeholder="••••••••" autocomplete="current-password" required>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary" :disabled="loading" style="width:100%">
              {{ loading ? 'VERIFICANDO...' : 'ENTRAR' }}
            </button>
          </div>
        </form>
      </div>
      <p class="auth-footer-link">
        ¿No tienes cuenta? <router-link to="/register">Regístrate aquí</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'

const router = useRouter()
const { login, updateUsuario } = useAuth()
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const handleLogin = async () => {
  error.value = ''
  if (!email.value || !password.value) {
    error.value = 'Todos los campos son obligatorios.'
    return
  }
  loading.value = true
  try {
    const data = await login(email.value, password.value)
    if (data.usuario) updateUsuario(data.usuario)
    router.push('/feed')
  } catch (err) {
    error.value = err.message || 'Credenciales incorrectas'
  } finally {
    loading.value = false
  }
}
</script>
