import { useEffect, useState } from 'react'
import { Button, Col, Row } from 'react-bootstrap'
import { FaFileImport } from 'react-icons/fa'
import { toast } from 'react-toastify'
import TeamCard from '../components/layout/TeamCard.jsx'
import { Cargando, ErrorCarga } from '../components/Estado.jsx'
import Seo from '../components/Seo.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { importarEquipo, obtenerEquipo } from '../services/equipo.js'
import { mensajeFirestore } from '../services/productos.js'

/** Página Nosotros: el equipo se lee de Firestore (colección "equipo"). */
function Nosotros() {
  const { esAdmin } = useAuth()
  const [equipo, setEquipo] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [version, setVersion] = useState(0)
  const [importando, setImportando] = useState(false)

  useEffect(() => {
    let activo = true
    obtenerEquipo()
      .then((lista) => {
        if (!activo) return
        setEquipo(lista)
        setError(null)
      })
      .catch((err) => {
        console.error(err)
        if (activo) setError(mensajeFirestore(err, 'cargar el equipo'))
      })
      .finally(() => activo && setCargando(false))
    return () => {
      activo = false
    }
  }, [version])

  const recargar = () => {
    setCargando(true)
    setVersion((v) => v + 1)
  }

  // Carga inicial (solo admin, si la colección está vacía).
  const importar = async () => {
    setImportando(true)
    try {
      const r = await fetch('/equipo.json')
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const cantidad = await importarEquipo(await r.json())
      toast.success(`Se cargaron ${cantidad} integrantes en Firestore.`)
      recargar()
    } catch (err) {
      console.error(err)
      toast.error(mensajeFirestore(err, 'importar el equipo'))
    } finally {
      setImportando(false)
    }
  }

  return (
    <section className="seccion">
      <Seo titulo="Nosotros" descripcion="Conocé al equipo de Mundo Gaming." />
      <div className="container">
        <span className="seccion__eyebrow">Quiénes somos</span>
        <h1 className="seccion__titulo">Nosotros</h1>
        <p className="text-suave mb-4" style={{ maxWidth: 720 }}>
          Somos resellers de las principales marcas de hardware gamer desde hace más de 10 años. Tenemos showroom
          en Av. Carabobo 25 (CABA), con venta al público y al gremio. Este es el equipo detrás del sitio:
        </p>

        {cargando ? (
          <Cargando texto="Cargando equipo…" />
        ) : error ? (
          <ErrorCarga mensaje={error} onReintentar={recargar} />
        ) : equipo.length === 0 ? (
          <div className="vacio">
            <p className="text-suave">Todavía no hay integrantes cargados.</p>
            {esAdmin && (
              <Button className="btn-acento" onClick={importar} disabled={importando}>
                <FaFileImport className="me-2" aria-hidden="true" />
                Importar equipo inicial
              </Button>
            )}
          </div>
        ) : (
          <Row className="g-4">
            {equipo.map((persona) => (
              <Col key={persona.id} xs={12} md={6} lg={4}>
                <TeamCard {...persona} />
              </Col>
            ))}
          </Row>
        )}
      </div>
    </section>
  )
}

export default Nosotros
