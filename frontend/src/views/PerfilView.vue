<template>
  <main>
    <div v-if="error" class="alert alert-error">{{ error }}</div>
    <div v-if="!loaded" class="empty-state"><p>Cargando perfil...</p></div>

    <div v-else-if="usuario" class="profile-header">
      <img :src="'/uploads/' + (usuario.foto_perfil || 'default.png')" alt="" class="avatar-large">
      <div class="profile-info">
        <h2>{{ usuario.nombre }}</h2>
        <p class="email">{{ usuario.email }}</p>
        <p v-if="usuario.biografia" class="bio">{{ usuario.biografia }}</p>
        <p v-if="usuario.fecha_registro" class="email" style="margin-top:0.3rem">
          Miembro desde {{ new Date(usuario.fecha_registro).toLocaleDateString('es-MX') }}
        </p>
      </div>
      <router-link v-if="esMiPerfil" to="/perfil/editar" class="btn btn-secondary btn-sm" style="margin-left:auto">
        EDITAR PERFIL
      </router-link>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'
import { api } from '../services/api.js'

const route = useRoute()
const { usuario: usuarioActual } = useAuth()
const usuario = ref(null)
const error = ref('')
const loaded = ref(false)

const esMiPerfil = computed(() => {
  return route.path === '/perfil/mi-perfil' ||
    String(usuarioActual.value?.id) === route.params.id
})

const cargarPerfil = async () => {
  try {
    if (esMiPerfil.value) {
      const data = await api.get('/perfil/mi-perfil')
      usuario.value = data.usuario
    } else {
      const data = await api.get('/perfil/' + route.params.id)
      usuario.value = data.usuario
    }
    loaded.value = true
  } catch (err) {
    error.value = err.message || 'Error al cargar el perfil'
    loaded.value = true
  }
}

onMounted(cargarPerfil)
</script>
