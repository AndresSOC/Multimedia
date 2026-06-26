import { pool } from './db.js'

export class VideoModel {

  static getAll = async () => {
    const [rows] = await pool.execute(
      'SELECT * FROM ADMIN_VIDEO ORDER BY fecha_subida DESC'
    )
    return rows
  }

  static create = async ({ nombre_archivo, tipo_mime, id_usuario }) => {
    const [result] = await pool.execute(
      'INSERT INTO ADMIN_VIDEO (nombre_archivo, tipo_mime, id_usuario) VALUES (?, ?, ?)',
      [nombre_archivo, tipo_mime, id_usuario]
    )
    return result.insertId
  }

  static deleteById = async (id) => {
    const [rows] = await pool.execute(
      'SELECT nombre_archivo FROM ADMIN_VIDEO WHERE id = ?',
      [id]
    )
    if (rows.length === 0) return null

    await pool.execute('DELETE FROM ADMIN_VIDEO WHERE id = ?', [id])
    return rows[0].nombre_archivo
  }
}
