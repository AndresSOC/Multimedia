<template>
  <div id="digitalnet-app">
    <nav>
      <a href="/feed" class="logo" @click.prevent="$router.push('/feed')">DigitalNET</a>
      <ul class="nav-center">
        <li><router-link to="/feed">Catálogo</router-link></li>
        <li v-if="loggedIn"><router-link to="/perfil/mi-perfil">Perfil</router-link></li>
        <li v-if="isAdmin"><router-link to="/admin">Admin</router-link></li>
      </ul>
      <TruckAnimation :roadW="170" :roadH="34" class="nav-animation" />
      <div v-if="loggedIn" class="nav-user">
        <router-link to="/perfil/mi-perfil">
          <img :src="'/uploads/' + (usuario?.foto_perfil || 'default.png')" alt="" class="avatar-sm">
        </router-link>
        <router-link to="/perfil/mi-perfil">{{ usuario?.nombre }}</router-link>
        <button class="btn-logout" @click="handleLogout">SALIR</button>
      </div>
      <router-link v-else to="/login" class="btn-nav-login">INICIAR SESIÓN</router-link>
    </nav>
    <router-view />
    <footer>© 2026 DigitalNET — PROTOTIPO</footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuth } from './composables/useAuth.js'

import TruckAnimation from './components/TruckAnimation.vue'

const { usuario, loggedIn, isAdmin, logout } = useAuth()
const router = useRouter()

const handleLogout = async () => {
  await logout()
  router.push('/login')
}
</script>

<style scoped>
.nav-center {
  flex: 1;
  justify-content: center;
}

.nav-animation {
  margin-right: 1rem;
}

.nav-user {
  margin-left: 0;
}
</style>
