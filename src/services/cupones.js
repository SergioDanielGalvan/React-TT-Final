import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/config.js'

/*
  Cupones de descuento (colección "cupones" de Firestore).
  Ejercicio práctico de la Clase 10: crear con addDoc (ID automático),
  eliminar con doc + deleteDoc y mostrar la lista en tiempo real (onSnapshot).

  Campos: codigo (en mayúsculas), tipo ("porcentaje" | "monto" | "categoria"),
  valor (el porcentaje o el monto), categoria (solo tipo categoria),
  minimo (compra mínima, 0 = sin mínimo), vence ("AAAA-MM-DD" o null),
  activo, creado.
*/
const cuponesRef = collection(db, 'cupones')

export const normalizarCodigo = (codigo) => codigo.trim().toUpperCase()

const aCupon = (d) => ({ ...d.data(), id: d.id, creado: d.data().creado?.toDate?.() ?? null })

/**
 * Read en tiempo real: llama a alCambiar con la lista cada vez que se crea o
 * borra un cupón (desde esta pestaña o desde cualquier otra).
 * Devuelve la función para dejar de escuchar (se usa en el cleanup del useEffect).
 */
export function escucharCupones(alCambiar, alFallar) {
  return onSnapshot(
    cuponesRef,
    (snap) => alCambiar(snap.docs.map(aCupon).sort((a, b) => (b.creado ?? 0) - (a.creado ?? 0))),
    alFallar,
  )
}

/** Busca un cupón por su código (lo usa el carrito). Devuelve null si no existe. */
export async function buscarCupon(codigo) {
  const snap = await getDocs(query(cuponesRef, where('codigo', '==', normalizarCodigo(codigo)), limit(1)))
  return snap.empty ? null : aCupon(snap.docs[0])
}

/** Create con addDoc. Antes verifica que el código no esté repetido. */
export async function crearCupon(cupon) {
  const codigo = normalizarCodigo(cupon.codigo)
  if (await buscarCupon(codigo)) {
    const err = new Error(`Ya existe un cupón con el código ${codigo}.`)
    err.duplicado = true
    throw err
  }
  const ref = await addDoc(cuponesRef, { ...cupon, codigo, activo: true, creado: serverTimestamp() })
  return ref.id
}

/** Delete con doc + deleteDoc, por el ID del documento. */
export async function eliminarCupon(id) {
  await deleteDoc(doc(db, 'cupones', id))
}
