import { collection, doc, getDocs, orderBy, query, writeBatch } from 'firebase/firestore'
import { db } from '../firebase/config.js'

/*
  Integrantes del equipo (colección "equipo" de Firestore), para la
  página Nosotros. Campos: nombre, rol, avatar, github (opcional), orden.
*/
const COLECCION = 'equipo'

/** Read: el equipo ordenado por el campo "orden". */
export async function obtenerEquipo() {
  const snap = await getDocs(query(collection(db, COLECCION), orderBy('orden')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/** Carga inicial (admin): sube public/equipo.json a Firestore en un lote. */
export async function importarEquipo(personas) {
  const lote = writeBatch(db)
  personas.forEach(({ id, ...datos }) => lote.set(doc(db, COLECCION, id), datos))
  await lote.commit()
  return personas.length
}
