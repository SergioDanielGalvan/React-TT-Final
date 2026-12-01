import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap'
import {
  FaBoxOpen,
  FaEnvelope,
  FaHome,
  FaInfoCircle,
  FaReceipt,
  FaSignInAlt,
  FaSignOutAlt,
  FaTicketAlt,
  FaTools,
  FaUserCircle,
  FaUsers,
} from 'react-icons/fa'
import CartWidget from '../CartWidget.jsx'
import DolarWidget from '../DolarWidget.jsx'
import ThemeToggle from '../ThemeToggle.jsx'
import { useAuth } from '../../hooks/useAuth.js'

const SECCIONES = [
  { to: '/', texto: 'Inicio', icono: FaHome, end: true },
  { to: '/productos', texto: 'Productos', icono: FaBoxOpen },
  { to: '/nosotros', texto: 'Nosotros', icono: FaInfoCircle },
  { to: '/contacto', texto: 'Contacto', icono: FaEnvelope },
]

/** Barra de navegación con React-Bootstrap (Navbar colapsable en celular). */
function NavBar() {
  const [abierto, setAbierto] = useState(false)
  const { usuario, esAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const cerrar = () => setAbierto(false)

  const cerrarSesion = async () => {
    cerrar()
    await logout()
    navigate('/')
  }

  return (
    <Navbar expand="xl" expanded={abierto} onToggle={setAbierto} className="mg-nav" aria-label="Navegación principal">
      {/* Hasta 1400px la barra usa todo el ancho, para que entre en una línea */}
      <Container fluid="xxl">
        <Navbar.Brand as={Link} to="/" className="marca d-flex align-items-center gap-2" onClick={cerrar}>
          <img src="/imagenes/logo-mg.svg" alt="" width="36" height="26" />
          <span>Mundo Gaming</span>
        </Navbar.Brand>

        <div className="d-flex align-items-center gap-3 order-xl-last">
          <CartWidget onClick={cerrar} />
          <Navbar.Toggle aria-controls="menuPrincipal" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'} />
        </div>

        <Navbar.Collapse id="menuPrincipal">
          <Nav className="me-auto mb-2 mb-xl-0">
            {SECCIONES.map(({ to, texto, icono: Icono, end }) => (
              // NavLink agrega la clase "active" a la sección actual
              <Nav.Link as={NavLink} key={to} to={to} end={end} onClick={cerrar}>
                <Icono className="me-1 d-xl-none" aria-hidden="true" />
                {texto}
              </Nav.Link>
            ))}
            {esAdmin && (
              <>
                {/* Entre 1200 y 1400px solo el ícono (con tooltip); el texto se ve
                    en el menú hamburguesa y en pantallas grandes. */}
                <Nav.Link as={NavLink} to="/admin/productos" onClick={cerrar} title="Gestión" aria-label="Gestión">
                  <FaTools className="me-1" aria-hidden="true" />
                  <span className="d-xl-none d-xxl-inline">Gestión</span>
                </Nav.Link>
                <Nav.Link as={NavLink} to="/admin/cupones" onClick={cerrar} title="Cupones" aria-label="Cupones">
                  <FaTicketAlt className="me-1" aria-hidden="true" />
                  <span className="d-xl-none d-xxl-inline">Cupones</span>
                </Nav.Link>
              </>
            )}
          </Nav>

          <div className="d-flex flex-wrap flex-xl-nowrap align-items-center gap-3 me-xl-3">
            <DolarWidget />
            <ThemeToggle />
            {usuario ? (
              <NavDropdown
                align="end"
                id="menuUsuario"
                title={
                  <span className="usuario-menu" title={usuario.nombre}>
                    <FaUserCircle className="me-1 flex-shrink-0" aria-hidden="true" />
                    {/* nombres largos se cortan con "…" para que la barra no se desarme */}
                    <span className="usuario-menu__nombre">{usuario.nombre}</span>
                    {esAdmin && <span className="badge text-bg-info ms-1">admin</span>}
                  </span>
                }
              >
                <NavDropdown.Item as={Link} to="/perfil" onClick={cerrar}>
                  <FaUserCircle className="me-2" aria-hidden="true" /> Mi perfil
                </NavDropdown.Item>
                {esAdmin && (
                  <>
                    <NavDropdown.Item as={Link} to="/admin/productos" onClick={cerrar}>
                      <FaTools className="me-2" aria-hidden="true" /> Gestión de productos
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/admin/cupones" onClick={cerrar}>
                      <FaTicketAlt className="me-2" aria-hidden="true" /> Gestión de cupones
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/admin/ordenes" onClick={cerrar}>
                      <FaReceipt className="me-2" aria-hidden="true" /> Órdenes
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/admin/usuarios" onClick={cerrar}>
                      <FaUsers className="me-2" aria-hidden="true" /> Gestión de usuarios
                    </NavDropdown.Item>
                  </>
                )}
                <NavDropdown.Divider />
                <NavDropdown.Item as="button" onClick={cerrarSesion}>
                  <FaSignOutAlt className="me-2" aria-hidden="true" /> Cerrar sesión
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <Nav.Link as={NavLink} to="/login" onClick={cerrar}>
                <FaSignInAlt className="me-1" aria-hidden="true" />
                Ingresar
              </Nav.Link>
            )}
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

export default NavBar
