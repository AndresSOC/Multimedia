<template>
  <div class="auth-wrapper">
    <div class="auth-box">
      <div class="auth-header">
        <h1>Crear <span>Cuenta</span></h1>
        <p>Únete a DigitalNET</p>
      </div>
      <div id="alert-area">
        <div v-if="error" class="alert alert-error">{{ error }}</div>
        <div v-if="successMsg" class="alert alert-success">{{ successMsg }}</div>
      </div>
      <div class="form-box">
        <form @submit.prevent="handleRegister">
          <div class="form-group">
            <label for="nombre">NOMBRE</label>
            <input type="text" id="nombre" v-model="nombre" placeholder="Tu nombre" autocomplete="name" required>
          </div>
          <div class="form-group">
            <label for="email">EMAIL</label>
            <input type="email" id="email" v-model="email" placeholder="correo@ejemplo.com" autocomplete="email" required>
          </div>
          <div class="form-group">
            <label for="password">CONTRASEÑA</label>
            <input type="password" id="password" v-model="password" placeholder="••••••••" autocomplete="new-password" required>
            <p class="password-hint">Mínimo 8 caracteres</p>
          </div>
          <div class="form-group">
            <label for="confirm-password">CONFIRMAR CONTRASEÑA</label>
            <input type="password" id="confirm-password" v-model="confirmPassword" placeholder="••••••••" autocomplete="new-password" required>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary" :disabled="loading" style="width:100%">
              {{ loading ? 'CREANDO CUENTA...' : 'CREAR CUENTA' }}
            </button>
          </div>
        </form>
      </div>
      <p class="auth-footer-link">
        ¿Ya tienes cuenta? <router-link to="/login">Inicia sesión aquí</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'

const router = useRouter()
const { register } = useAuth()
const nombre = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const successMsg = ref('')
const loading = ref(false)

const handleRegister = async () => {
  error.value = ''
  if (!nombre.value || !email.value || !password.value || !confirmPassword.value) {
    error.value = 'Todos los campos son obligatorios.'
    return
  }
  if (password.value.length < 8) {
    error.value = 'La contraseña debe tener al menos 8 caracteres.'
    return
  }
  if (password.value !== confirmPassword.value) {
    error.value = 'Las contraseñas no coinciden.'
    return
  }
  loading.value = true
  try {
    await register(nombre.value, email.value, password.value)
    successMsg.value = 'Cuenta creada correctamente. Redirigiendo...'
    setTimeout(() => router.push('/login'), 1500)
  } catch (err) {
    error.value = err.message || 'Error al crear la cuenta.'
  } finally {
    loading.value = false
  }
}
</script>
