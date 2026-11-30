
import { useState } from "react";

import {
    Printer,
    ClipboardList,
    CheckCircle,
    Calculator,
    X
} from "lucide-react";

import "./Impresiones.css";
// Importamos el componente de cálculos
import Calculos from "../Calculos/Calculos";

function Impresiones() {

    // Controlamos la apertura de la calculadora
    const [mostrarCalculos, setMostrarCalculos] = useState(false);  
    // Trabajos de impresión de ejemplo
    const [impresiones, setImpresiones] = useState([
        {
            id: "P001",
            modelo: "Figura Dragón",
            material: "PLA clásico",
            impresora: "IMP001",
            estado: "En impresión",
            progreso: 45,
            resultado: ""
        },
        {
            id: "P002",
            modelo: "Soporte teléfono",
            material: "PETG",
            impresora: "",
            estado: "Pendiente",
            progreso: 0,
            resultado: ""
        },
        {
            id: "P003",
            modelo: "Moto personalizada",
            material: "PLA clásico",
            impresora: "",
            estado: "Pendiente",
            progreso: 0,
            resultado: ""
        },
        {
            id: "P004",
            modelo: "Llavero",
            material: "PLA duprint camaleón",
            impresora: "IMP002",
            estado: "Finalizado",
            progreso: 100,
            resultado: "Impresión exitosa"
        }
    ]);

    // Impresoras de ejemplo
    const impresoras = ["IMP001", "IMP002", "IMP003"];

    // Guardamos el trabajo seleccionado
    const [seleccionado, setSeleccionado] = useState(null);

    // Guardamos la impresora seleccionada
    const [impresora, setImpresora] = useState("");

    // Guardamos el progreso de la impresión
    const [progreso, setProgreso] = useState(0);

    // Guardamos el resultado de la impresión
    const [resultado, setResultado] = useState("");

    // Contamos los trabajos según su estado
    const pendientes = impresiones.filter(
        trabajo => trabajo.estado === "Pendiente" ||
                   trabajo.estado === "Preparado" ||
                   trabajo.estado === "Asignado"
    ).length;

    const enImpresion = impresiones.filter(
        trabajo => trabajo.estado === "En impresión"
    ).length;

    const finalizados = impresiones.filter(
        trabajo => trabajo.estado === "Finalizado"
    ).length;

    // Información de los indicadores
    const indicadores = [
        {
            titulo: "Por iniciar",
            cantidad: pendientes,
            icono: ClipboardList,
            color: "amarillo"
        },
        {
            titulo: "En impresión",
            cantidad: enImpresion,
            icono: Printer,
            color: "morado"
        },
        {
            titulo: "Finalizadas",
            cantidad: finalizados,
            icono: CheckCircle,
            color: "verde"
        }
    ];

    // Abrimos la ventana del trabajo seleccionado
    const abrirTrabajo = (trabajo) => {

        setSeleccionado(trabajo);
        setImpresora(trabajo.impresora);
        setProgreso(trabajo.progreso);
        setResultado(trabajo.resultado);

    };

    // Cerramos la ventana
    const cerrarVentana = () => {

        setSeleccionado(null);

    };

    // Actualizamos la información de un trabajo
    const actualizarTrabajo = (id, cambios) => {

        setImpresiones(anterior =>
            anterior.map(trabajo =>
                trabajo.id === id
                    ? { ...trabajo, ...cambios }
                    : trabajo
            )
        );

        cerrarVentana();

    };

    // Preparamos el trabajo de impresión
    const prepararImpresion = () => {

        actualizarTrabajo(seleccionado.id, {
            estado: "Preparado"
        });

    };

    // Asignamos una impresora al trabajo
    const asignarImpresion = () => {

        if (impresora === "") {

            alert("Selecciona una impresora.");
            return;

        }

        // Verificamos que la impresora no esté ocupada
        const ocupada = impresiones.some(trabajo =>
            trabajo.id !== seleccionado.id &&
            trabajo.impresora === impresora &&
            (
                trabajo.estado === "Asignado" ||
                trabajo.estado === "En impresión"
            )
        );

        if (ocupada) {

            alert("La impresora seleccionada está ocupada.");
            return;

        }

        actualizarTrabajo(seleccionado.id, {
            impresora: impresora,
            estado: "Asignado"
        });

    };

    // Iniciamos el proceso de impresión
    const iniciarImpresion = () => {

        actualizarTrabajo(seleccionado.id, {
            estado: "En impresión",
            progreso: 0
        });

    };

    // Actualizamos manualmente el progreso
    const monitorearImpresion = () => {

        if (progreso < seleccionado.progreso || progreso > 100) {

            alert("Ingresa un progreso válido.");
            return;

        }

        actualizarTrabajo(seleccionado.id, {
            progreso: progreso
        });

    };

    // Registramos el resultado del trabajo
    const registrarResultados = () => {

        if (progreso !== 100) {

            alert("La impresión debe alcanzar el 100%.");
            return;

        }

        if (resultado.trim() === "") {

            alert("Debes registrar el resultado.");
            return;

        }

        actualizarTrabajo(seleccionado.id, {
            estado: "Finalizado",
            progreso: 100,
            resultado: resultado
        });

    };

    // Determinamos el texto del botón según el estado
    const obtenerAccion = (estado) => {

        switch (estado) {

            case "Pendiente":
                return "Preparar";

            case "Preparado":
                return "Asignar";

            case "Asignado":
                return "Iniciar";

            case "En impresión":
                return "Monitorear";

            case "Finalizado":
                return "Ver resultado";

            default:
                return "Ver detalle";

        }

    };

    return (

        <div className="impresiones-contenedor">

            {/* Encabezado del módulo */}
            <div className="content-header">

                <h1 className="page-title">
                    Gestión de impresiones
                </h1>

                <p className="page-subtitle">
                    Prepara, asigna y supervisa los trabajos de impresión 3D.
                </p>

            </div>

            {/* Indicadores de impresión */}
            <div className="indicadores-grid">

                {indicadores.map(indicador => {

                    const Icono = indicador.icono;

                    return (

                        <div
                            className="indicador-card"
                            key={indicador.titulo}
                        >

                            <div className="indicador-info">

                                <p>{indicador.titulo}</p>

                                <h2>{indicador.cantidad}</h2>

                            </div>

                            <div className={
                                `indicador-icono ${indicador.color}`
                            }>

                                <Icono />

                            </div>

                        </div>

                    );

                })}

            </div>

            {/* Listado de trabajos */}
            <section className="dashboard-card">

                <div className="card-header">

                    <div className="card-title-group">

                        <Printer />

                        <h2 className="card-title">
                            Trabajos de impresión
                        </h2>

                    </div>

                    {/* Botón para abrir la calculadora */}
                    <button
                        className="primary-btn impresiones-btn-calculo"
                        onClick={() => setMostrarCalculos(true)}
                    >

                        <Calculator />

                        Realizar cálculos

                    </button>

                </div>

                {/* Tabla de impresiones */}
                <div className="tabla-contenedor">

                    <table className="tabla-trabajos">

                        <thead>

                            <tr>
                                <th>Pedido</th>
                                <th>Modelo 3D</th>
                                <th>Impresora</th>
                                <th>Estado</th>
                                <th>Progreso</th>
                                <th>Acciones</th>
                            </tr>

                        </thead>

                        <tbody>

                            {impresiones.map(trabajo => (

                                <tr key={trabajo.id}>

                                    <td>{trabajo.id}</td>

                                    <td>{trabajo.modelo}</td>

                                    <td>
                                        {trabajo.impresora || "Sin asignar"}
                                    </td>

                                    <td>

                                        <span className={
                                            `impresion-estado ${
                                                trabajo.estado
                                                    .toLowerCase()
                                                    .replaceAll(" ", "-")
                                            }`
                                        }>

                                            {trabajo.estado}

                                        </span>

                                    </td>

                                    {/* Barra de progreso */}
                                    <td>

                                        <div className="impresion-progreso">

                                            <div className="progreso-fondo">

                                                <div
                                                    className="progreso-barra"
                                                    style={{
                                                        width: `${trabajo.progreso}%`
                                                    }}
                                                />

                                            </div>

                                            <span>
                                                {trabajo.progreso}%
                                            </span>

                                        </div>

                                    </td>

                                    <td>

                                        <button
                                            className="impresiones-btn-accion"
                                            onClick={() => abrirTrabajo(trabajo)}
                                        >

                                            {obtenerAccion(trabajo.estado)}

                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* Ventana de gestión del trabajo */}
            {seleccionado && (

                <div className="impresiones-modal-fondo">

                    <div className="impresiones-modal">

                        <div className="impresiones-modal-header">

                            <h2>
                                {obtenerAccion(seleccionado.estado)}
                                {" impresión"}
                            </h2>

                            <button
                                className="impresiones-btn-cerrar"
                                onClick={cerrarVentana}
                                aria-label="Cerrar ventana"
                            >

                                <X />

                            </button>

                        </div>

                        {/* Información general del trabajo */}
                        <div className="impresiones-modal-info">

                            <p>
                                <strong>Pedido:</strong> {seleccionado.id}
                            </p>

                            <p>
                                <strong>Modelo:</strong> {seleccionado.modelo}
                            </p>

                            <p>
                                <strong>Material:</strong> {seleccionado.material}
                            </p>

                            <p>
                                <strong>Estado:</strong> {seleccionado.estado}
                            </p>

                            <p>
                                <strong>Impresora:</strong> {
                                    seleccionado.impresora || "Sin asignar"
                                }
                            </p>

                        </div>

                        {/* Preparación del trabajo */}
                        {seleccionado.estado === "Pendiente" && (

                            <div className="impresiones-formulario">

                                <p>
                                    Confirma que el modelo y el material
                                    están listos para la impresión.
                                </p>

                                <button
                                    className="primary-btn"
                                    onClick={prepararImpresion}
                                >
                                    Confirmar preparación
                                </button>

                            </div>

                        )}

                        {/* Asignación de impresora */}
                        {seleccionado.estado === "Preparado" && (

                            <div className="impresiones-formulario">

                                <label>Seleccionar impresora</label>

                                <select
                                    value={impresora}
                                    onChange={e => setImpresora(e.target.value)}
                                >

                                    <option value="">
                                        Selecciona una impresora
                                    </option>

                                    {impresoras.map(equipo => (

                                        <option
                                            key={equipo}
                                            value={equipo}
                                        >
                                            {equipo}
                                        </option>

                                    ))}

                                </select>

                                <button
                                    className="primary-btn"
                                    onClick={asignarImpresion}
                                >
                                    Asignar impresora
                                </button>

                            </div>

                        )}

                        {/* Inicio de la impresión */}
                        {seleccionado.estado === "Asignado" && (

                            <div className="impresiones-formulario">

                                <p>
                                    El trabajo está listo para iniciar.
                                </p>

                                <button
                                    className="primary-btn"
                                    onClick={iniciarImpresion}
                                >
                                    Iniciar impresión
                                </button>

                            </div>

                        )}

                        {/* Monitoreo y registro de resultados */}
                        {seleccionado.estado === "En impresión" && (

                            <div className="impresiones-formulario">

                                <label>
                                    Progreso de impresión: {progreso}%
                                </label>

                                <input
                                    type="range"
                                    min={seleccionado.progreso}
                                    max="100"
                                    value={progreso}
                                    onChange={e =>
                                        setProgreso(Number(e.target.value))
                                    }
                                />

                                <button
                                    className="primary-btn"
                                    onClick={monitorearImpresion}
                                >
                                    Actualizar progreso
                                </button>

                                {progreso === 100 && (

                                    <>

                                        <label>
                                            Resultado de la impresión
                                        </label>

                                        <textarea
                                            placeholder="Describe el resultado..."
                                            value={resultado}
                                            onChange={e =>
                                                setResultado(e.target.value)
                                            }
                                        />

                                        <button
                                            className="primary-btn"
                                            onClick={registrarResultados}
                                        >
                                            Registrar resultado
                                        </button>

                                    </>

                                )}

                            </div>

                        )}

                        {/* Resultado de un trabajo finalizado */}
                        {seleccionado.estado === "Finalizado" && (

                            <div className="impresiones-resultado">

                                <CheckCircle />

                                <div>

                                    <strong>Resultado registrado</strong>

                                    <p>{seleccionado.resultado}</p>

                                </div>

                            </div>

                        )}

                        {/* Botón para cerrar la ventana */}
                        <button
                            className="impresiones-btn-secundario"
                            onClick={cerrarVentana}
                        >
                            Cerrar
                        </button>

                    </div>

                </div>

            )}

            {/* Ventana de cálculos */}
            {mostrarCalculos && (

                <Calculos
                    cerrar={() => setMostrarCalculos(false)}
                />

            )}

        </div>

    );

}

export default Impresiones;
