import { useEffect, useState } from 'react'
import { Alert, Badge, Button, Col, Form, Row, Spinner, Table } from 'react-bootstrap'
import { FaPlus, FaTicketAlt, FaTrashAlt } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { Cargando, ErrorCarga } from '../../components/Estado.jsx'
import ConfirmModal from '../../components/ConfirmModal.jsx'
import AdminTabs from '../../components/AdminTabs.jsx'
import Seo from '../../components/Seo.jsx'
import { crearCupon, eliminarCupon, normalizarCodigo, obtenerCupones } from '../../services/cupones.js'
import { mensajeFirestore } from '../../services/productos.js'
import { TIPOS_CUPON, cuponVencido, describirCupon } from '../../utils/precios.js'

const CATEGORIAS = ['Placas Madre', 'Tarjetas de Video', 'Gabinetes']
const VACIO = { codigo: '', tipo: 'porcentaje', valor: '', categoria: CATEGORIAS[0], minimo: '', vence: '' }
const hoyISO = () => new Date().toLocaleDateString('en-CA') // AAAA-MM-DD en hora local

function validar(f) {
  const e = {}
  const codigo = normalizarCodigo(f.codigo)
  if (!/^[A-Z0-9]{4,15}$/.test(codigo)) e.codigo = 'Entre 4 y 15 letras o números, sin espacios.'
  const valor = Number(f.valor)
  if (!f.valor || Number.isNaN(valor) || valor <= 0) e.valor = 'Ingresá un valor mayor a 0.'
  else if (f.tipo !== 'monto' && valor > 90) e.valor = 'El porcentaje máximo es 90%.'
  if (f.minimo !== '' && (Number.isNaN(Number(f.minimo)) || Number(f.minimo) < 0))
    e.minimo = 'La compra mínima no puede ser negativa.'
  if (f.tipo === 'monto' && f.minimo !== '' && Number(f.minimo) > 0 && valor > Number(f.minimo))
    e.valor = 'El descuento no puede superar la compra mínima.'
  if (f.vence && f.vence < hoyISO()) e.vence = 'La fecha de vencimiento ya pasó.'
  return e
}

/**
 * Gestión de cupones (ruta protegida, solo admin):
 * Create (formulario validado), Read (listado) y Delete (con confirmación).
 */
