import { Router } from 'express'
import { AdminController } from '../controllers/admin.controller.js'
import { upload } from '../middlewares/upload.js'

const router = Router()

router.get('/usuarios', AdminController.listaUsuarios)

router.post('/producto/:id/imagenes',
  upload.array('imagenes', 10),
  AdminController.subirImagenes
)

router.delete('/producto/:id/imagenes/:id_imagen',
  AdminController.eliminarImagen
)

router.put('/producto/:id/imagenes/:id_imagen/principal',
  AdminController.setPrincipal
)

export default router
