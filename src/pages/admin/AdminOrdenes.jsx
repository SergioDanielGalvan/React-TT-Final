import { useEffect, useState } from 'react'
import { Form, InputGroup } from 'react-bootstrap'
import { FaSearch } from 'react-icons/fa'
import { Cargando, ErrorCarga } from '../../components/Estado.jsx'
import AdminTabs from '../../components/AdminTabs.jsx'
import TablaOrdenes from '../../components/TablaOrdenes.jsx'
import Seo from '../../components/Seo.jsx'
import { obtenerOrdenes } from '../../services/ordenes.js'
import { mensajeFirestore } from '../../services/productos.js'
import { formatearPrecio } from '../../utils/formato.js'

/** Gestión → Órdenes (solo admin): todas las compras guardadas en Firestore. */
function AdminOrdenes() {
  const [ordenes, setOrdenes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    let activo = true
    obtenerOrdenes()
      .then((lista) => {
        if (!activo) return
        setOrdenes(lista)
        setError(null)
      })
      .catch((err) => {
        console.error(err)
        if (activo) setError(mensajeFirestore(err, 'ver las órdenes'))
      })
      .finally(() => activo && setCargando(false))
    return () => {
      activo = false
    }
  }, [intento])

  const termino = busqueda.trim().toLowerCase()
  const filtradas = ordenes.filter((o) =>
    `${o.numero} ${o.nombre} ${o.correo} ${o.cupon ?? ''}`.toLowerCase().includes(termino),
  )
  const facturado = filtradas.reduce((acc, o) => acc + (o.total ?? 0), 0)
  const unidades = filtradas.reduce((acc, o) => acc + (o.unidades ?? 0), 0)

  return (
    <section className="seccion">
      <Seo titulo="Órdenes" noIndex />
      <div className="container">
        <span className="seccion__eyebrow">Administración</span>
        <h1 className="seccion__titulo">Órdenes</h1>
        <AdminTabs />

        <InputGroup className="mb-3 admin-buscador">
          <InputGroup.Text>
            <FaSearch aria-hidden="true" />
          </InputGroup.Text>
          <Form.Control
            type="search"
            placeholder="Buscar por número, cliente, correo o cupón…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar órdenes"
          />
        </InputGroup>

        {cargando ? (
          <Cargando texto="Cargando órdenes…" />
        ) : error ? (
          <ErrorCarga
            mensaje={error}
            onReintentar={() => {
              setCargando(true)
              setIntento((n) => n + 1)
            }}
          />
        ) : (
          <>
            <TablaOrdenes
              ordenes={filtradas}
              mostrarCliente
              vacio={ordenes.length === 0 ? 'Todavía no hay compras.' : 'No hay órdenes que coincidan con la búsqueda.'}
            />
            <p className="text-suave small mt-2">
              {filtradas.length} {filtradas.length === 1 ? 'orden' : 'órdenes'} · {unidades} unidades · total{' '}
              {formatearPrecio(facturado)}
            </p>
          </>
        )}
      </div>
    </section>
  )
}

export default AdminOrdenes
