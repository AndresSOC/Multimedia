<template>
  <div :class="['chat-widget', { 'chat-minimized': minimizado }]">
    <div v-if="minimizado" class="chat-bubble-btn" @click="minimizado = false" title="Abrir chat">
      💬
    </div>

    <template v-else>
      <div class="chat-header">
        <span>Chat de la tienda</span>
        <button class="chat-min-btn" @click="minimizado = true" title="Minimizar">_</button>
      </div>

      <div class="chat-messages" ref="chatMessages">
        <div v-for="(msg, i) in mensajes" :key="i" :class="['chat-msg', msg.rol === 'user' ? 'chat-msg--user' : 'chat-msg--bot']">
          <template v-if="msg.tipo === 'texto'">
            <div class="chat-bubble" v-html="formatearTexto(msg.texto)"></div>
          </template>

          <template v-else-if="msg.tipo === 'productos'">
            <div class="chat-bubble" v-html="formatearTexto(msg.texto)"></div>
            <div v-for="p in msg.productos" :key="p.id" class="chat-producto-card">
              <router-link :to="'/producto/' + p.id" class="chat-producto-link">
                <img v-if="p.imagen" :src="'/uploads/' + p.imagen" :alt="p.titulo" class="chat-producto-img" @error="handleImgError">
                <span v-else class="chat-producto-img chat-producto-placeholder">📦</span>
                <div class="chat-producto-info">
                  <span class="chat-producto-marca">{{ p.marca }} {{ p.modelo }}</span>
                  <span class="chat-producto-titulo">{{ p.titulo }}</span>
                  <span class="chat-producto-precio">${{ formatPrice(p.precio) }}</span>
                </div>
              </router-link>
            </div>
          </template>
        </div>

        <div v-if="esperando" class="chat-msg chat-msg--bot">
          <div class="chat-bubble chat-typing"><span></span><span></span><span></span></div>
        </div>
      </div>

      <form class="chat-input-area" @submit.prevent="enviar">
        <input v-model="texto" type="text" class="chat-input" placeholder="Escribe tu mensaje..."
               :disabled="esperando" ref="chatInput">
        <button type="submit" class="chat-send-btn" :disabled="esperando || !texto.trim()">Enviar</button>
      </form>
    </template>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { api } from '../services/api.js'

const mensajes = ref([])
const texto = ref('')
const esperando = ref(false)
const minimizado = ref(localStorage.getItem('chatMinimizado') === 'true')
const chatMessages = ref(null)
const chatInput = ref(null)

const formatPrice = (val) => Number(val).toFixed(2)

const handleImgError = (e) => {
  e.target.style.display = 'none'
}

const formatearTexto = (t) => {
  if (!t) return ''
  return t.replace(/\n/g, '<br>')
}

const scrollAbajo = async () => {
  await nextTick()
  if (chatMessages.value) {
    chatMessages.value.scrollTop = chatMessages.value.scrollHeight
  }
}

const enviar = async () => {
  const msg = texto.value.trim()
  if (!msg || esperando.value) return

  mensajes.value.push({ rol: 'user', tipo: 'texto', texto: msg })
  texto.value = ''
  esperando.value = true
  await scrollAbajo()

  try {
    const data = await api.post('/chat', { mensaje: msg })
    mensajes.value.push({
      rol: 'bot',
      tipo: data.tipo || 'texto',
      texto: data.texto,
      productos: data.productos || []
    })
  } catch (err) {
    mensajes.value.push({
      rol: 'bot',
      tipo: 'texto',
      texto: err.message || 'Error al comunicarse con el chat'
    })
  } finally {
    esperando.value = false
    await scrollAbajo()
    chatInput.value?.focus()
  }
}

onMounted(() => {
  mensajes.value.push({
    rol: 'bot',
    tipo: 'texto',
    texto: '¡Hola! Soy el asistente de DigitalNET.\nPreguntame por productos o precios.'
  })
})
</script>
