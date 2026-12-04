
import { useState } from 'react'
import {
  Plus,
  Search,
  Wrench,
  Clock,
  CheckCircle,
  CalendarDays,
  Printer,
  Play,
  Eye,
  X,
  AlertTriangle,
  ClipboardList,
  Package,
  Activity
} from 'lucide-react'

import "../../styles/tecnico/Mantenimientos.css"

const fechaHoy = () => {
  const fecha = new Date()

  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

const formularioInicial = {
  tipo: 'Preventivo',
  impresoraId: '',
  diagnosticoId: '',
  fechaProgramada: fechaHoy(),
  descripcion: '',
  prioridad: 'Media'
}

const formularioCierreInicial = {
  actividadesRealizadas: '',
  materiales: '',
  observaciones: '',
  resultadoPrueba: '',
  observacionesPrueba: ''
}

function leerLocal(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || '[]')
    return Array.isArray(datos) ? datos : []
  } catch {
    return []
  }
}

function Mantenimientos() {
  const [mantenimientos, setMantenimientos] = useState(() =>
    leerLocal('mantenimientos')
  )

  const [impresoras, setImpresoras] = useState(() =>
    leerLocal('impresoras')
  )

  const [diagnosticos, setDiagnosticos] = useState(() =>
    leerLocal('diagnosticos')
  )

  const [busqueda, setBusqueda] = useState('')

  const [modalProgramar, setModalProgramar] = useState(false)
  const [modalCierre, setModalCierre] = useState(false)
  const [modalDetalles, setModalDetalles] = useState(false)

  const [mantenimientoSeleccionado, setMantenimientoSeleccionado] =
    useState(null)

  const [formulario, setFormulario] = useState(formularioInicial)
  const [formularioCierre, setFormularioCierre] =
    useState(formularioCierreInicial)

  // Estados que representan una intervención que todavía no se ha cerrado.
  const estadosAbiertos = ['Programado', 'En proceso']

  // Comprueba si una impresora ya tiene una intervención pendiente.
  function tieneMantenimientoAbierto(impresoraId, excluirId = null) {
    return mantenimientos.some(
      (item) =>
        String(item.impresoraId) === String(impresoraId) &&
        item.id !== excluirId &&
        estadosAbiertos.includes(item.estado)
    )
  }

  // Obtiene una impresora por su identificador.
  function obtenerImpresora(impresoraId) {
    return impresoras.find(
      (item) => String(item.id) === String(impresoraId)
    )
  }

  // Guarda mantenimientos y actualiza el estado de React.
  function guardarMantenimientos(nuevosMantenimientos) {
    try {
      localStorage.setItem(
        'mantenimientos',
        JSON.stringify(nuevosMantenimientos)
      )

      setMantenimientos(nuevosMantenimientos)
      return true
    } catch {
      alert(
        'No se pudieron guardar los mantenimientos en el navegador.'
      )
      return false
    }
  }

  // Guarda los cambios de una intervención y de su impresora.
  // Si ocurre un error, intenta restaurar los datos anteriores.
  function guardarOperacionCompleta(
    nuevosMantenimientos,
    nuevasImpresoras
  ) {
    const respaldoMantenimientos =
      localStorage.getItem('mantenimientos')

    const respaldoImpresoras =
      localStorage.getItem('impresoras')

    try {
      localStorage.setItem(
        'mantenimientos',
        JSON.stringify(nuevosMantenimientos)
      )

      localStorage.setItem(
        'impresoras',
        JSON.stringify(nuevasImpresoras)
      )

      setMantenimientos(nuevosMantenimientos)
      setImpresoras(nuevasImpresoras)

      return true
    } catch {
      // Intentar recuperar la información anterior.
      try {
        if (respaldoMantenimientos === null) {
          localStorage.removeItem('mantenimientos')
        } else {
          localStorage.setItem(
            'mantenimientos',
            respaldoMantenimientos
          )
        }

        if (respaldoImpresoras === null) {
          localStorage.removeItem('impresoras')
        } else {
          localStorage.setItem('impresoras', respaldoImpresoras)
        }
      } catch {
        // El navegador podría no permitir más escrituras.
      }

      alert(
        'No se pudieron guardar los cambios. No se confirmó la operación.'
      )

      return false
    }
  }

  // Impresoras disponibles para programar mantenimiento preventivo.
  const impresorasPreventivas = impresoras.filter((impresora) => {
    const estaActiva = impresora.activa !== false

    const estaDisponible =
      impresora.estado === 'Disponible' || !impresora.estado

    return (
      estaActiva &&
      estaDisponible &&
      !tieneMantenimientoAbierto(impresora.id)
    )
  })

  // Diagnósticos que pueden generar una intervención correctiva.
  const diagnosticosDisponibles = diagnosticos.filter((diagnostico) => {
    const estaFinalizado =
      diagnostico.estado === 'Finalizado' &&
      diagnostico.requiereMantenimiento === true

    const impresora = obtenerImpresora(diagnostico.impresoraId)

    const impresoraValida =
      impresora &&
      impresora.activa !== false &&
      impresora.estado === 'Fuera de servicio'

    const yaTieneIntervencionAbierta =
      tieneMantenimientoAbierto(diagnostico.impresoraId)

    const yaFueSolucionado = mantenimientos.some(
      (item) =>
        String(item.diagnosticoId) === String(diagnostico.id) &&
        item.estado === 'Finalizado' &&
        item.resultadoPrueba === 'Aprobada'
    )

    return (
      estaFinalizado &&
      impresoraValida &&
      !yaTieneIntervencionAbierta &&
      !yaFueSolucionado
    )
  })

  // Indicadores del tablero.
  const programados = mantenimientos.filter(
    (item) => item.estado === 'Programado'
  ).length

  const enProceso = mantenimientos.filter(
    (item) => item.estado === 'En proceso'
  ).length

  const finalizados = mantenimientos.filter(
    (item) => item.estado === 'Finalizado'
  ).length

  const vencidos = mantenimientos.filter(
    (item) =>
      item.estado === 'Programado' &&
      item.fechaProgramada < fechaHoy()
  ).length

  // Búsqueda del tablero.
  function filtrarMantenimientos(lista) {
    return lista.filter((item) =>
      `${item.codigo} ${item.impresora} ${item.tipo} ${item.diagnosticoCodigo}`
        .toLowerCase()
        .includes(busqueda.toLowerCase())
    )
  }

  function generarCodigo() {
    const numeros = mantenimientos.map((item) => {
      const numero = Number(
        item.codigo?.replace('MAN-', '')
      )

      return Number.isNaN(numero) ? 0 : numero
    })

    const siguiente = Math.max(0, ...numeros) + 1

    return `MAN-${String(siguiente).padStart(3, '0')}`
  }

  // Abrir el formulario de programación.
  function abrirProgramacion() {
    setFormulario({
      ...formularioInicial,
      fechaProgramada: fechaHoy()
    })

    setModalProgramar(true)
  }

  function cerrarProgramacion() {
    setModalProgramar(false)
    setFormulario(formularioInicial)
  }

  function manejarCambio(event) {
    const { name, value } = event.target

    setFormulario((actual) => ({
      ...actual,
      [name]: value
    }))
  }

  // Registrar un mantenimiento preventivo o correctivo.
  function guardarMantenimiento(event) {
    event.preventDefault()

    let impresoraSeleccionada = null
    let diagnosticoSeleccionado = null

    if (formulario.tipo === 'Preventivo') {
      impresoraSeleccionada = impresorasPreventivas.find(
        (item) =>
          String(item.id) === String(formulario.impresoraId)
      )

      if (!impresoraSeleccionada) {
        alert(
          'Selecciona una impresora disponible para el mantenimiento preventivo.'
        )
        return
      }
    }

    if (formulario.tipo === 'Correctivo') {
      diagnosticoSeleccionado = diagnosticosDisponibles.find(
        (item) =>
          String(item.id) === String(formulario.diagnosticoId)
      )

      if (!diagnosticoSeleccionado) {
        alert(
          'Selecciona un diagnóstico finalizado que requiera mantenimiento correctivo.'
        )
        return
      }

      impresoraSeleccionada = obtenerImpresora(
        diagnosticoSeleccionado.impresoraId
      )

      if (
        !impresoraSeleccionada ||
        impresoraSeleccionada.activa === false ||
        impresoraSeleccionada.estado !== 'Fuera de servicio'
      ) {
        alert(
          'La impresora relacionada debe estar activa y fuera de servicio.'
        )
        return
      }
    }

    if (tieneMantenimientoAbierto(impresoraSeleccionada.id)) {
      alert(
        'Esta impresora ya tiene una intervención programada o en proceso.'
      )
      return
    }

    const nuevoMantenimiento = {
      id: Date.now(),
      codigo: generarCodigo(),

      tipo: formulario.tipo,

      impresoraId: impresoraSeleccionada.id,
      impresora: `${impresoraSeleccionada.codigo} - ${impresoraSeleccionada.nombre}`,

      diagnosticoId: diagnosticoSeleccionado?.id || null,
      diagnosticoCodigo: diagnosticoSeleccionado?.codigo || '',

      prioridad:
        diagnosticoSeleccionado?.prioridad || formulario.prioridad,

      fechaRegistro: new Date().toLocaleString('es-CO'),
      fechaProgramada: formulario.fechaProgramada,

      fechaInicio: '',
      fechaFinalizacion: '',

      descripcion: formulario.descripcion.trim(),

      actividadesRealizadas: '',
      materiales: '',
      observaciones: '',

      resultadoPrueba: 'Pendiente',
      observacionesPrueba: '',

      estado: 'Programado'
    }

    const nuevosMantenimientos = [
      ...mantenimientos,
      nuevoMantenimiento
    ]

    const guardado = guardarMantenimientos(nuevosMantenimientos)

    if (guardado) {
      cerrarProgramacion()
    }
  }

  // Iniciar una intervención programada.
  function iniciarIntervencion(mantenimiento) {
    const impresorasActuales = leerLocal('impresoras')

    const impresora = impresorasActuales.find(
      (item) =>
        String(item.id) === String(mantenimiento.impresoraId)
    )

    if (!impresora || impresora.activa === false) {
      alert('La impresora no existe o ya fue dada de baja.')
      return
    }

    const otraIntervencionAbierta = mantenimientos.some(
      (item) =>
        item.id !== mantenimiento.id &&
        String(item.impresoraId) === String(mantenimiento.impresoraId) &&
        estadosAbiertos.includes(item.estado)
    )

    if (otraIntervencionAbierta) {
      alert(
        'La impresora tiene otra intervención pendiente o en proceso.'
      )
      return
    }

    const estadoEsperado =
      mantenimiento.tipo === 'Correctivo'
        ? 'Fuera de servicio'
        : 'Disponible'

    const estadoActual = impresora.estado || 'Disponible'

    if (estadoActual !== estadoEsperado) {
      alert(
        mantenimiento.tipo === 'Correctivo'
          ? 'Para iniciar este correctivo, la impresora debe estar fuera de servicio.'
          : 'Para iniciar este preventivo, la impresora debe estar disponible.'
      )
      return
    }

    const confirmar = window.confirm(
      `¿Deseas iniciar la intervención ${mantenimiento.codigo}?\n\nLa impresora pasará a estado En mantenimiento.`
    )

    if (!confirmar) return

    const nuevasImpresoras = impresorasActuales.map((item) =>
      String(item.id) === String(mantenimiento.impresoraId)
        ? { ...item, estado: 'En mantenimiento' }
        : item
    )

    const nuevosMantenimientos = mantenimientos.map((item) =>
      item.id === mantenimiento.id
        ? {
            ...item,
            estado: 'En proceso',
            fechaInicio: new Date().toLocaleString('es-CO')
          }
        : item
    )

    guardarOperacionCompleta(
      nuevosMantenimientos,
      nuevasImpresoras
    )
  }

  // Abrir el formulario de cierre.
  function abrirCierre(mantenimiento) {
    setMantenimientoSeleccionado(mantenimiento)
    setFormularioCierre(formularioCierreInicial)
    setModalCierre(true)
  }

  function cerrarModalCierre() {
    setModalCierre(false)
    setMantenimientoSeleccionado(null)
    setFormularioCierre(formularioCierreInicial)
  }

  function manejarCambioCierre(event) {
    const { name, value } = event.target

    setFormularioCierre((actual) => ({
      ...actual,
      [name]: value
    }))
  }

  // Cerrar el mantenimiento y registrar la prueba de funcionamiento.
  function finalizarIntervencion(event) {
    event.preventDefault()

    if (!mantenimientoSeleccionado) return

    if (!formularioCierre.actividadesRealizadas.trim()) {
      alert('Debes registrar las actividades realizadas.')
      return
    }

    if (!formularioCierre.resultadoPrueba) {
      alert('Debes registrar el resultado de la prueba de funcionamiento.')
      return
    }

    if (
      formularioCierre.resultadoPrueba === 'Fallida' &&
      !formularioCierre.observacionesPrueba.trim()
    ) {
      alert(
        'Describe qué ocurrió durante la prueba fallida.'
      )
      return
    }

    const impresorasActuales = leerLocal('impresoras')

    const impresora = impresorasActuales.find(
      (item) =>
        String(item.id) ===
        String(mantenimientoSeleccionado.impresoraId)
    )

    if (!impresora || impresora.activa === false) {
      alert('No se encontró una impresora activa para cerrar el trabajo.')
      return
    }

    const mantenimientoActualizado = {
      ...mantenimientoSeleccionado,

      estado: 'Finalizado',
      fechaFinalizacion: new Date().toLocaleString('es-CO'),

      actividadesRealizadas:
        formularioCierre.actividadesRealizadas.trim(),

      materiales: formularioCierre.materiales.trim(),

      observaciones: formularioCierre.observaciones.trim(),

      resultadoPrueba: formularioCierre.resultadoPrueba,

      observacionesPrueba:
        formularioCierre.observacionesPrueba.trim()
    }

    const nuevosMantenimientos = mantenimientos.map((item) =>
      item.id === mantenimientoSeleccionado.id
        ? mantenimientoActualizado
        : item
    )

    // Buscar diagnósticos correctivos que todavía no han sido solucionados.
    const diagnosticosActuales = leerLocal('diagnosticos')

    const existeFallaCorrectivaPendiente = diagnosticosActuales.some(
      (diagnostico) => {
        const correspondeAImpresora =
          String(diagnostico.impresoraId) ===
          String(mantenimientoSeleccionado.impresoraId)

        const requiereCorrectivo =
          diagnostico.estado === 'Finalizado' &&
          diagnostico.requiereMantenimiento === true

        if (!correspondeAImpresora || !requiereCorrectivo) {
          return false
        }

        const tieneReparacionAprobada = nuevosMantenimientos.some(
          (item) =>
            String(item.diagnosticoId) === String(diagnostico.id) &&
            item.estado === 'Finalizado' &&
            item.resultadoPrueba === 'Aprobada'
        )

        return !tieneReparacionAprobada
      }
    )

    // Una prueba fallida siempre deja la impresora fuera de servicio.
    // Una prueba aprobada solo la libera si no quedan correctivos pendientes.
    const nuevoEstadoImpresora =
      formularioCierre.resultadoPrueba === 'Fallida' ||
      existeFallaCorrectivaPendiente
        ? 'Fuera de servicio'
        : 'Disponible'

    const nuevasImpresoras = impresorasActuales.map((item) =>
      String(item.id) === String(mantenimientoSeleccionado.impresoraId)
        ? {
            ...item,
            estado: nuevoEstadoImpresora
          }
        : item
    )

    const guardado = guardarOperacionCompleta(
      nuevosMantenimientos,
      nuevasImpresoras
    )

    if (guardado) {
      if (formularioCierre.resultadoPrueba === 'Fallida') {
        alert(
          'La intervención fue cerrada, pero la prueba falló. La impresora permanece fuera de servicio y necesitará otra intervención.'
        )
      } else if (existeFallaCorrectivaPendiente) {
        alert(
          'La prueba fue aprobada, pero existe otro diagnóstico correctivo pendiente. La impresora continúa fuera de servicio.'
        )
      } else {
        alert(
          'Mantenimiento finalizado. La prueba fue aprobada y la impresora vuelve a estar disponible.'
        )
      }

      cerrarModalCierre()
    }
  }

  // Consultar la ficha completa de una intervención.
  function verDetalles(mantenimiento) {
    setMantenimientoSeleccionado(mantenimiento)
    setModalDetalles(true)
  }

  function cerrarDetalles() {
    setModalDetalles(false)
    setMantenimientoSeleccionado(null)
  }

  function fechaLegible(fecha) {
    if (!fecha) return 'Sin fecha'

    const partes = fecha.split('-')

    if (partes.length !== 3) return fecha

    return new Date(
      Number(partes[0]),
      Number(partes[1]) - 1,
      Number(partes[2])
    ).toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  function obtenerPrioridad(mantenimiento) {
    return mantenimiento.prioridad || 'Media'
  }

  function renderizarTarjeta(mantenimiento) {
    const impresora = obtenerImpresora(mantenimiento.impresoraId)

    return (
      <article className="mantenimiento-tarjeta" key={mantenimiento.id}>

        <div className="mantenimiento-tarjeta-superior">

          <span className="mantenimiento-codigo">
            {mantenimiento.codigo}
          </span>

          <span
            className={`mantenimiento-prioridad prioridad-${obtenerPrioridad(
              mantenimiento
            ).toLowerCase()}`}
          >
            {obtenerPrioridad(mantenimiento)}
          </span>

        </div>

        <div className="mantenimiento-equipo">

          <div className="mantenimiento-equipo-foto">
            {impresora?.foto ? (
              <img
                src={impresora.foto}
                alt={impresora.nombre}
              />
            ) : (
              <Printer size={22} />
            )}
          </div>

          <div>
            <strong>{mantenimiento.impresora}</strong>

            <span>
              {mantenimiento.tipo}
            </span>
          </div>

        </div>

        <p className="mantenimiento-descripcion">
          {mantenimiento.descripcion}
        </p>

        {mantenimiento.diagnosticoCodigo && (
          <div className="mantenimiento-diagnostico">
            <Activity size={14} />
            Diagnóstico: {mantenimiento.diagnosticoCodigo}
          </div>
        )}

        <div className="mantenimiento-fecha">
          <CalendarDays size={15} />

          <span>
            {fechaLegible(mantenimiento.fechaProgramada)}
          </span>
        </div>

        {mantenimiento.estado === 'Finalizado' && (
          <div
            className={`mantenimiento-resultado ${
              mantenimiento.resultadoPrueba === 'Aprobada'
                ? 'prueba-aprobada'
                : 'prueba-fallida'
            }`}
          >
            {mantenimiento.resultadoPrueba === 'Aprobada' ? (
              <CheckCircle size={15} />
            ) : (
              <AlertTriangle size={15} />
            )}

            Prueba {mantenimiento.resultadoPrueba}
          </div>
        )}

        <div className="mantenimiento-tarjeta-acciones">

          <button
            type="button"
            className="mantenimiento-boton-detalle"
            onClick={() => verDetalles(mantenimiento)}
          >
            <Eye size={15} />
            Ver ficha
          </button>

          {mantenimiento.estado === 'Programado' && (
            <button
              type="button"
              className="mantenimiento-boton-iniciar"
              onClick={() => iniciarIntervencion(mantenimiento)}
            >
              <Play size={15} />
              Iniciar
            </button>
          )}

          {mantenimiento.estado === 'En proceso' && (
            <button
              type="button"
              className="mantenimiento-boton-cerrar"
              onClick={() => abrirCierre(mantenimiento)}
            >
              <CheckCircle size={15} />
              Registrar cierre
            </button>
          )}

        </div>

      </article>
    )
  }

  const columnas = [
    {
      estado: 'Programado',
      titulo: 'Programados',
      descripcion: 'Intervenciones pendientes de iniciar',
      icono: <CalendarDays size={18} />,
      clase: 'columna-programados'
    },
    {
      estado: 'En proceso',
      titulo: 'En proceso',
      descripcion: 'Trabajos actualmente en ejecución',
      icono: <Wrench size={18} />,
      clase: 'columna-proceso'
    },
    {
      estado: 'Finalizado',
      titulo: 'Finalizados',
      descripcion: 'Intervenciones con prueba registrada',
      icono: <CheckCircle size={18} />,
      clase: 'columna-finalizados'
    }
  ]

  return (
    <div className="mantenimientos">

      {/* ENCABEZADO OPERATIVO */}

      <section className="mantenimientos-hero">

        <div className="mantenimientos-hero-texto">
          <span>CONTROL DE OPERACIONES TÉCNICAS</span>

          <h2>Centro de mantenimiento</h2>

          <p>
            Organiza las intervenciones, registra los trabajos y verifica
            el funcionamiento de cada impresora.
          </p>
        </div>

        <button
          className="mantenimientos-boton-nuevo"
          onClick={abrirProgramacion}
        >
          <Plus size={18} />
          Programar intervención
        </button>

      </section>

      {/* INDICADORES OPERATIVOS */}

      <section className="mantenimientos-indicadores">

        <div className="mantenimiento-indicador">
          <div className="indicador-icono programados">
            <CalendarDays size={20} />
          </div>

          <div>
            <strong>{programados}</strong>
            <span>Programados</span>
          </div>
        </div>

        <div className="mantenimiento-indicador">
          <div className="indicador-icono proceso">
            <Wrench size={20} />
          </div>

          <div>
            <strong>{enProceso}</strong>
            <span>En proceso</span>
          </div>
        </div>

        <div className="mantenimiento-indicador">
          <div className="indicador-icono finalizados">
            <CheckCircle size={20} />
          </div>

          <div>
            <strong>{finalizados}</strong>
            <span>Finalizados</span>
          </div>
        </div>

        <div className="mantenimiento-indicador">
          <div className="indicador-icono vencidos">
            <AlertTriangle size={20} />
          </div>

          <div>
            <strong>{vencidos}</strong>
            <span>Programaciones vencidas</span>
          </div>
        </div>

      </section>

      {/* TABLERO DE INTERVENCIONES */}

      <section className="mantenimientos-tablero-contenedor">

        <div className="mantenimientos-tablero-encabezado">

          <div>
            <h3>Tablero de intervenciones</h3>

            <p>
              Sigue el avance de cada trabajo desde su programación hasta el cierre.
            </p>
          </div>

          <div className="mantenimientos-buscador">
            <Search size={17} />

            <input
              type="text"
              placeholder="Buscar código o impresora..."
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
            />
          </div>

        </div>

        <div className="mantenimientos-tablero">

          {columnas.map((columna) => {
            const elementos = filtrarMantenimientos(
              mantenimientos.filter(
                (item) => item.estado === columna.estado
              )
            )

            return (
              <section
                className={`mantenimientos-columna ${columna.clase}`}
                key={columna.estado}
              >

                <div className="mantenimientos-columna-encabezado">

                  <div className="mantenimientos-columna-titulo">
                    {columna.icono}

                    <h4>{columna.titulo}</h4>

                    <span>{elementos.length}</span>
                  </div>

                  <p>{columna.descripcion}</p>

                </div>

                <div className="mantenimientos-columna-lista">

                  {elementos.length > 0 ? (
                    elementos.map(renderizarTarjeta)
                  ) : (
                    <div className="mantenimientos-columna-vacia">
                      <ClipboardList size={25} />
                      <span>No hay intervenciones</span>
                    </div>
                  )}

                </div>

              </section>
            )
          })}

        </div>

      </section>

      {/* MODAL PARA PROGRAMAR */}

      {modalProgramar && (

        <div className="mantenimientos-modal-fondo">

          <div className="mantenimientos-modal">

            <div className="mantenimientos-modal-encabezado">

              <div>
                <span>NUEVA ORDEN DE TRABAJO</span>
                <h3>Programar intervención</h3>

                <p>
                  Define el equipo, el tipo de mantenimiento y el trabajo previsto.
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarProgramacion}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={guardarMantenimiento}>

              <div className="mantenimientos-formulario">

                <label>
                  Tipo de intervención

                  <select
                    name="tipo"
                    value={formulario.tipo}
                    onChange={(event) => {
                      setFormulario({
                        ...formularioInicial,
                        tipo: event.target.value,
                        fechaProgramada: formulario.fechaProgramada
                      })
                    }}
                  >
                    <option value="Preventivo">
                      Mantenimiento preventivo
                    </option>

                    <option value="Correctivo">
                      Mantenimiento correctivo
                    </option>
                  </select>
                </label>

                {formulario.tipo === 'Preventivo' && (

                  <label>
                    Impresora

                    <select
                      name="impresoraId"
                      value={formulario.impresoraId}
                      onChange={manejarCambio}
                      required
                    >
                      <option value="">
                        Seleccionar impresora disponible
                      </option>

                      {impresorasPreventivas.map((impresora) => (
                        <option
                          key={impresora.id}
                          value={impresora.id}
                        >
                          {impresora.codigo} - {impresora.nombre}
                        </option>
                      ))}
                    </select>

                    {impresorasPreventivas.length === 0 && (
                      <small className="mantenimientos-aviso">
                        No hay impresoras disponibles para programar un preventivo.
                      </small>
                    )}
                  </label>

                )}

                {formulario.tipo === 'Correctivo' && (

                  <label>
                    Diagnóstico que origina el trabajo

                    <select
                      name="diagnosticoId"
                      value={formulario.diagnosticoId}
                      onChange={manejarCambio}
                      required
                    >
                      <option value="">
                        Seleccionar diagnóstico
                      </option>

                      {diagnosticosDisponibles.map((diagnostico) => (
                        <option
                          key={diagnostico.id}
                          value={diagnostico.id}
                        >
                          {diagnostico.codigo} - {diagnostico.impresora}
                        </option>
                      ))}
                    </select>

                    {diagnosticosDisponibles.length === 0 && (
                      <small className="mantenimientos-aviso">
                        No hay diagnósticos correctivos pendientes disponibles.
                      </small>
                    )}
                  </label>

                )}

                <label>
                  Fecha programada

                  <input
                    type="date"
                    name="fechaProgramada"
                    min={fechaHoy()}
                    value={formulario.fechaProgramada}
                    onChange={manejarCambio}
                    required
                  />
                </label>

                {formulario.tipo === 'Preventivo' && (
                  <label>
                    Prioridad

                    <select
                      name="prioridad"
                      value={formulario.prioridad}
                      onChange={manejarCambio}
                    >
                      <option value="Baja">Baja</option>
                      <option value="Media">Media</option>
                      <option value="Alta">Alta</option>
                    </select>
                  </label>
                )}

                <label className="mantenimientos-campo-completo">
                  Trabajo previsto

                  <textarea
                    name="descripcion"
                    value={formulario.descripcion}
                    onChange={manejarCambio}
                    placeholder="Describe qué se planea revisar, ajustar, limpiar o reparar..."
                    required
                  />
                </label>

              </div>

              <div className="mantenimientos-nota-programacion">
                <Clock size={17} />

                <p>
                  Programar no cambia el estado de la impresora. El equipo
                  pasará a «En mantenimiento» cuando se inicie el trabajo.
                </p>
              </div>

              <div className="mantenimientos-modal-acciones">

                <button
                  type="button"
                  className="mantenimientos-boton-cancelar"
                  onClick={cerrarProgramacion}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="mantenimientos-boton-guardar"
                  disabled={
                    formulario.tipo === 'Preventivo'
                      ? impresorasPreventivas.length === 0
                      : diagnosticosDisponibles.length === 0
                  }
                >
                  <Plus size={16} />
                  Crear programación
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* MODAL PARA REGISTRAR EL CIERRE */}

      {modalCierre && mantenimientoSeleccionado && (

        <div className="mantenimientos-modal-fondo">

          <div className="mantenimientos-modal">

            <div className="mantenimientos-modal-encabezado">

              <div>
                <span>CIERRE DE INTERVENCIÓN</span>
                <h3>Registrar trabajo realizado</h3>

                <p>
                  {mantenimientoSeleccionado.codigo} · {mantenimientoSeleccionado.impresora}
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarModalCierre}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={finalizarIntervencion}>

              <div className="mantenimientos-formulario">

                <label className="mantenimientos-campo-completo">
                  Actividades realizadas

                  <textarea
                    name="actividadesRealizadas"
                    value={formularioCierre.actividadesRealizadas}
                    onChange={manejarCambioCierre}
                    placeholder="Describe las tareas que efectivamente realizaste..."
                    required
                  />
                </label>

                <label className="mantenimientos-campo-completo">
                  Materiales y repuestos utilizados

                  <textarea
                    name="materiales"
                    value={formularioCierre.materiales}
                    onChange={manejarCambioCierre}
                    placeholder="Registra los repuestos, materiales o insumos utilizados..."
                  />
                </label>

                <label className="mantenimientos-campo-completo">
                  Observaciones del técnico

                  <textarea
                    name="observaciones"
                    value={formularioCierre.observaciones}
                    onChange={manejarCambioCierre}
                    placeholder="Anota recomendaciones o situaciones encontradas..."
                  />
                </label>

                <label className="mantenimientos-campo-completo">
                  Resultado de la prueba de funcionamiento

                  <select
                    name="resultadoPrueba"
                    value={formularioCierre.resultadoPrueba}
                    onChange={manejarCambioCierre}
                    required
                  >
                    <option value="">
                      Seleccionar resultado
                    </option>

                    <option value="Aprobada">
                      Aprobada
                    </option>

                    <option value="Fallida">
                      Fallida
                    </option>
                  </select>
                </label>

                {formularioCierre.resultadoPrueba === 'Fallida' && (
                  <label className="mantenimientos-campo-completo">
                    ¿Qué ocurrió durante la prueba?

                    <textarea
                      name="observacionesPrueba"
                      value={formularioCierre.observacionesPrueba}
                      onChange={manejarCambioCierre}
                      placeholder="Describe por qué la impresora no superó la prueba..."
                      required
                    />
                  </label>
                )}

                {formularioCierre.resultadoPrueba === 'Aprobada' && (
                  <div className="mantenimientos-aviso-prueba">
                    <CheckCircle size={18} />

                    <p>
                      La impresora podrá volver a estar disponible si no
                      tiene otros diagnósticos correctivos pendientes.
                    </p>
                  </div>
                )}

                {formularioCierre.resultadoPrueba === 'Fallida' && (
                  <div className="mantenimientos-alerta-prueba">
                    <AlertTriangle size={18} />

                    <p>
                      La intervención podrá cerrarse, pero la impresora
                      permanecerá fuera de servicio hasta otra intervención.
                    </p>
                  </div>
                )}

              </div>

              <div className="mantenimientos-modal-acciones">

                <button
                  type="button"
                  className="mantenimientos-boton-cancelar"
                  onClick={cerrarModalCierre}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="mantenimientos-boton-guardar"
                >
                  <CheckCircle size={16} />
                  Finalizar intervención
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* MODAL PARA CONSULTAR LA FICHA */}

      {modalDetalles && mantenimientoSeleccionado && (

        <div className="mantenimientos-modal-fondo">

          <div className="mantenimientos-modal mantenimientos-modal-detalles">

            <div className="mantenimientos-modal-encabezado">

              <div>
                <span>FICHA DE INTERVENCIÓN</span>
                <h3>{mantenimientoSeleccionado.codigo}</h3>

                <p>
                  {mantenimientoSeleccionado.impresora}
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarDetalles}
              >
                <X size={20} />
              </button>

            </div>

            <div className="mantenimientos-detalles">

              <div className="mantenimientos-detalle-dato">
                <span>Tipo de mantenimiento</span>
                <strong>{mantenimientoSeleccionado.tipo}</strong>
              </div>

              <div className="mantenimientos-detalle-dato">
                <span>Estado de la intervención</span>
                <strong>{mantenimientoSeleccionado.estado}</strong>
              </div>

              <div className="mantenimientos-detalle-dato">
                <span>Prioridad</span>
                <strong>{obtenerPrioridad(mantenimientoSeleccionado)}</strong>
              </div>

              <div className="mantenimientos-detalle-dato">
                <span>Fecha programada</span>
                <strong>{fechaLegible(mantenimientoSeleccionado.fechaProgramada)}</strong>
              </div>

              <div className="mantenimientos-detalle-dato">
                <span>Fecha de registro</span>
                <strong>{mantenimientoSeleccionado.fechaRegistro || 'Sin fecha'}</strong>
              </div>

              {mantenimientoSeleccionado.fechaInicio && (
                <div className="mantenimientos-detalle-dato">
                  <span>Inicio de intervención</span>
                  <strong>{mantenimientoSeleccionado.fechaInicio}</strong>
                </div>
              )}

              {mantenimientoSeleccionado.fechaFinalizacion && (
                <div className="mantenimientos-detalle-dato">
                  <span>Fecha de finalización</span>
                  <strong>{mantenimientoSeleccionado.fechaFinalizacion}</strong>
                </div>
              )}

              {mantenimientoSeleccionado.diagnosticoCodigo && (
                <div className="mantenimientos-detalle-dato">
                  <span>Diagnóstico asociado</span>
                  <strong>{mantenimientoSeleccionado.diagnosticoCodigo}</strong>
                </div>
              )}

              <div className="mantenimientos-detalle-dato completo">
                <span>Trabajo previsto</span>
                <p>{mantenimientoSeleccionado.descripcion}</p>
              </div>

              {mantenimientoSeleccionado.estado === 'Finalizado' && (
                <>

                  <div className="mantenimientos-detalle-dato completo">
                    <span>Actividades realizadas</span>
                    <p>
                      {mantenimientoSeleccionado.actividadesRealizadas ||
                        'Sin actividades registradas.'}
                    </p>
                  </div>

                  <div className="mantenimientos-detalle-dato completo">
                    <span>Materiales y repuestos</span>
                    <p>
                      {mantenimientoSeleccionado.materiales ||
                        'No se registraron materiales.'}
                    </p>
                  </div>

                  <div className="mantenimientos-detalle-dato completo">
                    <span>Observaciones del técnico</span>
                    <p>
                      {mantenimientoSeleccionado.observaciones ||
                        'Sin observaciones.'}
                    </p>
                  </div>

                  <div className="mantenimientos-detalle-dato">
                    <span>Prueba de funcionamiento</span>
                    <strong>{mantenimientoSeleccionado.resultadoPrueba}</strong>
                  </div>

                  <div className="mantenimientos-detalle-dato completo">
                    <span>Observaciones de la prueba</span>
                    <p>
                      {mantenimientoSeleccionado.observacionesPrueba ||
                        'Sin observaciones adicionales.'}
                    </p>
                  </div>

                </>
              )}

            </div>

            <div className="mantenimientos-modal-acciones">
              <button
                type="button"
                className="mantenimientos-boton-guardar"
                onClick={cerrarDetalles}
              >
                Cerrar ficha
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  )
}

export default Mantenimientos
