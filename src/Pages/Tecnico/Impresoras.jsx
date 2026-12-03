
import { useEffect, useState } from 'react'
import { Plus, Search, Pencil, Printer, X, Trash2 } from 'lucide-react'
import "../../styles/tecnico/Impresoras.css"

const impresorasIniciales = []

const formularioInicial = {
  codigo: '',
  nombre: '',
  modelo: '',
  ubicacion: '',
  estado: 'Disponible'
}

function Impresoras() {
  const [impresoras, setImpresoras] = useState(() => {
    const guardadas = localStorage.getItem('impresoras')
    return guardadas ? JSON.parse(guardadas) : impresorasIniciales
  })

  const [busqueda, setBusqueda] = useState('')
  const [modalAbierto, setModalAbierto] = useState(false)
  const [impresoraEditando, setImpresoraEditando] = useState(null)
  const [formulario, setFormulario] = useState(formularioInicial)

  useEffect(() => {
    localStorage.setItem('impresoras', JSON.stringify(impresoras))
  }, [impresoras])

  // Solo se muestran y cuentan las impresoras que siguen activas
  const impresorasActivas = impresoras.filter(
    (impresora) => impresora.activa !== false
  )

  const impresorasFiltradas = impresorasActivas.filter((impresora) =>
    `${impresora.codigo} ${impresora.nombre} ${impresora.modelo}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  )

  function abrirFormulario(impresora = null) {
    setImpresoraEditando(impresora)

    if (impresora) {
      setFormulario({
        codigo: impresora.codigo,
        nombre: impresora.nombre,
        modelo: impresora.modelo,
        ubicacion: impresora.ubicacion,
        estado: impresora.estado
      })
    } else {
      setFormulario(formularioInicial)
    }

    setModalAbierto(true)
  }

  function cerrarFormulario() {
    setModalAbierto(false)
    setImpresoraEditando(null)
    setFormulario(formularioInicial)
  }

  function manejarCambio(event) {
    const { name, value } = event.target

    setFormulario({
      ...formulario,
      [name]: value
    })
  }

  function guardarImpresora(event) {
    event.preventDefault()

    const codigoExiste = impresoras.some(
      (impresora) =>
        impresora.activa !== false &&
        impresora.codigo.toLowerCase() === formulario.codigo.trim().toLowerCase() &&
        impresora.id !== impresoraEditando?.id
    )

    if (codigoExiste) {
      alert('Ya existe una impresora con ese código.')
      return
    }

    const datos = {
      ...formulario,
      codigo: formulario.codigo.trim(),
      nombre: formulario.nombre.trim(),
      modelo: formulario.modelo.trim(),
      ubicacion: formulario.ubicacion.trim()
    }

    if (impresoraEditando) {
      setImpresoras((actuales) =>
        actuales.map((impresora) =>
          impresora.id === impresoraEditando.id
            ? { ...impresora, ...datos }
            : impresora
        )
      )
    } else {
      setImpresoras((actuales) => [
        ...actuales,
        { id: Date.now(), ...datos }
      ])
    }

    cerrarFormulario()
  }

  function darDeBaja() {
    const confirmar = window.confirm(
      `¿Estás seguro de dar de baja la impresora ${impresoraEditando.nombre}?`
    )

    if (!confirmar) return

    setImpresoras((actuales) =>
      actuales.map((impresora) =>
        impresora.id === impresoraEditando.id
          ? { ...impresora, activa: false }
          : impresora
      )
    )

    cerrarFormulario()
  }

  return (
    <div className="impresoras">

      <section className="impresoras-encabezado">
        <div>
          <h2>Gestión de impresoras</h2>
          <p>Administra y consulta las impresoras del área técnica.</p>
        </div>

        <button
          className="impresoras-boton-principal"
          onClick={() => abrirFormulario()}
        >
          <Plus size={18} />
          Registrar impresora
        </button>
      </section>

      {/* Resumen de impresoras */}
      <section className="impresoras-resumen">

        <div className="impresoras-resumen__tarjeta">
          <span>Total de impresoras</span>
          <strong>{impresorasActivas.length}</strong>
        </div>

        <div className="impresoras-resumen__tarjeta">
          <span>Disponibles</span>
          <strong>
            {impresorasActivas.filter(
              (item) => item.estado === 'Disponible'
            ).length}
          </strong>
        </div>

        <div className="impresoras-resumen__tarjeta">
          <span>En mantenimiento</span>
          <strong>
            {impresorasActivas.filter(
              (item) => item.estado === 'En mantenimiento'
            ).length}
          </strong>
        </div>

        <div className="impresoras-resumen__tarjeta">
          <span>Fuera de servicio</span>
          <strong>
            {impresorasActivas.filter(
              (item) => item.estado === 'Fuera de servicio'
            ).length}
          </strong>
        </div>

      </section>

      {/* Listado de impresoras */}
      <section className="impresoras-listado">

        <div className="impresoras-listado__encabezado">
          <div>
            <h3>Impresoras registradas</h3>
            <p>Listado de equipos disponibles en el sistema.</p>
          </div>

          <div className="impresoras-busqueda">
            <Search size={17} />
            <input
              type="text"
              placeholder="Buscar impresora..."
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
            />
          </div>
        </div>

        <div className="impresoras-tabla-contenedor">
          <table className="impresoras-tabla">
            <thead>
              <tr>
                <th>Código</th>
                <th>Impresora</th>
                <th>Modelo</th>
                <th>Ubicación</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {impresorasFiltradas.length > 0 ? (
                impresorasFiltradas.map((impresora) => (
                  <tr key={impresora.id}>
                    <td>{impresora.codigo}</td>
                    <td>{impresora.nombre}</td>
                    <td>{impresora.modelo}</td>
                    <td>{impresora.ubicacion || 'No especificada'}</td>

                    <td>
                      <span
                        className={`impresora-estado ${
                          impresora.estado === 'Disponible'
                            ? 'disponible'
                            : impresora.estado === 'En mantenimiento'
                              ? 'mantenimiento'
                              : 'fuera-servicio'
                        }`}
                      >
                        {impresora.estado}
                      </span>
                    </td>

                    <td>
                      <button
                        className="impresoras-boton-editar"
                        title="Editar impresora"
                        onClick={() => abrirFormulario(impresora)}
                      >
                        <Pencil size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="impresoras-vacio">
                    <Printer size={30} />

                    <strong>
                      {busqueda
                        ? 'No se encontraron impresoras'
                        : 'Todavía no hay impresoras registradas'}
                    </strong>

                    <span>
                      {busqueda
                        ? 'Intenta con otro código o nombre.'
                        : 'Registra una impresora para comenzar.'}
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Ventana para registrar o editar */}
      {modalAbierto && (
        <div className="impresoras-modal-fondo">
          <div className="impresoras-modal">

            <div className="impresoras-modal__encabezado">
              <div>
                <h3>
                  {impresoraEditando
                    ? 'Editar impresora'
                    : 'Registrar impresora'}
                </h3>

                <p>Completa la información del equipo.</p>
              </div>

              <button onClick={cerrarFormulario} title="Cerrar">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardarImpresora}>
              <div className="impresoras-formulario">

                <label>
                  Código
                  <input
                    type="text"
                    name="codigo"
                    placeholder="Ej. IMP-001"
                    value={formulario.codigo}
                    onChange={manejarCambio}
                    required
                  />
                </label>

                <label>
                  Nombre
                  <input
                    type="text"
                    name="nombre"
                    placeholder="Ej. Impresora principal"
                    value={formulario.nombre}
                    onChange={manejarCambio}
                    required
                  />
                </label>

                <label>
                  Modelo
                  <input
                    type="text"
                    name="modelo"
                    placeholder="Modelo de la impresora"
                    value={formulario.modelo}
                    onChange={manejarCambio}
                    required
                  />
                </label>

                <label>
                  Ubicación
                  <input
                    type="text"
                    name="ubicacion"
                    placeholder="Ej. Laboratorio 1"
                    value={formulario.ubicacion}
                    onChange={manejarCambio}
                  />
                </label>

                <label className="impresoras-formulario__completo">
                  Estado
                  <select
                    name="estado"
                    value={formulario.estado}
                    onChange={manejarCambio}
                  >
                    <option value="Disponible">Disponible</option>
                    <option value="En mantenimiento">En mantenimiento</option>
                    <option value="Fuera de servicio">Fuera de servicio</option>
                  </select>
                </label>

              </div>

              <div className="impresoras-modal__acciones">

                {impresoraEditando && (
                  <button
                    type="button"
                    className="impresoras-boton-baja"
                    onClick={darDeBaja}
                  >
                    <Trash2 size={15} />
                    Dar de baja
                  </button>
                )}

                <button
                  type="button"
                  className="impresoras-boton-cancelar"
                  onClick={cerrarFormulario}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="impresoras-boton-principal"
                >
                  {impresoraEditando
                    ? 'Guardar cambios'
                    : 'Registrar impresora'}
                </button>

              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  )
}

export default Impresoras
