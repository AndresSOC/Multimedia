import { Router } from 'express'
import { AuthController } from '../controllers/auth.controller.js'
import { validateBody } from '../middlewares/validate.js'
import { loginSchema, registerSchema } from '../schemas/auth.schema.js'

const router = Router()

router.post('/login',
  validateBody(loginSchema),
  AuthController.login
)

router.post('/register',
  validateBody(registerSchema),
  AuthController.register
)

router.post('/logout', AuthController.logout)

router.get('/check-session', (req, res) => {
  if (req.session.usuario) {
    return res.json({ ok: true, usuario: req.session.usuario })
  }
  res.status(401).json({ ok: false })
})

export default router
