import { Router } from 'express'
import { PublicacionController } from '../controllers/publicacion.controller.js'
import { validateParams } from '../middlewares/validate.js'
import { idParamSchema } from '../schemas/publicacion.schema.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

const router = Router()

router.get('/', requireAuth, PublicacionController.feed)

router.get('/:id',
  requireAuth,
  validateParams(idParamSchema),
  PublicacionController.detalle
)

export default router
