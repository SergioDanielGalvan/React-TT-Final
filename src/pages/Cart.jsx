import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Form, InputGroup, Spinner } from 'react-bootstrap'
import { FaArrowLeft, FaCreditCard, FaShoppingCart, FaTicketAlt, FaTimes, FaTrashAlt } from 'react-icons/fa'
import { toast } from 'react-toastify'
import ConfirmModal from '../components/ConfirmModal.jsx'
import Seo from '../components/Seo.jsx'
import ItemCount from '../components/ItemCount.jsx'
import { useCart } from '../hooks/useCart.js'
import { formatearPrecio } from '../utils/formato.js'
import { calcularDescuento, describirCupon } from '../utils/precios.js'
import { buscarCupon } from '../services/cupones.js'
import { mensajeFirestore } from '../services/productos.js'

/** Caja "¿Tenés un cupón?": valida el código contra Firestore y lo aplica. */
function CuponBox() {
  const { cart, cupon, aplicarCupon, quitarCupon, descuento, errorCupon } = useCart()
  const [codigo, setCodigo] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [error, setError] = useState('')

  const aplicar = async (e) => {
    e.preventDefault()
    setError('')
    if (!codigo.trim()) return setError('Ingresá un código.')
    setBuscando(true)
    try {
      const encontrado = await buscarCupon(codigo)
      if (!encontrado) {
        setError('Ese cupón no existe.')
      } else {
        const prueba = calcularDescuento(encontrado, cart)
        if (prueba.error) {
          setError(prueba.error)
        } else {
          aplicarCupon(encontrado)
          setCodigo('')
          toast.success(`Cupón ${encontrado.codigo} aplicado: ${describirCupon(encontrado)}.`)
        }
      }
    } catch (err) {
      console.error(err)
      setError(mensajeFirestore(err, 'validar el cupón'))
    } finally {
      setBuscando(false)
    }
  }

  if (cupon) {
    return (
      <div className="cupon-aplicado mb-3">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <div>
            <FaTicketAlt className="me-2" aria-hidden="true" />
            <strong>{cupon.codigo}</strong>
            <div className="small text-suave">{describirCupon(cupon)}</div>
          </div>
          <Button size="sm" variant="link" className="text-suave p-0" onClick={quitarCupon} aria-label="Quitar cupón">
            <FaTimes aria-hidden="true" />
          </Button>
        </div>
        {errorCupon && <div className="small text-warning mt-1">{errorCupon}</div>}
        {!errorCupon && descuento > 0 && (
          <div className="small text-success mt-1">Ahorrás {formatearPrecio(descuento)}</div>
        )}
      </div>
    )
  }

  return (
    <Form onSubmit={aplicar} className="mb-3" noValidate>
      <Form.Label htmlFor="cupon" className="small text-suave mb-1">
        ¿Tenés un cupón?
      </Form.Label>
      <InputGroup size="sm">
        <Form.Control
          id="cupon"
          value={codigo}
          onChange={(e) => {
            setCodigo(e.target.value.toUpperCase())
            setError('')
          }}
          placeholder="GAMER10"
          isInvalid={!!error}
          autoComplete="off"
        />
        <Button type="submit" variant="" className="btn-borde" disabled={buscando}>
          {buscando ? <Spinner size="sm" aria-label="Validando" /> : 'Aplicar'}
        </Button>
        <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
      </InputGroup>
    </Form>
  )
}

