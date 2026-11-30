
import { useState } from "react";

// Importamos la herramienta de navegación
import { useNavigate } from "react-router-dom";

// Importamos los iconos
import {
    ClipboardList,
    Search,
    Eye,
    X,
    Clock,
    Printer,
    CheckCircle
} from "lucide-react";

import "./Pedidos.css";

function Pedidos() {

    // Permite navegar hacia otros módulos
    const navigate = useNavigate();

    // Datos provisionales de los pedidos
    const pedidos = [
        {
            id: "P001",
            modelo: "Figura Dragón",
            material: "PLA clásico",
            fecha: "26/11/2026",
            cantidad: 2,
            pesoPieza: 50,
            estado: "En impresión"
        },
        {
            id: "P002",
            modelo: "Soporte teléfono",
            material: "PETG",
            fecha: "27/11/2026",
            cantidad: 3,
            pesoPieza: 50,
            estado: "Pendiente"
        },
        {
            id: "P003",
            modelo: "Moto personalizada",
            material: "PLA clásico",
            fecha: "28/11/2026",
            cantidad: 1,
            pesoPieza: 120,
            estado: "Pendiente"
        },
        {
            id: "P004",
            modelo: "Llavero",
            material: "PLA duprint camaleón",
            fecha: "25/11/2026",
            cantidad: 5,
            pesoPieza: 12,
            estado: "Finalizado"
        }
    ];

    // Guardamos el texto del buscador
    const [busqueda, setBusqueda] = useState("");

    // Guardamos el estado seleccionado
    const [filtroEstado, setFiltroEstado] = useState("Todos");

    // Guardamos el pedido seleccionado
    const [pedidoSeleccionado, setPedidoSeleccionado] =
        useState(null);

    // Contamos los pedidos según su estado
    const pendientes = pedidos.filter(
        pedido => pedido.estado === "Pendiente"
    ).length;

    const enImpresion = pedidos.filter(
        pedido => pedido.estado === "En impresión"
    ).length;

    const finalizados = pedidos.filter(
        pedido => pedido.estado === "Finalizado"
    ).length;

    // Información de los indicadores
    const indicadores = [
        {
            titulo: "Total de pedidos",
            cantidad: pedidos.length,
            icono: ClipboardList,
            color: "morado"
        },
        {
            titulo: "Pendientes",
            cantidad: pendientes,
            icono: Clock,
            color: "amarillo"
        },
        {
            titulo: "En impresión",
            cantidad: enImpresion,
            icono: Printer,
            color: "morado"
        },
        {
            titulo: "Finalizados",
            cantidad: finalizados,
            icono: CheckCircle,
            color: "verde"
        }
    ];

    // Calculamos el peso total de cada pedido
    const calcularPesoTotal = (pedido) => {

        return pedido.pesoPieza * pedido.cantidad;

    };

    // Determinamos el color según el estado del pedido
    const obtenerClaseEstado = (estado) => {

        if (estado === "Pendiente") {
            return "estado pendiente";
        }

        if (estado === "En impresión") {
            return "estado impresion";
        }

        return "estado finalizado";

    };

    // Filtramos los pedidos según la búsqueda y el estado
    const pedidosFiltrados = pedidos.filter((pedido) => {

        const texto = busqueda.toLowerCase().trim();

        const coincideBusqueda =
            pedido.id.toLowerCase().includes(texto) ||
            pedido.modelo.toLowerCase().includes(texto) ||
            pedido.material.toLowerCase().includes(texto);

        const coincideEstado =
            filtroEstado === "Todos" ||
            pedido.estado === filtroEstado;

        return coincideBusqueda && coincideEstado;

    });

    return (

        <div className="pedidos-contenedor">

            {/* Encabezado del módulo */}
            <div className="pedidos-encabezado">

                <h1>Gestión de pedidos</h1>

                <p>
                    Consulta y realiza el seguimiento de los
                    pedidos de impresión 3D.
                </p>

            </div>

            {/* INDICADORES DE PEDIDOS */}
            <div className="pedidos-indicadores">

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

            {/* LISTADO DE PEDIDOS */}
            <section className="pedidos-card">

                <div className="pedidos-titulo">

                    <ClipboardList />

                    <h2>Listado de pedidos</h2>

                </div>

                {/* Buscador y filtro */}
                <div className="pedidos-filtros">

                    <div className="pedidos-buscador">

                        <Search />

                        <input
                            type="text"
                            placeholder="Buscar pedido..."
                            aria-label="Buscar pedido"
                            value={busqueda}
                            onChange={e =>
                                setBusqueda(e.target.value)
                            }
                        />

                    </div>

                    {/* Filtro por estado */}
                    <select
                        aria-label="Filtrar pedidos por estado"
                        value={filtroEstado}
                        onChange={e =>
                            setFiltroEstado(e.target.value)
                        }
                    >

                        <option value="Todos">
                            Todos los estados
                        </option>

                        <option value="Pendiente">
                            Pendiente
                        </option>

                        <option value="En impresión">
                            En impresión
                        </option>

                        <option value="Finalizado">
                            Finalizado
                        </option>

                    </select>

                </div>

                {/* Cantidad de resultados */}
                <p className="pedidos-cantidad">

                    {pedidosFiltrados.length} pedidos encontrados

                </p>

                {/* Tabla de pedidos */}
                <div className="tabla-contenedor">

                    <table className="tabla-trabajos pedidos-tabla">

                        <thead>

                            <tr>
                                <th>Pedido</th>
                                <th>Modelo 3D</th>
                                <th>Fecha</th>
                                <th>Cantidad</th>
                                <th>Peso total</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>

                        </thead>

                        <tbody>

                            {/* Recorremos los pedidos filtrados */}
                            {pedidosFiltrados.map(pedido => (

                                <tr key={pedido.id}>

                                    <td>

                                        <span className="pedidos-codigo">
                                            {pedido.id}
                                        </span>

                                    </td>

                                    {/* Modelo y material */}
                                    <td>

                                        <div className="pedidos-modelo">

                                            <span>
                                                {pedido.modelo}
                                            </span>

                                            <small>
                                                {pedido.material}
                                            </small>

                                        </div>

                                    </td>

                                    <td>{pedido.fecha}</td>

                                    <td>

                                        {pedido.cantidad} uds.

                                    </td>

                                    <td>

                                        {calcularPesoTotal(pedido)} g

                                    </td>

                                    <td>

                                        <span className={
                                            obtenerClaseEstado(pedido.estado)
                                        }>

                                            {pedido.estado}

                                        </span>

                                    </td>

                                    <td>

                                        {/* Botón para abrir los detalles */}
                                        <button
                                            className="pedidos-btn-detalle"
                                            onClick={() =>
                                                setPedidoSeleccionado(pedido)
                                            }
                                        >

                                            <Eye />

                                            Ver detalle

                                        </button>

                                    </td>

                                </tr>

                            ))}

                            {/* Mensaje cuando no hay resultados */}
                            {pedidosFiltrados.length === 0 && (

                                <tr>

                                    <td
                                        colSpan="7"
                                        className="pedidos-sin-resultados"
                                    >

                                        No se encontraron pedidos.

                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* VENTANA DE DETALLES */}
            {pedidoSeleccionado && (

                <div className="pedidos-modal-fondo">

                    <div
                        className="pedidos-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-detalle-pedido"
                    >

                        {/* Encabezado de la ventana */}
                        <div className="pedidos-modal-header">

                            <div>

                                <h2 id="titulo-detalle-pedido">
                                    Detalle del pedido
                                </h2>

                                <p>
                                    Información del pedido
                                    {" "}
                                    {pedidoSeleccionado.id}
                                </p>

                            </div>

                            <button
                                className="pedidos-btn-cerrar"
                                onClick={() =>
                                    setPedidoSeleccionado(null)
                                }
                                aria-label="Cerrar detalle"
                            >

                                <X />

                            </button>

                        </div>

                        {/* Resumen del pedido */}
                        <div className="pedidos-resumen">

                            <div className="pedidos-resumen-icono">

                                <Printer />

                            </div>

                            <div className="pedidos-resumen-info">

                                <h3>
                                    {pedidoSeleccionado.modelo}
                                </h3>

                                <p>
                                    {pedidoSeleccionado.id}
                                </p>

                            </div>

                            <span className={
                                obtenerClaseEstado(
                                    pedidoSeleccionado.estado
                                )
                            }>

                                {pedidoSeleccionado.estado}

                            </span>

                        </div>

                        {/* Información detallada */}
                        <div className="pedidos-modal-info">

                            <div className="pedidos-dato">

                                <label>Fecha del pedido</label>

                                <p>{pedidoSeleccionado.fecha}</p>

                            </div>

                            <div className="pedidos-dato">

                                <label>Material</label>

                                <p>{pedidoSeleccionado.material}</p>

                            </div>

                            <div className="pedidos-dato">

                                <label>Cantidad de piezas</label>

                                <p>{pedidoSeleccionado.cantidad}</p>

                            </div>

                            <div className="pedidos-dato">

                                <label>Peso por pieza</label>

                                <p>
                                    {pedidoSeleccionado.pesoPieza} g
                                </p>

                            </div>

                        </div>

                        {/* Peso total requerido */}
                        <div className="pedidos-peso-total">

                            <p>Consumo total estimado de material</p>

                            <h2>

                                {calcularPesoTotal(pedidoSeleccionado)} g

                            </h2>

                        </div>

                        {/* Botones de la ventana */}
                        <div className="pedidos-modal-botones">

                            {/* Acceso al módulo de impresiones */}
                            <button
                                className="primary-btn pedidos-btn-impresion"
                                onClick={() =>
                                    navigate("/operario/impresiones")
                                }
                            >

                                <Printer />

                                Ir a impresiones

                            </button>

                            {/* Cerrar ventana */}
                            <button
                                className="pedidos-btn-cancelar"
                                onClick={() =>
                                    setPedidoSeleccionado(null)
                                }
                            >

                                Cerrar

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}

export default Pedidos;
