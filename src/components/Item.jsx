import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaStar, FaEye, FaChevronRight, FaCartPlus } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { formatearPrecio } from '../utils/formato.js'
import { disponible, enOferta, porcentajeOferta } from '../utils/precios.js'
import { useCart } from '../hooks/useCart.js'
import {
  Tarjeta,
  Media,
  Hoja,
  Esquina,
  Ficha,
  Categoria,
  Destacado,
  Cuerpo,
  Titulo,
  Specs,
  Pie,
  Precio,
  Oferta,
  SinStock,
} from './styled/ProductoCard.styles.js'

/**
 * Card reutilizable de un producto (styled-components). Recibe sus datos
 * por props y enlaza a la vista de detalle /producto/:id.
 *
 * Efecto "pasar la hoja": la foto es una página que gira sobre su borde
 * izquierdo y deja ver la ficha técnica completa. En computadora se activa
 * al pasar el mouse sobre la foto; en celular, tocando la esquina doblada.
 *
 * El botón del carrito agrega 1 unidad directo desde la card (respetando
 * el stock: si ya está todo en el carrito o no hay stock, queda deshabilitado).
 *
 * Con marcarDestacado, los productos "destacado" llevan una estrella
 * (se usa en el catálogo; en la fila de destacados de Inicio no hace falta).
 */
function Item({ marcarDestacado = false, ...producto }) {
  const { id, titulo, categoria, precio, imagen, specs = [], destacado = false, stock } = producto
  const [vuelta, setVuelta] = useState(false)
  const { cart, addToCart } = useCart()
  const enCarrito = cart.find((item) => item.id === id)?.cantidad ?? 0
  const quedan = disponible(producto, enCarrito)

  const agregar = () => {
    addToCart(producto, 1)
    toast.success(`Agregaste ${titulo} al carrito.`)
  }
  const conEstrella = marcarDestacado && destacado

  return (
    <Tarjeta $destacado={conEstrella}>
      {/* Al sacar el mouse de la foto la hoja vuelve a su lugar (con el dedo
          no aplica: en celular se cierra tocando otra vez la esquina o el texto). */}
      <Media onPointerLeave={(e) => e.pointerType === 'mouse' && setVuelta(false)}>
        {/* Debajo de la hoja: ficha técnica completa */}
        <Ficha aria-hidden={!vuelta}>
          <h4>Ficha técnica</h4>
          <ul>
            {specs.map((s) => (
              <li key={s}>
                <FaChevronRight aria-hidden="true" />
                {s}
              </li>
            ))}
          </ul>
          <Link to={`/producto/${id}`} tabIndex={vuelta ? 0 : -1}>
            Ver detalle <FaChevronRight aria-hidden="true" />
          </Link>
        </Ficha>

        {/* La hoja: la foto del producto */}
        <Hoja to={`/producto/${id}`} $vuelta={vuelta} tabIndex={-1} aria-hidden="true">
          <Categoria>{categoria}</Categoria>
          {conEstrella && (
            <Destacado title="Producto destacado">
              <FaStar aria-hidden="true" /> Destacado
            </Destacado>
          )}
          {enOferta(producto) && <Oferta>-{porcentajeOferta(producto)}% OFF</Oferta>}
          <img src={imagen} alt="" loading="lazy" />
        </Hoja>

        <Esquina
          type="button"
          $vuelta={vuelta}
          onClick={() => setVuelta((v) => !v)}
          aria-pressed={vuelta}
          aria-label={`Ver ficha técnica de ${titulo}`}
          title="Ver ficha técnica"
        />
      </Media>

      <Cuerpo onClick={() => vuelta && setVuelta(false)}>
        <Titulo>
          <Link to={`/producto/${id}`}>{titulo}</Link>
          {conEstrella && <span className="visually-hidden"> (producto destacado)</span>}
        </Titulo>
        <Specs>
          {specs.slice(0, 3).map((s) => (
            <li key={s}>{s}</li>
          ))}
        </Specs>
        <Pie>
          <div>
            {enOferta(producto) ? (
              <Precio>
                <del>{formatearPrecio(precio)}</del>
                {formatearPrecio(producto.precioOferta)}
              </Precio>
            ) : (
              <Precio>{formatearPrecio(precio)}</Precio>
            )}
            {stock === 0 && <SinStock>Sin stock</SinStock>}
          </div>
          <div className="d-flex gap-2">
            <Link to={`/producto/${id}`} className="btn btn-borde btn-sm">
              <FaEye className="me-1" aria-hidden="true" />
              Ver detalle
            </Link>
            <button
              type="button"
              className="btn btn-acento btn-sm"
              onClick={agregar}
              disabled={quedan === 0}
              aria-label={`Agregar ${titulo} al carrito`}
              title={stock === 0 ? 'Sin stock' : quedan === 0 ? 'Ya tenés todo el stock en el carrito' : 'Agregar al carrito'}
            >
              <FaCartPlus aria-hidden="true" />
            </button>
          </div>
        </Pie>
      </Cuerpo>
    </Tarjeta>
  )
}

export default Item