/** Vista /carrito: todo se lee y se modifica a través del CartContext. */
function Cart() {
  const { cart, updateQuantity, removeFromCart, clearCart, totalQuantity, totalPrice, descuento, totalFinal, cupon } =
    useCart()
  const [confirmarVaciar, setConfirmarVaciar] = useState(false)

  if (cart.length === 0) {
    return (
      <section className="seccion">
        <Seo titulo="Carrito" noIndex />
        <div className="container">
          <div className="vacio">
            <FaShoppingCart className="vacio__icono" aria-hidden="true" />
            <h1 className="h3">Tu carrito está vacío</h1>
            <p className="text-suave">Agregá productos desde el catálogo.</p>
            <Link to="/productos" className="btn btn-acento">
              Ver productos
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const vaciar = () => {
    clearCart()
    setConfirmarVaciar(false)
    toast.info('Vaciaste el carrito.')
  }

  const quitar = (item) => {
    removeFromCart(item.id)
    toast.info(`Quitaste "${item.titulo}" del carrito.`)
  }

  return (
    <section className="seccion">
      <Seo titulo={`Carrito (${totalQuantity})`} noIndex />
      <div className="container">
        <span className="seccion__eyebrow">Tu compra</span>
        <h1 className="seccion__titulo">Carrito</h1>

        <div className="row g-4 mt-1">
          <div className="col-12 col-lg-8">
            {cart.map((item) => (
              <div className="carrito-fila" key={item.id}>
                <img src={item.imagen} alt="" />
                <div>
                  <Link to={`/producto/${item.id}`} className="carrito-fila__titulo">
                    {item.titulo}
                  </Link>
                  <p className="text-suave small mb-2">
                    {item.categoria} ·{' '}
                    {item.precioLista > item.precio && (
                      <del className="me-1">{formatearPrecio(item.precioLista)}</del>
                    )}
                    {formatearPrecio(item.precio)} c/u
                    {typeof item.stock === 'number' && item.cantidad >= item.stock && (
                      <span className="text-warning"> · máximo disponible</span>
                    )}
                  </p>
                  <div className="d-flex align-items-center gap-3">
                    <ItemCount
                      cantidad={item.cantidad}
                      setCantidad={(n) => updateQuantity(item.id, n)}
                      min={1}
                      max={typeof item.stock === 'number' ? item.stock : 10}
                    />
                    <button className="btn btn-sm btn-link text-danger p-0" onClick={() => quitar(item)}>
                      <FaTrashAlt className="me-1" aria-hidden="true" />
                      Eliminar
                    </button>
                  </div>
                </div>
                <strong className="carrito-fila__subtotal">
                  {formatearPrecio(item.precio * item.cantidad)}
                </strong>
              </div>
            ))}
            <div className="d-flex justify-content-between mt-3">
              <Link to="/productos" className="text-suave">
                <FaArrowLeft className="me-1" aria-hidden="true" /> Seguir comprando
              </Link>
              <Button size="sm" variant="outline-danger" onClick={() => setConfirmarVaciar(true)}>
                <FaTrashAlt className="me-1" aria-hidden="true" /> Vaciar carrito
              </Button>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <aside className="carrito-resumen">
              <h2 className="h5">Resumen</h2>
              <p className="d-flex justify-content-between text-suave mb-2">
                <span>Productos</span>
                <span>{totalQuantity}</span>
              </p>
              <p className="d-flex justify-content-between text-suave mb-2">
                <span>Subtotal</span>
                <span>{formatearPrecio(totalPrice)}</span>
              </p>
              {cupon && descuento > 0 && (
                <p className="d-flex justify-content-between text-success mb-2">
                  <span>Cupón {cupon.codigo}</span>
                  <span>−{formatearPrecio(descuento)}</span>
                </p>
              )}
              <CuponBox />
              <div className="carrito-total border-top pt-3 mb-3">
                <span>Total</span>
                <span>{formatearPrecio(totalFinal)}</span>
              </div>
              <Link to="/checkout" className="btn btn-acento w-100">
                <FaCreditCard className="me-2" aria-hidden="true" />
                Finalizar compra
              </Link>
              <p className="text-suave small mt-2 mb-0">Para finalizar necesitás iniciar sesión.</p>
            </aside>
          </div>
        </div>
      </div>

      <ConfirmModal
        show={confirmarVaciar}
        titulo="Vaciar carrito"
        textoConfirmar="Vaciar"
        onConfirmar={vaciar}
        onCancelar={() => setConfirmarVaciar(false)}
      >
        ¿Seguro que querés quitar {totalQuantity === 1 ? 'el producto' : `los ${totalQuantity} productos`} del carrito?
      </ConfirmModal>
    </section>
  )
}

export default Cart
