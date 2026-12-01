import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaReceipt } from 'react-icons/fa'
import TablaOrdenes from './TablaOrdenes.jsx'
import { Cargando, ErrorCarga } from './Estado.jsx'
import { obtenerMisCompras } from '../services/ordenes.js'
import { mensajeFirestore } from '../services/productos.js'

/** Historial de compras del usuario logueado (se muestra en Mi perfil). */
function MisCompras({ uid }) {
  const [ordenes, setOrdenes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true
    obtenerMisCompras(uid)
      .then((lista) => {
        if (!activo) return
        setOrdenes(lista)
        setError(null)
      })
      .catch((err) => {
        console.error(err)
        if (activo) setError(mensajeFirestore(err, 'ver tus compras'))
      })
      .finally(() => activo && setCargando(false))
    return () => {
      activo = false
    }
  }, [uid, intento])

  return (
    <section className="mt-5" aria-labelledby="mis-compras">
      <h2 id="mis-compras" className="h4 mb-3">
        <FaReceipt className="me-2" aria-hidden="true" />
        Mis compras
      </h2>
      {cargando ? (
        <Cargando texto="Cargando tus compras…" />
      ) : error ? (
        <ErrorCarga
          mensaje={error}
          onReintentar={() => {
            setCargando(true)
            setIntento((n) => n + 1)
          }}
        />
      ) : (
        <TablaOrdenes
          ordenes={ordenes}
          vacio={
            <>
              Todavía no hiciste compras. <Link to="/productos">Ver el catálogo</Link>
            </>
          }
        />
      )}
    </section>
  )
}

export default MisCompras
