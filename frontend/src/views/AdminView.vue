<template>
  <main>
    <div class="page-header">
      <h1>Panel de Administración</h1>
    </div>

    <div v-if="error" class="alert alert-error">{{ error }}</div>
    <div v-if="!loaded" class="empty-state"><p>Cargando usuarios...</p></div>

    <div v-else class="form-box" style="overflow-x:auto">
      <table class="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Email</th>
            <th>Rol</th>
            <th>Activo</th>
            <th>Registro</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in usuarios" :key="u.id_usuario">
            <td>{{ u.id_usuario }}</td>
            <td>{{ u.nombre }}</td>
            <td>{{ u.email }}</td>
            <td>
              <span v-if="u.admin" class="badge badge-premium">Admin</span>
              <span v-else class="badge badge-clasica">Usuario</span>
            </td>
            <td>
              <span v-if="u.activo" style="color:#22c55e;font-weight:600">✓</span>
              <span v-else style="color:#ef4444;font-weight:600">✗</span>
            </td>
            <td class="fecha">{{ new Date(u.fecha_registro).toLocaleDateString('es-MX') }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../services/api.js'

const usuarios = ref([])
const error = ref('')
const loaded = ref(false)

onMounted(async () => {
  try {
    const data = await api.get('/admin/usuarios')
    usuarios.value = data.usuarios || []
    loaded.value = true
  } catch (err) {
    error.value = err.message || 'Error al cargar usuarios'
    loaded.value = true
  }
})
</script>

<style scoped>
.admin-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.admin-table th,
.admin-table td {
  text-align: left;
  padding: 0.6rem 0.8rem;
  border-bottom: 1px solid #f0f0f0;
}

.admin-table th {
  font-weight: 600;
  color: #888;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.admin-table tbody tr:hover {
  background: #fafafa;
}

.admin-table .fecha {
  color: #aaa;
  font-size: 0.78rem;
}
</style>
