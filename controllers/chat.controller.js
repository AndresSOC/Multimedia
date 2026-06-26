import { pool } from '../models/mysql/db.js'

const INTENCIONES = {
  saludo: /\b(hola|buenas|saludos|hey|buen\s*d[ií]a|buenas\s*(tardes|noches))\b/i,
  ayuda: /\b(ayuda|ayudar|que\s*haces|que\s*puedes|como\s*funcionas|info|informaci[oó]n)\b/i,
  cancelar: /\b(cancelar|nada|olv[ií]dalo|dejalo|otra\s*cosa|reiniciar|borrar|limpiar)\b/i,
  buscar: /\b(buscar|busco|busca|tienes?|tienen|hay|venden|ofrecen|quiero|necesito|deseo|conoces?|mu[eé]strame|listado|lista|cat[aá]logo|productos?|precio|cu[aá]nto|cuanto\s*cuesta|cu[aá]l\s*es\s*el\s*precio|vale|valor|dame|dame\s*algo)\b/i
}

const RESPUESTAS = {
  saludo: '¡Hola! Soy el asistente virtual de MULTIMEDIA. ¿En que puedo ayudarte?',
  ayuda: 'Puedo ayudarte a:\n\n- Buscar productos ("busco audifonos")\n- Consultar precios ("precio de laptop")\n- Ver el catalogo ("que venden")\n\nCuentame que necesitas y te ayudo.',
  sinResultados: 'No encontre productos con esos criterios. Intenta con otras palabras o se mas especifico.',
  error: 'Ocurrio un error al buscar. Intenta de nuevo.',
  buscar: (productos) => `Encontre ${productos.length} producto${productos.length > 1 ? 's' : ''}:`,
  contextoLimpiado: 'Entendido. Cuentame que producto buscas.',
  preguntaTipo: '¿Que tipo de producto buscas? Por ejemplo: audifonos, laptops, cables, cargadores, fundas...',
  preguntaDetalle: '¿Tienes alguna preferencia mas? Por ejemplo: marca, color, rango de precio...',
  confirmarBusqueda: (palabras) => `Voy a buscar: ${palabras.join(', ')}.\n\n¿Es correcto o quieres afinar mas la busqueda?`
}

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function detectarIntencion(texto) {
  if (INTENCIONES.saludo.test(texto)) return 'saludo'
  if (INTENCIONES.ayuda.test(texto)) return 'ayuda'
  if (INTENCIONES.cancelar.test(texto)) return 'cancelar'
  if (INTENCIONES.buscar.test(texto)) return 'buscar'
  return 'buscar'
}

const stopwords = new Set([
  'buscar', 'busco', 'busca', 'tienes', 'tienen', 'hay', 'venden', 'ofrecen',
  'quiero', 'necesito', 'deseo', 'conoces', 'muestrame', 'listado', 'lista',
  'catalogo', 'productos', 'precio', 'cuanto', 'cuesta', 'vale', 'valor',
  'de', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas',
  'y', 'o', 'a', 'en', 'con', 'por', 'para', 'que', 'del', 'al', 'se',
  'me', 'te', 'lo', 'le', 'no', 'si', 'mi', 'tu', 'su', 'es', 'son',
  'hola', 'buenas', 'saludos', 'hey', 'ayuda', 'ayudar', 'como', 'puedes',
  'algun', 'alguna', 'algo', 'mismo', 'mas', 'menos', 'tener', 'ser',
  'tipo', 'modelo', 'cosa', 'cosas', 'dame', 'esto', 'ese', 'esa',
  'cancelar', 'nada', 'olvidalo', 'dejalo', 'otra'
])

function extraerKeywords(texto) {
  const normalizado = normalizar(texto)
  const palabras = normalizado.split(/\s+/).filter(p => p.length > 1 && !stopwords.has(p))
  return palabras.length === 0 ? null : palabras
}

