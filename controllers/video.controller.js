import { VideoModel } from '../models/mysql/video.model.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadsDir = path.join(__dirname, '..', 'uploads')

export class VideoController {

  static obtener = async (req, res) => {
    try {
      const videos = await VideoModel.getAll()
      const filtrados = videos.filter(v => fs.existsSync(path.join(uploadsDir, v.nombre_archivo)))

      res.json({
        videos: filtrados.map(v => ({
          id: v.id,
          nombre_archivo: v.nombre_archivo,
          tipo_mime: v.tipo_mime,
          fecha_subida: v.fecha_subida
        }))
      })
    } catch (err) {
      console.error('Error al obtener videos:', err)
      res.json({ videos: [] })
    }
  }

  static subir = async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Selecciona un video' })
      }

      await VideoModel.create({
        nombre_archivo: req.file.filename,
        tipo_mime: req.file.mimetype,
        id_usuario: req.session.usuario?.id
      })

      res.json({
        video: {
          nombre_archivo: req.file.filename,
          tipo_mime: req.file.mimetype
        }
      })
    } catch (err) {
      console.error('Error al subir video:', err)
      res.status(500).json({ error: 'Error al subir el video' })
    }
  }

  static eliminar = async (req, res) => {
    try {
      const { id } = req.params
      const archivo = await VideoModel.deleteById(id)

      if (!archivo) {
        return res.status(404).json({ error: 'Video no encontrado' })
      }

      const filePath = path.join(uploadsDir, archivo)
      try { fs.unlinkSync(filePath) } catch {}

      res.json({ ok: true })
    } catch (err) {
      console.error('Error al eliminar video:', err)
      res.status(500).json({ error: 'Error al eliminar el video' })
    }
  }
}
