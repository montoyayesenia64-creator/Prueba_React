
import {
    Printer,
    Clock,
    CheckCircle,
    AlertTriangle
} from "lucide-react";

import "./InicioOperario.css";

function InicioOperario() {

    // Pedidos de ejemplo
    const pedidos = [
        {
            id: "P001",
            modelo: "Figura Dragón",
            material: "PLA clásico",
            estado: "En impresión"
        },
        {
            id: "P002",
            modelo: "Soporte teléfono",
            material: "PETG",
            estado: "Pendiente"
        },
        {
            id: "P003",
            modelo: "Moto personalizada",
            material: "PLA clásico",
            estado: "Pendiente"
        },
        {
            id: "P004",
            modelo: "Llavero",
            material: "PLA duprint camaleón",
            estado: "Finalizado"
        }
    ];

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
            titulo: "Pedidos pendientes",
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

    // Alertas de inventario de ejemplo
    const alertas = [
        {
            id: 1,
            material: "PLA Premium — Jet Black",
            descripcion: "Stock: 80 g · Mínimo requerido: 200 g",
            tipo: "red"
        },
        {
            id: 2,
            material: "PETG azul",
            descripcion: "Reposición sugerida: 150 g",
            tipo: "amber"
        },
        {
            id: 3,
            material: "PLA rojo",
            descripcion: "Nivel bajo: 120 g restantes",
            tipo: "amber"
        }
    ];

    return (

        <div className="inicio-operario">

            {/* Encabezado de la página */}
            <div className="content-header">

                <div>

                    <h1 className="page-title">
                        Panel del operario
                    </h1>

                    <p className="page-subtitle">
                        Gestiona y supervisa los trabajos de impresión 3D.
                    </p>

                </div>

            </div>

            {/* Indicadores de producción */}
            <div className="indicadores-grid">

                {indicadores.map((indicador) => {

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

            {/* Tabla de trabajos de impresión */}
            <section className="dashboard-card trabajos-card">

                <div className="card-header">

                    <div className="card-title-group">

                        <Printer />

                        <h2 className="card-title">
                            Trabajos de impresión
                        </h2>

                    </div>

                    <button className="primary-btn">
                        Ver pedidos
                    </button>

                </div>

                <div className="tabla-contenedor">

                    <table className="tabla-trabajos">

                        <thead>

                            <tr>
                                <th>Pedido</th>
                                <th>Modelo 3D</th>
                                <th>Material</th>
                                <th>Estado</th>
                            </tr>

                        </thead>

                        <tbody>

                            {/* Recorremos los pedidos */}
                            {pedidos.map((pedido) => (

                                <tr key={pedido.id}>

                                    <td>{pedido.id}</td>

                                    <td>{pedido.modelo}</td>

                                    <td>{pedido.material}</td>

                                    <td>

                                        <span className={
                                            pedido.estado === "Pendiente"
                                                ? "estado pendiente"
                                                : pedido.estado === "En impresión"
                                                    ? "estado impresion"
                                                    : "estado finalizado"
                                        }>

                                            {pedido.estado}

                                        </span>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* Alertas de inventario */}
            <section className="dashboard-card inventario-card">

                <div className="card-header">

                    <div className="card-title-group">

                        <AlertTriangle />

                        <h2 className="card-title">
                            Alertas de inventario
                        </h2>

                    </div>

                    <span className="critical-badge">
                        {alertas.length} alertas
                    </span>

                </div>

                <div className="alerts-list">

                    {/* Recorremos las alertas */}
                    {alertas.map((alerta) => (

                        <div
                            className={`alert-item ${alerta.tipo}`}
                            key={alerta.id}
                        >

                            <div className="alert-info">

                                <div className={
                                    `alert-icon-box ${alerta.tipo}`
                                }>
                                    <AlertTriangle />
                                </div>

                                <div>

                                    <h3>{alerta.material}</h3>

                                    <p>{alerta.descripcion}</p>

                                </div>

                            </div>

                            <button className="restock-btn">
                                Solicitar reposición
                            </button>

                        </div>

                    ))}

                </div>

            </section>

        </div>

    );

}

export default InicioOperario;
