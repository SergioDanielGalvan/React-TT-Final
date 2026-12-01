import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../firebase/config.js'

/*
  Órdenes de compra (colección "ordenes" de Firestore).
  Se crean en el checkout con registrarCompra() (services/productos.js),
  dentro de la misma transacción que descuenta el stock.

  Campos: uid, nombre, correo, items [{ id, titulo, categoria, precio, cantidad }],
  unidades, subtotal, descuento, cupon, total, fecha, estado.
*/
const ordenesRef = collection(db, 'ordenes')

/** Número corto y legible a partir del ID automático: "MG-ZJK9JMBY". */
export const numeroOrden = (id) => `MG-${id.slice(0, 8).toUpperCase()}`

const aOrden = (d) => ({
  ...d.data(),
  id: d.id,
  numero: numeroOrden(d.id),
  fecha: d.data().fecha?.toDate?.() ?? null,
})

// Más nuevas primero. Se ordena en el navegador para no necesitar un
// índice compuesto en Firestore (where + orderBy sobre campos distintos).
const porFecha = (lista) => lista.sort((a, b) => (b.fecha ?? 0) - (a.fecha ?? 0))

/** Read: las compras de un usuario (Mi perfil → Mis compras). */
export async function obtenerMisCompras(uid) {
  const snap = await getDocs(query(ordenesRef, where('uid', '==', uid)))
  return porFecha(snap.docs.map(aOrden))
}

/** Read (admin): todas las compras (Gestión → Órdenes). */
export async function obtenerOrdenes() {
  const snap = await getDocs(ordenesRef)
  return porFecha(snap.docs.map(aOrden))
}
