import { useState } from 'react'
import { Button, Form, InputGroup } from 'react-bootstrap'
import { FaEye, FaEyeSlash } from 'react-icons/fa'

/**
 * Campo de contraseña con botón para mostrarla u ocultarla.
 * Recibe las mismas props que Form.Control (value, onChange, autoComplete…)
 * y, opcionalmente, el mensaje de error a mostrar debajo.
 */
function PasswordInput({ error, ...props }) {
  const [visible, setVisible] = useState(false)

  return (
    <InputGroup hasValidation>
      <Form.Control {...props} type={visible ? 'text' : 'password'} isInvalid={!!error} />
      <Button
        variant=""
        className="btn-borde btn-ver-clave"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        aria-pressed={visible}
        title={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {visible ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
      </Button>
      {error && <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>}
    </InputGroup>
  )
}

export default PasswordInput
