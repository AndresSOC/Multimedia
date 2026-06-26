import { pool } from '../models/mysql/db.js'
import { UsuariosModel } from '../models/mysql/usuarios.model.js'
import { CatalogoModel } from '../models/mysql/catalogo.model.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadsDir = path.join(__dirname, '..', 'uploads')

export class AdminController {

  static listaUsuarios = async (req, res) => {
    const usuarios = await UsuariosModel.getAll()
    res.json({ usuarios })
  }

  static subirImagenes = async (req, res) => {
    const { id } = req.params
    const files = req.files
    const id_variante = req.body.id_variante ? Number(req.body.id_variante) : null

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'Selecciona al menos una imagen' })
    }

    const [publicacion] = await pool.execute(
      'SELECT ID_PRODUCTO FROM TBL_PUBLICACIONES WHERE ID_PUBLICACION = ?',
      [id]
    )
    if (publicacion.length === 0) {
      return res.status(404).json({ error: 'Publicación no encontrada' })
    }

    const result = await CatalogoModel.createImagenes({
      id_producto: publicacion[0].ID_PRODUCTO,
      id_variante,
      files
    })
    res.json(result)
  }

  static eliminarImagen = async (req, res) => {
    const { id_imagen } = req.params

    const result = await CatalogoModel.deleteImagen({ id_imagen })

    if (!result) {
      return res.status(404).json({ error: 'Imagen no encontrada' })
    }

    const filePath = path.join(uploadsDir, result.filename)
    try { fs.unlinkSync(filePath) } catch {}

    res.json({ ok: true })
  }

  static setPrincipal = async (req, res) => {
    const { id_imagen } = req.params

    const ok = await CatalogoModel.setPrincipal({ id_imagen })

    if (!ok) {
      return res.status(404).json({ error: 'Imagen no encontrada' })
    }

    res.json({ ok: true })
  }
}
