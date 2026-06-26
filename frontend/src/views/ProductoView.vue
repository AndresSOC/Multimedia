<template>
  <main>
    <router-link to="/feed" class="back-link">&larr; Volver al catálogo</router-link>

    <div v-if="error" class="alert alert-error">{{ error }}</div>

    <div v-if="!loaded" class="empty-state"><p>Cargando producto...</p></div>

    <div v-else-if="producto" class="producto-detalle">
      <div class="galeria">
        <img v-for="img in imagenes" :key="img.ID_IMAGEN"
             :src="'/uploads/' + img.IMAGEN" :alt="producto.TITULO"
             @error="handleImgError">
        <div v-if="imagenes.length === 0" class="img-placeholder">📦</div>
      </div>

      <div class="detalle-info">
        <div class="marca">{{ producto.MARCA }} {{ producto.MODELO }}</div>
        <h1>{{ producto.TITULO }}</h1>

        <div class="meta">
          <span>N/P: <strong>{{ producto.NUMERO_PARTE }}</strong></span>
          <span v-if="producto.COLOR">Color: <strong>{{ producto.COLOR }}</strong></span>
          <span>Pzs/Bulto: <strong>{{ producto.PZS_BULTO }}</strong></span>
        </div>

        <div class="precios">
          <span class="precio">${{ formatPrice(producto.PRECIO_UNITARIO) }}</span>
          <span v-if="producto.PRECIO_ORIGINAL && producto.PRECIO_ORIGINAL > producto.PRECIO_UNITARIO"
                class="precio-original">${{ formatPrice(producto.PRECIO_ORIGINAL) }}</span>
        </div>

        <div class="badges" style="margin-top:0.5rem">
          <span :class="['badge', producto.TIPO === 'Premium' ? 'badge-premium' : 'badge-clasica']">{{ producto.TIPO }}</span>
          <span v-if="producto.COLOR" class="badge badge-color">{{ producto.COLOR }}</span>
          <span v-if="producto.ID_ML" class="badge badge-ml">{{ producto.ID_ML }}</span>
        </div>
      </div>

      <div class="detalle-actions">
        <button :class="['action-btn', 'reaccion-btn', { reaccionado: producto.yaReacciono }]"
                @click="toggleReaccion">
          <span class="icon">{{ producto.yaReacciono ? '❤️' : '🤍' }}</span>
          <span class="count">{{ producto.total_reacciones }}</span>
        </button>
        <button class="action-btn" @click="scrollToComentarios">
          💬 <span>{{ producto.total_comentarios }}</span> comentarios
        </button>
      </div>

      <div id="comentarios-section" class="comentarios-detalle">
        <h3>Comentarios</h3>

        <div v-if="comentarios.length > 0" class="comentarios-lista">
          <div v-for="com in comentarios" :key="com.id_comentario" class="comentario">
            <img :src="'/uploads/' + (com.foto_perfil || 'default.png')" alt="" class="avatar-mini"
                 @error="handleImgError">
            <div class="comentario-body">
              <router-link :to="'/perfil/' + com.id_usuario" class="nombre">{{ com.nombre }}</router-link>
              <div class="texto">{{ com.contenido }}</div>
              <div class="fecha">{{ formatDate(com.fecha_comentario) }}</div>
            </div>
          </div>
        </div>
        <p v-else style="font-size:0.85rem;color:#aaa">Sin comentarios aún. ¡Sé el primero!</p>

        <div class="comentario-form">
          <input type="text" v-model="nuevoComentario" placeholder="Escribe un comentario..." @keyup.enter="enviarComentario">
          <button @click="enviarComentario">Enviar</button>
        </div>
      </div>

      <div v-if="isAdmin" class="admin-imagenes">
        <h3>📷 Gestionar imágenes</h3>

        <div v-if="subiendo" class="empty-state" style="padding:1rem"><p>Subiendo imágenes...</p></div>

        <div v-else class="admin-gallery">
          <div v-for="img in imagenes" :key="img.ID_IMAGEN" class="admin-img-card">
            <img :src="'/uploads/' + img.IMAGEN" alt="" @error="handleImgError">
            <div class="admin-img-actions">
              <span v-if="img.ID_VARIANTE" class="badge badge-color" style="font-size:0.65rem">{{ varianteLabel(img) }}</span>
              <span v-else class="badge badge-clasica" style="font-size:0.65rem">Todas</span>
              <button v-if="!img.ES_PRINCIPAL" class="btn btn-sm" @click="setPrincipal(img)">⭐ Principal</button>
              <span v-else class="badge badge-premium" style="font-size:0.65rem">★ Principal</span>
              <button class="btn btn-sm btn-danger" @click="eliminarImagen(img)">✕</button>
            </div>
          </div>
        </div>

        <div class="admin-upload">
          <span class="badge badge-color" style="font-size:0.75rem">🎨 Imágenes para variante: <strong>{{ producto.COLOR }}</strong></span>
          <input type="file" ref="fileInput" multiple accept="image/*" @change="onFilesSelected" style="display:none">
          <button class="btn btn-secondary btn-sm" @click="$refs.fileInput.click()">Seleccionar archivos</button>
          <button class="btn btn-primary btn-sm" :disabled="!filesParaSubir.length" @click="subirImagenes">
            Subir {{ filesParaSubir.length }} imagen(es)
          </button>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../services/api.js'
