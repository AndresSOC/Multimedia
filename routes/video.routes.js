import { Router } from 'express'
import { VideoController } from '../controllers/video.controller.js'
import { uploadVideo } from '../middlewares/upload.js'
import { requireAuth, requireAdmin } from '../middlewares/auth.middleware.js'

const router = Router()

router.get('/', VideoController.obtener)

router.post('/', requireAuth, requireAdmin, uploadVideo.single('video'), VideoController.subir)

router.delete('/:id', requireAuth, requireAdmin, VideoController.eliminar)

export default router
