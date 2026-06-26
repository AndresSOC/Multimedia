import { UsuariosModel } from '../models/mysql/usuarios.model.js'

export class AuthController {

  static login = async (req, res) => {
    try {
      const resultado = await UsuariosModel.login({ input: req.body })

      if (resultado.error) {
        return res.status(401).json({ error: resultado.error })
      }

      req.session.usuario = {
        id: resultado.id_usuario,
        nombre: resultado.nombre,
        email: resultado.email,
        foto_perfil: resultado.foto_perfil,
        admin: resultado.admin
      }

      res.json({ ok: true, usuario: req.session.usuario })
    } catch (err) {
      console.error('Error al iniciar sesión:', err)
      res.status(500).json({ error: 'Error interno del servidor' })
    }
  }

  static register = async (req, res) => {
    try {
      const resultado = await UsuariosModel.register({ input: req.body })

      if (resultado.error) {
        return res.status(400).json({ error: resultado.error })
      }

      res.status(201).json({ ok: true })
    } catch (err) {
      console.error('Error al registrar:', err)
      res.status(500).json({ error: 'Error interno del servidor' })
    }
  }

  static logout = (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: 'Error al cerrar sesión' })
      }
      res.clearCookie('connect.sid')
      res.json({ ok: true })
    })
  }
}
