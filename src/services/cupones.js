import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../firebase/config.js'

/*
  Cupones de descuento (colección "cupones" de Firestore).
  El ID de cada documento es el código en mayúsculas (ej. GAMER10), así
  el carrito valida un cupón leyendo un solo documento, sin listar todos.

  Campos: codigo, tipo ("porcentaje" | "monto" | "categoria"), valor,
  categoria (solo tipo categoria), minimo (compra mínima, 0 = sin mínimo),
  vence ("AAAA-MM-DD" o null), activo, creado.
*/
const COLECCION = 'cupones'

export const normalizarCodigo = (codigo) => codigo.trim().toUpperCase()

/** Read (admin): todos los cupones, los más nuevos primero. */
export async function obtenerCupones() {
  const snap = await getDocs(collection(db, COLECCION))
  return snap.docs
    .map((d) => ({ ...d.data(), codigo: d.id, creado: d.data().creado?.toDate?.() ?? null }))
    .sort((a, b) => (b.creado ?? 0) - (a.creado ?? 0))
}

/** Read (carrito): busca un cupón por su código. Devuelve null si no existe. */
export async function buscarCupon(codigo) {
  const snap = await getDoc(doc(db, COLECCION, normalizarCodigo(codigo)))
  return snap.exists() ? { ...snap.data(), codigo: snap.id, creado: null } : null
}

/** Create (admin). Falla si ya existe un cupón con ese código. */
export async function crearCupon(cupon) {
  const codigo = normalizarCodigo(cupon.codigo)
  const ref = doc(db, COLECCION, codigo)
  if ((await getDoc(ref)).exists()) {
    const err = new Error(`Ya existe un cupón con el código ${codigo}.`)
    err.duplicado = true
    throw err
  }
  await setDoc(ref, { ...cupon, codigo, activo: true, creado: serverTimestamp() })
}

/** Delete (admin). */
export async function eliminarCupon(codigo) {
  await deleteDoc(doc(db, COLECCION, codigo))
}
