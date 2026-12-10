
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { persistentErrorMessage, readPersistentValue, writePersistentValue } from "../../utils/persistence.js";

import {
    Printer,
    Clock,
    CheckCircle,
    AlertTriangle
} from "lucide-react";

import "./InicioOperario.css";

function InicioOperario() {

    const navigate = useNavigate();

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

    // Solicitudes guardadas en localStorage
    const [solicitudes, setSolicitudes] = useState(
        () => readPersistentValue("solicitudes_reposicion", []).value
    );

    // Contar pedidos según su estado
    const pendientes = pedidos.filter(
        pedido => pedido.estado === "Pendiente"
    ).length;

    const enImpresion = pedidos.filter(
        pedido => pedido.estado === "En impresión"
    ).length;

    const finalizados = pedidos.filter(
        pedido => pedido.estado === "Finalizado"
    ).length;

    // Indicadores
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

    // Alertas de inventario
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

    // Solicitar reposición
    const solicitarReposicion = useCallback((alerta) => {

        // Revisar también el valor actual evita pisar datos ilegibles o cambios de otra pestaña.
        const guardadas = readPersistentValue("solicitudes_reposicion", []);
        if (!guardadas.canPersist) {
            window.alert(persistentErrorMessage(guardadas.error));
            return;
        }

        const yaExiste = guardadas.value.some(
            solicitud =>
                solicitud?.material === alerta.material &&
                solicitud.estado === "Pendiente"
        );

        if (yaExiste) {
            window.alert(
                "Ya existe una solicitud pendiente para este material."
            );
            return;
        }

        const confirmar = window.confirm(
            `¿Deseas solicitar reposición de ${alerta.material}?`
        );

        if (!confirmar) return;

        const nuevaSolicitud = {
            id: Date.now(),
            material: alerta.material,
            descripcion: alerta.descripcion,
            fecha: new Date().toLocaleDateString(),
            estado: "Pendiente"
        };

        const actualizadas = [...guardadas.value, nuevaSolicitud];
        const guardado = writePersistentValue(
            "solicitudes_reposicion",
            actualizadas,
            []
        );
        if (!guardado.ok) {
            window.alert(persistentErrorMessage(guardado.error));
            return;
        }
        setSolicitudes(actualizadas);

        window.alert(
            "Solicitud de reposición registrada correctamente."
        );
    }, []);

    return (

        <div className="inicio-operario">

            {/* Encabezado */}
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

            {/* Indicadores */}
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

                            <div className={`indicador-icono ${indicador.color}`}>
                                <Icono />
                            </div>

                        </div>

                    );

                })}

            </div>

            {/* Trabajos de impresión */}
            <section className="dashboard-card trabajos-card">

                <div className="card-header">

                    <div className="card-title-group">

                        <Printer />

                        <h2 className="card-title">
                            Trabajos de impresión
                        </h2>

                    </div>

                    <button
                        className="primary-btn"
                        onClick={() => navigate("/operario/pedidos")}
                    >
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

                    {alertas.map((alerta) => {

                        const solicitada = solicitudes.some(
                            solicitud =>
                                solicitud?.material === alerta.material &&
                                solicitud.estado === "Pendiente"
                        );

                        return (

                            <div
                                className={`alert-item ${alerta.tipo}`}
                                key={alerta.id}
                            >

                                <div className="alert-info">

                                    <div className={`alert-icon-box ${alerta.tipo}`}>
                                        <AlertTriangle />
                                    </div>

                                    <div>

                                        <h3>{alerta.material}</h3>

                                        <p>{alerta.descripcion}</p>

                                    </div>

                                </div>

                                <button
                                    className="restock-btn"
                                    onClick={() => solicitarReposicion(alerta)}
                                    disabled={solicitada}
                                >
                                    {solicitada
                                        ? "Solicitud enviada"
                                        : "Solicitar reposición"}
                                </button>

                            </div>

                        );

                    })}

                </div>

            </section>

        </div>

    );

}

export default InicioOperario;
