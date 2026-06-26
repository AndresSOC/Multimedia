import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'

import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import FeedView from '../views/FeedView.vue'
import ProductoView from '../views/ProductoView.vue'
import PerfilView from '../views/PerfilView.vue'
import EditarPerfilView from '../views/EditarPerfilView.vue'
import AdminView from '../views/AdminView.vue'

const routes = [
  { path: '/login', component: LoginView },
  { path: '/register', component: RegisterView },
  { path: '/feed', component: FeedView, meta: { requiresAuth: true } },
  { path: '/producto/:id', component: ProductoView, meta: { requiresAuth: true } },
  { path: '/perfil/mi-perfil', component: PerfilView, meta: { requiresAuth: true } },
  { path: '/perfil/editar', component: EditarPerfilView, meta: { requiresAuth: true } },
  { path: '/perfil/:id', component: PerfilView, meta: { requiresAuth: true } },
  { path: '/admin', component: AdminView, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/', redirect: '/feed' },
  { path: '/:pathMatch(.*)*', redirect: '/feed' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const auth = useAuth()

  if (!auth.ready.value) {
    await auth.checkSession()
  }

  if (to.meta.requiresAuth && !auth.loggedIn.value) {
    next('/login')
  } else if (to.meta.requiresAdmin && !auth.isAdmin.value) {
    next('/feed')
  } else if ((to.path === '/login' || to.path === '/register') && auth.loggedIn.value) {
    next('/feed')
  } else {
    next()
  }
})

export default router
