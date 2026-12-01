import { Badge, Table } from 'react-bootstrap'
import { formatearPrecio } from '../utils/formato.js'

const fecha = (d) =>
  d ? d.toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

/**
 * Tabla de órdenes de compra. La usan "Mis compras" (perfil) y
 * Gestión → Órdenes (admin, con la columna Cliente).
 */
function TablaOrdenes({ ordenes, mostrarCliente = false, vacio = 'Todavía no hay compras.' }) {
  return (
    <div className="admin-tabla">
      <Table responsive className="align-middle mb-0">
        <thead>
          <tr>
            <th scope="col">Fecha</th>
            <th scope="col">Orden</th>
            {mostrarCliente && <th scope="col">Cliente</th>}
            <th scope="col">Productos</th>
            <th scope="col" className="text-end">Total</th>
          </tr>
        </thead>
        <tbody>
          {ordenes.map((o) => (
            <tr key={o.id}>
              <td className="text-suave text-nowrap">{fecha(o.fecha)}</td>
              <td className="text-nowrap">
                <code>{o.numero}</code>
              </td>
              {mostrarCliente && (
                <td>
                  <strong>{o.nombre}</strong>
                  <div className="text-suave small">{o.correo}</div>
                </td>
              )}
              <td>
                <ul className="list-unstyled mb-0 small">
                  {o.items?.map((item) => (
                    <li key={item.id}>
                      {item.cantidad} × {item.titulo}
                    </li>
                  ))}
                </ul>
              </td>
              <td className="text-end text-nowrap">
                {o.descuento > 0 && (
                  <div className="small">
                    <del className="text-suave">{formatearPrecio(o.subtotal)}</del>{' '}
                    <Badge bg="success" title="Cupón aplicado">
                      {o.cupon}
                    </Badge>
                  </div>
                )}
                <strong>{formatearPrecio(o.total)}</strong>
              </td>
            </tr>
          ))}
          {ordenes.length === 0 && (
            <tr>
              <td colSpan={mostrarCliente ? 5 : 4} className="text-center text-suave py-4">
                {vacio}
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  )
}

export default TablaOrdenes