async function buscarProductos(keywords) {
  const condiciones = keywords.map(() =>
    '(p.TITULO LIKE ? OR pr.MARCA LIKE ? OR pr.MODELO LIKE ? OR pr.NUMERO_PARTE LIKE ? OR v.COLOR LIKE ?)'
  ).join(' AND ')

  const params = []
  for (const kw of keywords) {
    const like = `%${kw}%`
    params.push(like, like, like, like, like)
  }

  const [rows] = await pool.execute(
    `SELECT
      p.ID_PUBLICACION, p.TITULO, p.PRECIO_UNITARIO, p.PRECIO_ORIGINAL,
      p.TIPO, p.ID_PRODUCTO, p.ID_VARIANTE,
      pr.MARCA, pr.MODELO, pr.NUMERO_PARTE,
      v.COLOR,
      (SELECT pi.IMAGEN FROM CAT_PRODUCTO_IMAGENES pi
       WHERE pi.ID_PRODUCTO = p.ID_PRODUCTO
         AND pi.BHABILITADO = TRUE
         AND (pi.ID_VARIANTE = p.ID_VARIANTE OR pi.ID_VARIANTE IS NULL)
       ORDER BY pi.ES_PRINCIPAL DESC, pi.ID_IMAGEN ASC
       LIMIT 1) AS IMAGEN
    FROM TBL_PUBLICACIONES p
    LEFT JOIN CAT_PRODUCTOS pr ON p.ID_PRODUCTO = pr.ID_PRODUCTO
    LEFT JOIN CAT_VARIANTES v ON p.ID_VARIANTE = v.ID_VARIANTE
    WHERE p.BHABILITADO = TRUE AND (${condiciones})
    ORDER BY p.DFECHA_ALTA DESC
    LIMIT 5`,
    params
  )

  return rows
}

function formatearProductos(productos) {
  return productos.map(p => ({
    id: p.ID_PUBLICACION,
    titulo: p.TITULO,
    marca: p.MARCA,
    modelo: p.MODELO,
    precio: Number(p.PRECIO_UNITARIO),
    precio_original: p.PRECIO_ORIGINAL ? Number(p.PRECIO_ORIGINAL) : null,
    tipo: p.TIPO,
    color: p.COLOR,
    imagen: p.IMAGEN,
    numero_parte: p.NUMERO_PARTE
  }))
}

export class ChatController {

  static mensaje = async (req, res) => {
    try {
      const { mensaje } = req.body

      if (!mensaje || !mensaje.trim()) {
        return res.status(400).json({ error: 'Escribe un mensaje' })
      }

      const texto = mensaje.trim()
      const intencion = detectarIntencion(texto)

      if (intencion === 'saludo') {
        delete req.session.chatContext
        return res.json({ tipo: 'texto', texto: RESPUESTAS.saludo })
      }

      if (intencion === 'ayuda') {
        return res.json({ tipo: 'texto', texto: RESPUESTAS.ayuda })
      }

      if (intencion === 'cancelar') {
        delete req.session.chatContext
        return res.json({ tipo: 'texto', texto: RESPUESTAS.contextoLimpiado })
      }

      const ctx = req.session.chatContext
      const nuevasKeywords = extraerKeywords(texto)

      if (!nuevasKeywords && !ctx) {
        return res.json({ tipo: 'texto', texto: RESPUESTAS.preguntaTipo, contextoActivo: true })
      }

      if (ctx) {
        const todasPalabras = [...ctx.palabras]
        if (nuevasKeywords) {
          for (const kw of nuevasKeywords) {
            if (!todasPalabras.includes(kw)) {
              todasPalabras.push(kw)
            }
          }
        }

        if (ctx.paso >= 2 || todasPalabras.length >= 3) {
          delete req.session.chatContext
          const productos = await buscarProductos(todasPalabras)

          if (productos.length === 0) {
            return res.json({ tipo: 'texto', texto: RESPUESTAS.sinResultados + '\n\n¿Buscas algo diferente?' })
          }

          return res.json({
            tipo: 'productos',
            texto: RESPUESTAS.buscar(productos),
            productos: formatearProductos(productos)
          })
        }

        req.session.chatContext = {
          palabras: todasPalabras,
          paso: ctx.paso + 1
        }

        return res.json({
          tipo: 'texto',
          texto: RESPUESTAS.preguntaDetalle,
          contextoActivo: true
        })
      }

      if (!nuevasKeywords || nuevasKeywords.length < 3) {
        req.session.chatContext = {
          palabras: nuevasKeywords || [],
          paso: 1
        }

        if (!nuevasKeywords || nuevasKeywords.length === 0) {
          return res.json({ tipo: 'texto', texto: RESPUESTAS.preguntaTipo, contextoActivo: true })
        }

        return res.json({
          tipo: 'texto',
          texto: `¿Tienes alguna preferencia mas? Por ejemplo: marca, color, rango de precio para "${nuevasKeywords.join(' ')}"...`,
          contextoActivo: true
        })
      }

      const productos = await buscarProductos(nuevasKeywords)

      if (productos.length === 0) {
        req.session.chatContext = {
          palabras: nuevasKeywords,
          paso: 1
        }
        return res.json({
          tipo: 'texto',
          texto: 'No encontre resultados exactos. ¿Puedes darme mas detalles? Marca, tipo de producto...',
          contextoActivo: true
        })
      }

      res.json({
        tipo: 'productos',
        texto: RESPUESTAS.buscar(productos),
        productos: formatearProductos(productos)
      })
    } catch (err) {
      console.error('Error en chat:', err)
      res.status(500).json({ error: RESPUESTAS.error })
    }
  }
}
