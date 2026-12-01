import { NavLink } from 'react-router-dom'
import { Nav } from 'react-bootstrap'
import { FaBoxOpen, FaReceipt, FaTicketAlt, FaUsers } from 'react-icons/fa'

/** Pestañas del panel de gestión: Productos | Cupones | Órdenes | Usuarios. */
function AdminTabs() {
  return (
    <Nav variant="tabs" className="admin-tabs mb-4">
      <Nav.Item>
        <Nav.Link as={NavLink} to="/admin/productos">
          <FaBoxOpen className="me-2" aria-hidden="true" />
          Productos
        </Nav.Link>
      </Nav.Item>
      <Nav.Item>
        <Nav.Link as={NavLink} to="/admin/cupones">
          <FaTicketAlt className="me-2" aria-hidden="true" />
          Cupones
        </Nav.Link>
      </Nav.Item>
      <Nav.Item>
        <Nav.Link as={NavLink} to="/admin/ordenes">
          <FaReceipt className="me-2" aria-hidden="true" />
          Órdenes
        </Nav.Link>
      </Nav.Item>
      <Nav.Item>
        <Nav.Link as={NavLink} to="/admin/usuarios">
          <FaUsers className="me-2" aria-hidden="true" />
          Usuarios
        </Nav.Link>
      </Nav.Item>
    </Nav>
  )
}

export default AdminTabs
