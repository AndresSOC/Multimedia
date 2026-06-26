<template>
  <main>
    <div class="page-header">
      <h1>Editar Perfil</h1>
    </div>

    <div v-if="error" class="alert alert-error">{{ error }}</div>
    <div v-if="success" class="alert alert-success">{{ success }}</div>

    <div v-if="!loaded" class="empty-state"><p>Cargando...</p></div>

    <div v-else class="form-box">
      <div class="profile-header" style="margin-bottom:1.5rem">
        <img :src="previewUrl" alt="" class="avatar-large">
        <div class="profile-info">
          <h2>{{ form.nombre || 'Sin nombre' }}</h2>
        </div>
      </div>

      <div class="form-group">
        <label for="foto_perfil">FOTO DE PERFIL</label>
        <input type="file" id="foto_perfil" accept="image/*" @change="onFileChange">
      </div>

      <div class="form-group">
        <label for="nombre">NOMBRE</label>
        <input type="text" id="nombre" v-model="form.nombre" placeholder="Tu nombre">
      </div>

      <div class="form-group">
        <label for="biografia">BIOGRAFÍA</label>
        <textarea id="biografia" v-model="form.biografia" placeholder="Cuéntanos sobre ti..." rows="4"></textarea>
      </div>

      <div class="form-actions">
        <button class="btn btn-primary" :disabled="saving" @click="guardar">
          {{ saving ? 'GUARDANDO...' : 'GUARDAR CAMBIOS' }}
        </button>
        <router-link to="/perfil/mi-perfil" class="btn btn-secondary">CANCELAR</router-link>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'
import { api } from '../services/api.js'

const router = useRouter()
const { updateUsuario } = useAuth()
const form = ref({ nombre: '', biografia: '' })
const fotoFile = ref(null)
const previewUrl = ref('/uploads/default.png')
const error = ref('')
const success = ref('')
const saving = ref(false)
const loaded = ref(false)

const onFileChange = (e) => {
  const file = e.target.files[0]
  if (file) {
    fotoFile.value = file
    previewUrl.value = URL.createObjectURL(file)
  }
}

const guardar = async () => {
  error.value = ''
  success.value = ''
  saving.value = true
  try {
    const formData = new FormData()
    if (form.value.nombre) formData.append('nombre', form.value.nombre)
    if (form.value.biografia !== undefined) formData.append('biografia', form.value.biografia)
    if (fotoFile.value) formData.append('foto_perfil', fotoFile.value)

    const data = await api.upload('/perfil', formData)
    if (data.usuario) updateUsuario(data.usuario)
    success.value = 'Perfil actualizado correctamente.'
    setTimeout(() => router.push('/perfil/mi-perfil'), 1500)
  } catch (err) {
    error.value = err.message || 'Error al actualizar el perfil'
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  try {
    const data = await api.get('/perfil')
    if (data.usuario) {
      form.value = { nombre: data.usuario.nombre || '', biografia: data.usuario.biografia || '' }
      previewUrl.value = '/uploads/' + (data.usuario.foto_perfil || 'default.png')
    }
    loaded.value = true
  } catch (err) {
    error.value = 'Error al cargar datos del perfil'
    loaded.value = true
  }
})
</script>
