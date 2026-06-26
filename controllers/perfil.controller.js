import { UsuariosModel } from '../models/mysql/usuarios.model.js'

export class PerfilController {

  static editView = async (req, res) => {
    const usuario = await UsuariosModel.getById({ id: req.session.usuario.id })
    res.json({ usuario })
  }

  static update = async (req, res) => {
    const { nombre, biografia } = req.body
    const foto_perfil = req.file ? req.file.filename : undefined

    const input = {}
    if (nombre) input.nombre = nombre
    if (biografia !== undefined) input.biografia = biografia
    if (foto_perfil) input.foto_perfil = foto_perfil

    const actualizado = await UsuariosModel.updatePerfil({
      id: req.session.usuario.id,
      input
    })

    if (!actualizado) {
      return res.status(400).json({ error: 'Error al actualizar el perfil' })
    }

    req.session.usuario = {
      ...req.session.usuario,
      nombre: actualizado.nombre,
      foto_perfil: actualizado.foto_perfil
    }

    res.json({ ok: true, usuario: actualizado })
  }

  static miPerfil = async (req, res) => {
    const usuario = await UsuariosModel.getById({ id: req.session.usuario.id })
    res.json({ usuario })
  }

  static verPerfil = async (req, res) => {
    const { id } = req.params
    const usuario = await UsuariosModel.getById({ id })

    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    res.json({ usuario })
  }
}
