import { CatalogoModel } from '../models/mysql/catalogo.model.js'
import { ReaccionesModel } from '../models/mysql/reacciones.model.js'
import { ComentariosModel } from '../models/mysql/comentarios.model.js'

export class PublicacionController {

  static feed = async (req, res) => {
    const publicaciones = await CatalogoModel.getAll()

    const publicacionesConReaccion = await Promise.all(
      publicaciones.map(async (pub) => {
        const yaReacciono = await ReaccionesModel.hasUserReacted({
          id_usuario: req.session.usuario.id,
          id_publicacion: pub.ID_PUBLICACION
        })
        const comentarios = await ComentariosModel.getByPublicacion({
          id_publicacion: pub.ID_PUBLICACION
        })
        return { ...pub, yaReacciono, comentarios }
      })
    )

    res.json({ publicaciones: publicacionesConReaccion })
  }

  static detalle = async (req, res) => {
    const { id } = req.params

    const publicacion = await CatalogoModel.getById({ id })

    if (!publicacion) {
      return res.status(404).json({ error: 'Producto no encontrado' })
    }

    const imagenes = await CatalogoModel.getImagenesByProducto({
      id_producto: publicacion.ID_PRODUCTO,
      id_variante: publicacion.ID_VARIANTE
    })

    const yaReacciono = await ReaccionesModel.hasUserReacted({
      id_usuario: req.session.usuario.id,
      id_publicacion: publicacion.ID_PUBLICACION
    })

    const comentarios = await ComentariosModel.getByPublicacion({
      id_publicacion: publicacion.ID_PUBLICACION
    })

    res.json({
      publicacion: { ...publicacion, yaReacciono },
      imagenes,
      comentarios
    })
  }
}
