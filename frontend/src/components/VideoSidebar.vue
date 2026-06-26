<template>
  <div v-if="isAdmin || videos.length > 0" class="video-sidebar">
    <div v-if="cargando" class="vs-loading">Cargando...</div>

    <template v-else>
      <div v-if="videos.length === 0 && !isAdmin"></div>

      <div v-else-if="videos.length === 0 && isAdmin" class="vs-empty">
        <p>Sin videos promocionales</p>
      </div>

      <div v-for="(v, idx) in videos" :key="v.id || idx" class="vs-player-wrapper">
        <video
          :ref="el => setVideoRef(v.id || idx, el)"
          :src="'/uploads/' + v.nombre_archivo"
          :type="v.tipo_mime"
          class="vs-video"
          loop
          autoplay
          playsinline
          muted
        ></video>

        <button class="vs-mute-btn"
                :title="isMuted(v.id || idx) ? 'Activar audio' : 'Silenciar'"
                @click="toggleMute(v.id || idx)">
          {{ isMuted(v.id || idx) ? '🔇' : '🔊' }}
        </button>

        <button v-if="isAdmin" class="vs-delete-btn" title="Eliminar video" @click="eliminarVideo(v.id, idx)">
          ✕
        </button>
      </div>

      <div v-if="isAdmin" class="vs-admin-actions">
        <label class="vs-upload-label vs-upload-label--primary" for="video-upload">Subir video</label>
        <input id="video-upload" type="file" accept="video/*" class="vs-file-input" @change="handleUpload">
        <div v-if="subiendo" class="vs-uploading">Subiendo video...</div>
        <div v-if="mensaje" :class="['vs-mensaje', mensajeTipo === 'error' ? 'vs-error' : 'vs-ok']">{{ mensaje }}</div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { api } from '../services/api.js'
import { useAuth } from '../composables/useAuth.js'

const { isAdmin } = useAuth()

const videos = ref([])
const cargando = ref(true)
const videoRefs = {}
const muteState = reactive({})
const subiendo = ref(false)
const mensaje = ref('')
const mensajeTipo = ref('')

const setVideoRef = (key, el) => {
  if (el) videoRefs[key] = el
}

const isMuted = (key) => {
  if (!(key in muteState)) muteState[key] = true
  return muteState[key]
}

const toggleMute = (key) => {
  const v = videoRefs[key]
  if (!v) return
  muteState[key] = !muteState[key]
  v.muted = muteState[key]
}

const cargarVideos = async () => {
  try {
    const data = await api.get('/video')
    videos.value = data.videos || []
  } catch {
    videos.value = []
  } finally {
    cargando.value = false
  }
}

const handleUpload = async (e) => {
  const file = e.target.files?.[0]
  if (!file) return

  subiendo.value = true
  mensaje.value = ''

  const formData = new FormData()
  formData.append('video', file)

  try {
    const data = await api.post('/video', formData)
    videos.value.unshift(data.video)
    mensajeTipo.value = 'ok'
    mensaje.value = 'Video subido correctamente'
    setTimeout(() => { mensaje.value = '' }, 3000)
  } catch (err) {
    mensajeTipo.value = 'error'
    mensaje.value = err.message || 'Error al subir el video'
  } finally {
    subiendo.value = false
    e.target.value = ''
  }
}

const eliminarVideo = async (id, idx) => {
  if (!id) return
  try {
    await api.delete('/video/' + id)
    videos.value.splice(idx, 1)
    delete muteState[id]
  } catch (err) {
    mensajeTipo.value = 'error'
    mensaje.value = err.message || 'Error al eliminar el video'
    setTimeout(() => { mensaje.value = '' }, 3000)
  }
}

onMounted(cargarVideos)
</script>
