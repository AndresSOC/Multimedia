import 'dotenv/config'
import express from 'express'
import session from 'express-session'
import MySQLStore from 'express-mysql-session'
import { pool } from './models/mysql/db.js'
import path from 'path'
import { fileURLToPath } from 'url'

import authRoutes from './routes/auth.routes.js'
import publicacionRoutes from './routes/publicacion.routes.js'
import reaccionRoutes from './routes/reaccion.routes.js'
import comentarioRoutes from './routes/comentario.routes.js'
import perfilRoutes from './routes/perfil.routes.js'
import adminRoutes from './routes/admin.routes.js'
import videoRoutes from './routes/video.routes.js'
import chatRoutes from './routes/chat.routes.js'

import { requireAuth, requireAdmin } from './middlewares/auth.middleware.js'
import { setLocals } from './middlewares/auth.middleware.js'
import { noCache } from './middlewares/auth.middleware.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

const MySQLStoreSession = MySQLStore(session)

const sessionStore = new MySQLStoreSession({
  createDatabaseTable: true
}, pool)

app.use(session({
  secret: process.env.SESSION_SECRET ?? 'secreto_local_cambiar',
  resave: false,
  saveUninitialized: false,
  store: sessionStore,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  }
}))

app.use(setLocals)

app.use('/api/auth', authRoutes)
app.use('/api/feed', requireAuth, noCache, publicacionRoutes)
app.use('/api/video', videoRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/reaccion', reaccionRoutes)
app.use('/api/comentario', comentarioRoutes)
app.use('/api/perfil', requireAuth, noCache, perfilRoutes)
app.use('/api/admin', requireAuth, requireAdmin, adminRoutes)

const distPath = path.join(__dirname, 'frontend', 'dist')
app.use(express.static(distPath))

app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'))
})

const puerto = process.env.PORT ?? 3000

app.listen(puerto, () => {
  console.log(`Servidor Multimedia escuchando en http://localhost:${puerto}`)
})