import { useAuth } from '../composables/useAuth.js'

const route = useRoute()
const { isAdmin } = useAuth()
const producto = ref(null)
const imagenes = ref([])
const comentarios = ref([])
const error = ref('')
const loaded = ref(false)
const nuevoComentario = ref('')
const subiendo = ref(false)
const filesParaSubir = ref([])
const fileInput = ref(null)

const formatPrice = (val) => Number(val).toFixed(2)
const formatDate = (dateStr) => new Date(dateStr).toLocaleString('es-MX')
const handleImgError = (e) => { e.target.style.display = 'none' }
const scrollToComentarios = () => {
  document.getElementById('comentarios-section')?.scrollIntoView({ behavior: 'smooth' })
}
const varianteLabel = (img) => {
  if (img.ID_VARIANTE && producto.value?.COLOR && img.ID_VARIANTE === Number(producto.value.ID_VARIANTE)) {
    return '🎨 ' + producto.value.COLOR
  }
  return '🎨 Variante #' + img.ID_VARIANTE
}

const cargarProducto = async () => {
  try {
    const data = await api.get('/feed/' + route.params.id)
    producto.value = data.publicacion
    imagenes.value = data.imagenes || []
    comentarios.value = data.comentarios || []
    loaded.value = true
  } catch (err) {
    error.value = err.message || 'Error al cargar el producto'
    loaded.value = true
  }
}

const toggleReaccion = async () => {
  try {
    const data = await api.post('/reaccion/' + route.params.id + '/toggle')
    producto.value.total_reacciones = data.total
    producto.value.yaReacciono = data.reaccionado
  } catch (err) { console.error(err) }
}

const enviarComentario = async () => {
  const txt = nuevoComentario.value?.trim()
  if (!txt) return
  try {
    await api.post('/comentario/' + route.params.id, { contenido: txt })
    nuevoComentario.value = ''
    const data = await api.get('/feed/' + route.params.id)
    comentarios.value = data.comentarios || []
    producto.value.total_comentarios = data.publicacion?.total_comentarios || 0
  } catch (err) { console.error(err) }
}

const onFilesSelected = (e) => {
  filesParaSubir.value = Array.from(e.target.files || [])
}

const subirImagenes = async () => {
  if (!filesParaSubir.value.length) return
  subiendo.value = true
  try {
    const formData = new FormData()
    filesParaSubir.value.forEach(f => formData.append('imagenes', f))
    if (producto.value?.ID_VARIANTE) formData.append('id_variante', String(producto.value.ID_VARIANTE))
    await api.post('/admin/producto/' + route.params.id + '/imagenes', formData)
    filesParaSubir.value = []
    if (fileInput.value) fileInput.value.value = ''
    const data = await api.get('/feed/' + route.params.id)
    imagenes.value = data.imagenes || []
  } catch (err) {
    error.value = err.message || 'Error al subir imágenes'
  } finally {
    subiendo.value = false
  }
}

const setPrincipal = async (img) => {
  try {
    await api.put('/admin/producto/' + route.params.id + '/imagenes/' + img.ID_IMAGEN + '/principal')
    imagenes.value.forEach(i => { i.ES_PRINCIPAL = i.ID_IMAGEN === img.ID_IMAGEN })
  } catch (err) { console.error(err) }
}

const eliminarImagen = async (img) => {
  if (!confirm('¿Eliminar esta imagen?')) return
  try {
    await api.delete('/admin/producto/' + route.params.id + '/imagenes/' + img.ID_IMAGEN)
    imagenes.value = imagenes.value.filter(i => i.ID_IMAGEN !== img.ID_IMAGEN)
  } catch (err) { console.error(err) }
}

onMounted(cargarProducto)
</script>

<style scoped>
.admin-imagenes {
  border-top: 2px solid #e0e0e0;
  padding: 1.5rem;
}

.admin-imagenes h3 {
  font-size: 0.9rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #555;
}

.admin-gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-bottom: 1rem;
}

.admin-img-card {
  width: 120px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.admin-img-card img {
  width: 100%;
  height: 100px;
  object-fit: cover;
  display: block;
}

.admin-img-actions {
  display: flex;
  gap: 0.3rem;
  padding: 0.4rem;
  align-items: center;
  justify-content: center;
}

.admin-img-actions .btn-sm {
  font-size: 0.65rem;
  padding: 0.2rem 0.4rem;
}

.admin-upload {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
}


</style>
