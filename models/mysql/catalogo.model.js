import { pool } from './db.js'

export class CatalogoModel {

  static getAll = async () => {
    const [rows] = await pool.execute(
      `SELECT
        p.ID_PUBLICACION, p.ID_PRODUCTO, p.ID_ML, p.TITULO, p.PRECIO_UNITARIO, p.PRECIO_ORIGINAL,
        p.TIPO, p.DFECHA_ALTA,
        pr.MARCA, pr.MODELO, pr.NUMERO_PARTE,
        v.COLOR, v.ID_VARIANTE,
        (SELECT pi.IMAGEN FROM CAT_PRODUCTO_IMAGENES pi
         WHERE pi.ID_PRODUCTO = p.ID_PRODUCTO
           AND pi.BHABILITADO = TRUE
           AND (pi.ID_VARIANTE = p.ID_VARIANTE OR pi.ID_VARIANTE IS NULL)
         ORDER BY
           CASE WHEN pi.ID_VARIANTE = p.ID_VARIANTE THEN 0 ELSE 1 END,
           pi.ES_PRINCIPAL DESC,
           DFECHA_ALTA DESC
         LIMIT 1) AS IMAGEN,
        (SELECT GROUP_CONCAT(pi.IMAGEN ORDER BY pi.ES_PRINCIPAL DESC, pi.ID_IMAGEN ASC SEPARATOR '||')
         FROM CAT_PRODUCTO_IMAGENES pi
         WHERE pi.ID_PRODUCTO = p.ID_PRODUCTO
           AND pi.BHABILITADO = TRUE
           AND (pi.ID_VARIANTE = p.ID_VARIANTE OR pi.ID_VARIANTE IS NULL)
        ) AS IMAGENES,
        (SELECT COUNT(*) FROM Reaccion WHERE id_publicacion = p.ID_PUBLICACION) AS total_reacciones,
        (SELECT COUNT(*) FROM Comentario WHERE id_publicacion = p.ID_PUBLICACION) AS total_comentarios
      FROM TBL_PUBLICACIONES p
      LEFT JOIN CAT_PRODUCTOS pr ON p.ID_PRODUCTO = pr.ID_PRODUCTO
      LEFT JOIN CAT_VARIANTES v ON p.ID_VARIANTE = v.ID_VARIANTE
      WHERE p.BHABILITADO = TRUE
      ORDER BY p.DFECHA_ALTA DESC`
    )
    return rows
  }

  static getById = async ({ id }) => {
    const [rows] = await pool.execute(
      `SELECT
        p.*,
        pr.MARCA, pr.MODELO, pr.NUMERO_PARTE, pr.PZS_BULTO,
        v.COLOR, v.ID_VARIANTE,
        (SELECT COUNT(*) FROM Reaccion WHERE id_publicacion = p.ID_PUBLICACION) AS total_reacciones,
        (SELECT COUNT(*) FROM Comentario WHERE id_publicacion = p.ID_PUBLICACION) AS total_comentarios
      FROM TBL_PUBLICACIONES p
      LEFT JOIN CAT_PRODUCTOS pr ON p.ID_PRODUCTO = pr.ID_PRODUCTO
      LEFT JOIN CAT_VARIANTES v ON p.ID_VARIANTE = v.ID_VARIANTE
      WHERE p.ID_PUBLICACION = ?`,
      [id]
    )
    return rows[0] ?? null
  }

  static getImagenesByProducto = async ({ id_producto, id_variante }) => {
    const [rows] = await pool.execute(
      `SELECT ID_IMAGEN, IMAGEN, ES_PRINCIPAL, ID_VARIANTE
       FROM CAT_PRODUCTO_IMAGENES
       WHERE ID_PRODUCTO = ?
         AND BHABILITADO = TRUE
         AND (ID_VARIANTE = ? OR ID_VARIANTE IS NULL)
       ORDER BY ID_VARIANTE DESC, ES_PRINCIPAL DESC, ID_IMAGEN ASC`,
      [id_producto, id_variante ?? null]
    )
    return rows
  }

  static createImagenes = async ({ id_producto, id_variante, files }) => {
    const [existentes] = await pool.execute(
      'SELECT COUNT(*) AS c FROM CAT_PRODUCTO_IMAGENES WHERE ID_PRODUCTO = ? AND (ID_VARIANTE = ? OR (ID_VARIANTE IS NULL AND ? IS NULL)) AND BHABILITADO = TRUE',
      [id_producto, id_variante ?? null, id_variante ?? null]
    )
    const sinImg = existentes[0].c === 0

    const values = files.map((f, i) => [id_producto, id_variante ?? null, f.filename, sinImg && i === 0])
    await pool.query(
      'INSERT INTO CAT_PRODUCTO_IMAGENES (ID_PRODUCTO, ID_VARIANTE, IMAGEN, ES_PRINCIPAL) VALUES ?',
      [values]
    )
    return { insertadas: files.length }
  }

  static deleteImagen = async ({ id_imagen }) => {
    const [rows] = await pool.execute(
      'SELECT IMAGEN, ID_PRODUCTO, ID_VARIANTE, ES_PRINCIPAL FROM CAT_PRODUCTO_IMAGENES WHERE ID_IMAGEN = ? AND BHABILITADO = TRUE',
      [id_imagen]
    )
    if (rows.length === 0) return null

    await pool.execute(
      'UPDATE CAT_PRODUCTO_IMAGENES SET BHABILITADO = FALSE WHERE ID_IMAGEN = ?',
      [id_imagen]
    )

    if (rows[0].ES_PRINCIPAL) {
      const [restantes] = await pool.execute(
        'SELECT ID_IMAGEN FROM CAT_PRODUCTO_IMAGENES WHERE ID_PRODUCTO = ? AND (ID_VARIANTE = ? OR (ID_VARIANTE IS NULL AND ? IS NULL)) AND BHABILITADO = TRUE LIMIT 1',
        [rows[0].ID_PRODUCTO, rows[0].ID_VARIANTE, rows[0].ID_VARIANTE]
      )
      if (restantes.length > 0) {
        await pool.execute(
          'UPDATE CAT_PRODUCTO_IMAGENES SET ES_PRINCIPAL = TRUE WHERE ID_IMAGEN = ?',
          [restantes[0].ID_IMAGEN]
        )
      }
    }

    return { filename: rows[0].IMAGEN }
  }

  static setPrincipal = async ({ id_imagen }) => {
    const [img] = await pool.execute(
      'SELECT ID_PRODUCTO, ID_VARIANTE FROM CAT_PRODUCTO_IMAGENES WHERE ID_IMAGEN = ? AND BHABILITADO = TRUE',
      [id_imagen]
    )
    if (img.length === 0) return false

    await pool.execute(
      'UPDATE CAT_PRODUCTO_IMAGENES SET ES_PRINCIPAL = FALSE WHERE ID_PRODUCTO = ? AND (ID_VARIANTE = ? OR (ID_VARIANTE IS NULL AND ? IS NULL))',
      [img[0].ID_PRODUCTO, img[0].ID_VARIANTE, img[0].ID_VARIANTE]
    )
    await pool.execute(
      'UPDATE CAT_PRODUCTO_IMAGENES SET ES_PRINCIPAL = TRUE WHERE ID_IMAGEN = ?',
      [id_imagen]
    )
    return true
  }
}