function AdminCupones() {
  const [cupones, setCupones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [version, setVersion] = useState(0)

  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [guardando, setGuardando] = useState(false)
  const [aEliminar, setAEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  useEffect(() => {
    let activo = true
    obtenerCupones()
      .then((lista) => {
        if (!activo) return
        setCupones(lista)
        setError(null)
      })
      .catch((err) => {
        console.error(err)
        if (activo) setError('No se pudieron cargar los cupones.')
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

  const cambiar = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: name === 'codigo' ? value.toUpperCase() : value }))
    setErrores((er) => ({ ...er, [name]: undefined }))
  }

  const crear = async (e) => {
    e.preventDefault()
    const encontrados = validar(form)
    setErrores(encontrados)
    if (Object.keys(encontrados).length > 0) return

    setGuardando(true)
    try {
      const cupon = {
        codigo: form.codigo,
        tipo: form.tipo,
        valor: Number(form.valor),
        categoria: form.tipo === 'categoria' ? form.categoria : null,
        minimo: form.minimo === '' ? 0 : Number(form.minimo),
        vence: form.vence || null,
      }
      await crearCupon(cupon)
      toast.success(`Cupón ${normalizarCodigo(form.codigo)} creado: ${describirCupon(cupon)}.`)
      setForm(VACIO)
      recargar()
    } catch (err) {
      console.error(err)
      if (err.duplicado) setErrores({ codigo: err.message })
      else toast.error(mensajeFirestore(err, 'crear el cupón'))
    } finally {
      setGuardando(false)
    }
  }

  const borrar = async () => {
    setEliminando(true)
    try {
      await eliminarCupon(aEliminar.codigo)
      toast.success(`Cupón ${aEliminar.codigo} eliminado.`)
      setAEliminar(null)
      recargar()
    } catch (err) {
      console.error(err)
      toast.error(mensajeFirestore(err, 'eliminar el cupón'))
    } finally {
      setEliminando(false)
    }
  }

  const esPorcentaje = form.tipo !== 'monto'

  return (
    <section className="seccion">
      <Seo titulo="Gestión de cupones" noIndex />
      <div className="container">
        <span className="seccion__eyebrow">Administración</span>
        <h1 className="seccion__titulo">Cupones</h1>
        <AdminTabs />

        {/* ---------- Create ---------- */}
        <Form className="mg-form mg-form--ancho mb-4" onSubmit={crear} noValidate>
          <h2 className="h5 mb-3">
            <FaTicketAlt className="me-2" aria-hidden="true" />
            Nuevo cupón
          </h2>
          <Row className="g-3">
            <Col sm={6} lg={3}>
              <Form.Label htmlFor="codigo">Código</Form.Label>
              <Form.Control id="codigo" name="codigo" value={form.codigo} onChange={cambiar}
                            isInvalid={!!errores.codigo} placeholder="GAMER10" autoComplete="off" />
              <Form.Control.Feedback type="invalid">{errores.codigo}</Form.Control.Feedback>
            </Col>
            <Col sm={6} lg={3}>
              <Form.Label htmlFor="tipo">Tipo</Form.Label>
              <Form.Select id="tipo" name="tipo" value={form.tipo} onChange={cambiar}>
                {Object.entries(TIPOS_CUPON).map(([valor, texto]) => (
                  <option key={valor} value={valor}>{texto}</option>
                ))}
              </Form.Select>
            </Col>
            <Col sm={6} lg={2}>
              <Form.Label htmlFor="valor">{esPorcentaje ? 'Descuento (%)' : 'Descuento (USD)'}</Form.Label>
              <Form.Control id="valor" name="valor" type="number" min="0" step={esPorcentaje ? 1 : 0.01}
                            value={form.valor} onChange={cambiar} isInvalid={!!errores.valor}
                            placeholder={esPorcentaje ? '10' : '50'} />
              <Form.Control.Feedback type="invalid">{errores.valor}</Form.Control.Feedback>
            </Col>
            {form.tipo === 'categoria' && (
              <Col sm={6} lg={4}>
                <Form.Label htmlFor="categoria">Categoría</Form.Label>
                <Form.Select id="categoria" name="categoria" value={form.categoria} onChange={cambiar}>
                  {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
                </Form.Select>
              </Col>
            )}
            <Col sm={6} lg={form.tipo === 'categoria' ? 3 : 2}>
              <Form.Label htmlFor="minimo">Compra mínima (USD)</Form.Label>
              <Form.Control id="minimo" name="minimo" type="number" min="0" value={form.minimo}
                            onChange={cambiar} isInvalid={!!errores.minimo} placeholder="Opcional" />
              <Form.Control.Feedback type="invalid">{errores.minimo}</Form.Control.Feedback>
            </Col>
            <Col sm={6} lg={form.tipo === 'categoria' ? 3 : 2}>
              <Form.Label htmlFor="vence">Vence</Form.Label>
              <Form.Control id="vence" name="vence" type="date" min={hoyISO()} value={form.vence}
                            onChange={cambiar} isInvalid={!!errores.vence} />
              <Form.Control.Feedback type="invalid">{errores.vence}</Form.Control.Feedback>
            </Col>
          </Row>
          <Button type="submit" className="btn-acento mt-3" disabled={guardando}>
            {guardando ? <Spinner size="sm" className="me-2" aria-hidden="true" /> : <FaPlus className="me-2" aria-hidden="true" />}
            Crear cupón
          </Button>
        </Form>

        {/* ---------- Read + Delete ---------- */}
        {cargando ? (
          <Cargando texto="Cargando cupones…" />
        ) : error ? (
          <ErrorCarga mensaje={error} onReintentar={recargar} />
        ) : (
          <div className="admin-tabla">
            <Table responsive className="align-middle mb-0">
              <thead>
                <tr>
                  <th scope="col">Código</th>
                  <th scope="col">Beneficio</th>
                  <th scope="col">Mínimo</th>
                  <th scope="col">Vence</th>
                  <th scope="col">Estado</th>
                  <th scope="col" className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cupones.map((c) => {
                  const vencido = cuponVencido(c)
                  return (
                    <tr key={c.codigo}>
                      <td><code className="fs-6">{c.codigo}</code></td>
                      <td>{describirCupon(c)}</td>
                      <td className="text-suave">{c.minimo ? `US$ ${c.minimo}` : '—'}</td>
                      <td className="text-suave">{c.vence ? c.vence.split('-').reverse().join('/') : 'Sin vencimiento'}</td>
                      <td>
                        <Badge bg={vencido ? 'secondary' : 'success'}>{vencido ? 'Vencido' : 'Vigente'}</Badge>
                      </td>
                      <td className="text-end">
                        <Button size="sm" variant="outline-danger" onClick={() => setAEliminar(c)} title="Eliminar">
                          <FaTrashAlt aria-hidden="true" />
                          <span className="d-none d-md-inline ms-1">Eliminar</span>
                        </Button>
                      </td>
                    </tr>
                  )
                })}
                {cupones.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center text-suave py-4">
                      Todavía no hay cupones. Creá el primero con el formulario de arriba.
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        )}
        <Alert variant="secondary" className="small mt-3">
          Los clientes ingresan el código en el <strong>carrito</strong>. Los de tipo categoría descuentan solo sobre
          los productos de esa categoría.
        </Alert>
      </div>

      <ConfirmModal
        show={!!aEliminar}
        titulo="Eliminar cupón"
        procesando={eliminando}
        onConfirmar={borrar}
        onCancelar={() => setAEliminar(null)}
      >
        ¿Eliminar el cupón <strong>{aEliminar?.codigo}</strong> ({aEliminar && describirCupon(aEliminar)})? Los
        clientes ya no van a poder usarlo.
      </ConfirmModal>
    </section>
  )
}

export default AdminCupones
