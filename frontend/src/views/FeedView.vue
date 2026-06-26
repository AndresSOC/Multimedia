<template>
  <div class="feed-layout">
    <aside class="feed-sidebar">
      <VideoSidebar />
    </aside>
    <main class="feed-main">
    <div class="page-header" style="margin-bottom:0.5rem"></div>

      <div v-if="error" class="alert alert-error">{{ error }}</div>

      <div v-if="!loaded" class="empty-state">
        <p>Cargando catálogo...</p>
      </div>

      <div v-else-if="publicaciones.length === 0" class="empty-state">
        <p>No hay productos en el catálogo aún.</p>
      </div>

      <div v-else class="catalog-grid">
        <div v-for="pub in publicaciones" :key="pub.ID_PUBLICACION" class="producto-card" :data-id="pub.ID_PUBLICACION"
             @mouseenter="startCycle(pub)" @mouseleave="stopCycle(pub)">
          <div class="img-wrap">
            <router-link :to="'/producto/' + pub.ID_PUBLICACION">
              <img v-if="pub._imagenActual" :src="'/uploads/' + pub._imagenActual" :alt="pub.TITULO"
                   @error="handleImgError">
              <span v-else class="img-placeholder">📦</span>
            </router-link>
            <div v-if="pub._imagenesArray && pub._imagenesArray.length > 1" class="img-dots">
              <span v-for="(_, i) in pub._imagenesArray" :key="i"
                    :class="['dot', { active: i === pub._hoverIndex }]"></span>
            </div>
          </div>

          <div class="info">
            <span class="marca">{{ pub.MARCA }} {{ pub.MODELO }}</span>
            <router-link :to="'/producto/' + pub.ID_PUBLICACION" class="titulo">{{ pub.TITULO }}</router-link>
            <span v-if="pub.COLOR" class="subtitulo">{{ pub.NUMERO_PARTE }}</span>

            <div class="pricing">
              <span class="precio">${{ formatPrice(pub.PRECIO_UNITARIO) }}</span>
              <span v-if="pub.PRECIO_ORIGINAL && pub.PRECIO_ORIGINAL > pub.PRECIO_UNITARIO" class="precio-original">
                ${{ formatPrice(pub.PRECIO_ORIGINAL) }}
              </span>
            </div>

            <div class="badges">
              <span :class="['badge', pub.TIPO === 'Premium' ? 'badge-premium' : 'badge-clasica']">{{ pub.TIPO }}</span>
              <span v-if="pub.COLOR" class="badge badge-color">{{ pub.COLOR }}</span>
            </div>
          </div>

          <div class="actions">
            <button :class="['action-btn', 'reaccion-btn', { reaccionado: pub.yaReacciono }]"
                    :data-id="pub.ID_PUBLICACION" @click="toggleReaccion(pub)">
              <span class="icon">{{ pub.yaReacciono ? '❤️' : '🤍' }}</span>
              <span class="count">{{ pub.total_reacciones }}</span>
            </button>
            <button class="action-btn coment-toggle" :data-id="pub.ID_PUBLICACION" @click="toggleComentarios(pub)">
              💬 <span>{{ pub.total_comentarios }}</span>
            </button>
          </div>

          <div v-if="pub._showComentarios" class="comentarios-section">
            <div v-for="com in pub.comentarios" :key="com.id_comentario" class="comentario">
              <img :src="'/uploads/' + (com.foto_perfil || 'default.png')" alt="" class="avatar-mini"
                   @error="handleImgError">
              <div class="comentario-body">
                <router-link :to="'/perfil/' + com.id_usuario" class="nombre">{{ com.nombre }}</router-link>
                <div class="texto">{{ com.contenido }}</div>
                <div class="fecha">{{ formatDate(com.fecha_comentario) }}</div>
              </div>
            </div>
            <div class="comentario-form">
              <input type="text" class="coment-input" :data-id="pub.ID_PUBLICACION"
                     v-model="pub._comentTexto" placeholder="Escribe un comentario..."
                     @keyup.enter="enviarComentario(pub)">
              <button class="coment-submit" :data-id="pub.ID_PUBLICACION" @click="enviarComentario(pub)">Enviar</button>
            </div>
          </div>
        </div>
      </div>
    </main>
    <aside class="feed-chatbar">
      <ChatWidget />
    </aside>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../services/api.js'
import VideoSidebar from '../components/VideoSidebar.vue'
import ChatWidget from '../components/ChatWidget.vue'

const publicaciones = ref([])
const error = ref('')
const loaded = ref(false)

const formatPrice = (val) => Number(val).toFixed(2)

const formatDate = (dateStr) => new Date(dateStr).toLocaleString('es-MX')

const handleImgError = (e) => {
  e.target.style.display = 'none'
}

const cargarFeed = async () => {
  try {
    const data = await api.get('/feed')
    publicaciones.value = (data.publicaciones || []).map(p => ({
      ...p,
      _imagenesArray: parseImagenes(p.IMAGENES),
      _imagenActual: p.IMAGEN,
      _hoverIndex: 0,
      _hoverTimer: null,
      _showComentarios: p.comentarios && p.comentarios.length > 0,
      _comentTexto: ''
    }))
    loaded.value = true
  } catch (err) {
    error.value = err.message || 'Error al cargar el catálogo'
    loaded.value = true
  }
}

const parseImagenes = (raw) => {
  if (!raw) return []
  return raw.split('||').filter(Boolean)
}

const startCycle = (pub) => {
  if (!pub._imagenesArray || pub._imagenesArray.length < 2) return
  pub._hoverTimer = setInterval(() => {
    pub._hoverIndex = (pub._hoverIndex + 1) % pub._imagenesArray.length
    pub._imagenActual = pub._imagenesArray[pub._hoverIndex]
  }, 1200)
}

const stopCycle = (pub) => {
  if (pub._hoverTimer) {
    clearInterval(pub._hoverTimer)
    pub._hoverTimer = null
  }
  pub._hoverIndex = 0
  pub._imagenActual = pub.IMAGEN
}

const toggleReaccion = async (pub) => {
  try {
    const data = await api.post('/reaccion/' + pub.ID_PUBLICACION + '/toggle')
    pub.total_reacciones = data.total
    pub.yaReacciono = data.reaccionado
  } catch (err) {
    console.error(err)
  }
}

const toggleComentarios = (pub) => {
  pub._showComentarios = !pub._showComentarios
}

const enviarComentario = async (pub) => {
  const txt = pub._comentTexto?.trim()
  if (!txt) return
  try {
    await api.post('/comentario/' + pub.ID_PUBLICACION, { contenido: txt })
    pub._comentTexto = ''
    const data = await api.get('/feed')
    const actualizada = data.publicaciones?.find(p => p.ID_PUBLICACION === pub.ID_PUBLICACION)
    if (actualizada) {
      pub.comentarios = actualizada.comentarios || []
      pub.total_comentarios = actualizada.total_comentarios || 0
      pub._showComentarios = true
    }
  } catch (err) {
    console.error(err)
  }
}

onMounted(cargarFeed)
</script>
