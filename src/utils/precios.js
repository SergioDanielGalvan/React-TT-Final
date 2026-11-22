/*
  Reglas de precios: ofertas de productos y descuentos de cupones.
  Todo en dólares, igual que el catálogo.
*/

/** ¿El producto tiene una oferta válida (precio de oferta menor al de lista)? */
export function enOferta(producto) {
  return Boolean(producto.oferta && producto.precioOferta > 0 && producto.precioOferta < producto.precio)
}

/** Precio que se cobra: el de oferta si corresponde, si no el de lista. */
export function precioFinal(producto) {
  return enOferta(producto) ? producto.precioOferta : producto.precio
}

/** Porcentaje de ahorro de una oferta, redondeado (ej. 12). */
export function porcentajeOferta(producto) {
  return enOferta(producto) ? Math.round((1 - producto.precioOferta / producto.precio) * 100) : 0
}

/** Unidades que todavía se pueden agregar (stock sin definir = sin límite). */
export function disponible(producto, enCarrito = 0) {
  return typeof producto.stock === 'number' ? Math.max(0, producto.stock - enCarrito) : Infinity
}

export const TIPOS_CUPON = {
  porcentaje: 'Porcentaje sobre el total',
  monto: 'Monto fijo (USD)',
  categoria: 'Porcentaje sobre una categoría',
}

/** "2026-12-31" → Date al final de ese día (hora local). */
const finDelDia = (iso) => new Date(`${iso}T23:59:59`)

export function cuponVencido(cupon, hoy = new Date()) {
  return Boolean(cupon.vence) && finDelDia(cupon.vence) < hoy
}

/** Texto corto del beneficio: "10% off", "US$ 50 off", "15% en Placas Madre". */
export function describirCupon(cupon) {
  if (cupon.tipo === 'monto') return `US$ ${cupon.valor} de descuento`
  if (cupon.tipo === 'categoria') return `${cupon.valor}% en ${cupon.categoria}`
  return `${cupon.valor}% de descuento`
}

/**
 * Calcula el descuento de un cupón sobre el carrito.
 * Devuelve { descuento, error }: si el cupón no aplica, descuento 0 y el motivo.
 */
export function calcularDescuento(cupon, cart) {
  if (!cupon) return { descuento: 0, error: null }
  const total = cart.reduce((acc, item) => acc + item.precio * item.cantidad, 0)

  if (cupon.activo === false) return { descuento: 0, error: 'El cupón está desactivado.' }
  if (cuponVencido(cupon)) return { descuento: 0, error: `El cupón venció el ${cupon.vence.split('-').reverse().join('/')}.` }
  if (cupon.minimo && total < cupon.minimo)
    return { descuento: 0, error: `El cupón requiere una compra mínima de US$ ${cupon.minimo}.` }

  let descuento = 0
  if (cupon.tipo === 'porcentaje') {
    descuento = (total * cupon.valor) / 100
  } else if (cupon.tipo === 'monto') {
    descuento = Math.min(cupon.valor, total)
  } else if (cupon.tipo === 'categoria') {
    const base = cart
      .filter((item) => item.categoria === cupon.categoria)
      .reduce((acc, item) => acc + item.precio * item.cantidad, 0)
    if (base === 0) return { descuento: 0, error: `El cupón aplica solo a productos de ${cupon.categoria}.` }
    descuento = (base * cupon.valor) / 100
  }
  return { descuento: Math.round(descuento * 100) / 100, error: null }
}
