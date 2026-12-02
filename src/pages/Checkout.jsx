import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Spinner } from 'react-bootstrap'
import { FaCheckCircle } from 'react-icons/fa'
import Seo from '../components/Seo.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useCart } from '../hooks/useCart.js'
import { formatearPrecio } from '../utils/formato.js'
import { registrarCompra } from '../services/productos.js'
import { numeroOrden } from '../services/ordenes.js'
import { mensajeFirestore, registrarCompra } from '../services/productos.js'

/** Ruta protegida: confirma la compra (simulada) del usuario logueado. */
function Checkout() {
  const { usuario } = useAuth()
  const { cart, totalPrice, totalQuantity, clearCart, cupon, descuento, totalFinal } = useCart()
  const [orden, setOrden] = useState(null)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')

  const confirmar = async () => {
    setProcesando(true)
    setError('')
    try {
      // Valida cantidad ≤ stock, descuenta las unidades y guarda la orden en Firestore.
      const id = await registrarCompra(cart, {
        uid: usuario.uid,
        nombre: usuario.nombre,
        correo: usuario.correo,
        unidades: totalQuantity,
        subtotal: totalPrice,
        descuento,
        cupon: descuento > 0 ? cupon.codigo : null,
        total: totalFinal,
      })
      setOrden({
        numero: numeroOrden(id),
        total: totalFinal,
        unidades: totalQuantity,
        cupon: descuento > 0 ? cupon.codigo : null,
      })
      clearCart()
    } catch (err) {
      console.error(err) // el detalle técnico queda en la consola (F12)
      // Errores nuestros (sin stock) ya traen el texto; los de Firestore traen err.code
      setError(err.code ? mensajeFirestore(err, 'confirmar la compra') : err.message)
    } finally {
      setProcesando(false)
    }
  }

  if (orden) {
    return (
      <section className="seccion">
        <div className="container">
          <div className="vacio">
            <FaCheckCircle className="vacio__icono text-success" aria-hidden="true" />
            <h1 className="h3">¡Gracias por tu compra, {usuario.nombre}!</h1>
            <p className="text-suave mb-1">
              Orden <strong>{orden.numero}</strong> · {orden.unidades} productos · {formatearPrecio(orden.total)}
              {orden.cupon && <> · cupón {orden.cupon}</>}
            </p>
            <p className="text-suave">Te enviamos el detalle a {usuario.correo} (simulado).</p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <Link to="/productos" className="btn btn-acento">
                Volver a la tienda
              </Link>
              <Link to="/perfil" className="btn btn-borde">
                Ver mis compras
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (cart.length === 0) {
    return (
      <section className="seccion">
        <div className="container">
          <div className="vacio">
            <h1 className="h3">No hay nada para pagar</h1>
            <Link to="/productos" className="btn btn-acento mt-2">
              Ver productos
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="seccion">
      <Seo titulo="Confirmar compra" noIndex />
      <div className="container" style={{ maxWidth: 640 }}>
        <span className="seccion__eyebrow">Checkout</span>
        <h1 className="seccion__titulo">Confirmar compra</h1>
        <p className="text-suave">Comprando como <strong>{usuario.correo}</strong></p>

        <ul className="list-group mb-3">
          {cart.map((item) => (
            <li key={item.id} className="list-group-item d-flex justify-content-between gap-3">
              <span>
                {item.cantidad} × {item.titulo}
              </span>
              <span>{formatearPrecio(item.precio * item.cantidad)}</span>
            </li>
          ))}
        </ul>

        {descuento > 0 && (
          <>
            <p className="d-flex justify-content-between text-suave mb-1">
              <span>Subtotal</span>
              <span>{formatearPrecio(totalPrice)}</span>
            </p>
            <p className="d-flex justify-content-between text-success mb-2">
              <span>Cupón {cupon.codigo}</span>
              <span>−{formatearPrecio(descuento)}</span>
            </p>
          </>
        )}
        <div className="carrito-total mb-4">
          <span>Total</span>
          <span>{formatearPrecio(totalFinal)}</span>
        </div>

        {error && (
          <Alert variant="danger" className="py-2">
            {error} <Link to="/carrito" className="alert-link">Revisar el carrito</Link>
          </Alert>
        )}

        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-acento" onClick={confirmar} disabled={procesando}>
            {procesando ? (
              <Spinner size="sm" className="me-2" aria-hidden="true" />
            ) : (
              <FaCheckCircle className="me-2" aria-hidden="true" />
            )}
            Confirmar compra (simulada)
          </button>
          <Link to="/carrito" className="btn btn-borde">
            Volver al carrito
          </Link>
        </div>
      </div>
    </section>
  )
}

export default Checkout
