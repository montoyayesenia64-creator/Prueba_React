
import { useState } from "react";

import {
    Package,
    Search,
    CheckCircle,
    AlertTriangle,
    X
} from "lucide-react";

import "./Materiales.css";

function Materiales() {

    // Datos provisionales del inventario
    const materiales = [
        {
            id: "MAT001",
            nombre: "PLA clásico",
            stock: 1500,
            stockMinimo: 200,
            precioKg: 80000
        },
        {
            id: "MAT002",
            nombre: "PETG",
            stock: 1200,
            stockMinimo: 200,
            precioKg: 95000
        },
        {
            id: "MAT003",
            nombre: "PLA duprint camaleón",
            stock: 800,
            stockMinimo: 1000,
            precioKg: 120000
        }
    ];

    // Guardamos el texto del buscador
    const [busqueda, setBusqueda] = useState("");

    // Guardamos el filtro seleccionado
    const [filtro, setFiltro] = useState("Todos");

    // Guardamos el material seleccionado
    const [seleccionado, setSeleccionado] = useState(null);

    // Guardamos la cantidad solicitada
    const [cantidad, setCantidad] = useState("");

    // Guardamos las solicitudes de reposición
    const [solicitudes, setSolicitudes] = useState([]);

    // Determinamos el estado de cada material
    const obtenerEstado = (material) => {

        if (material.stock === 0) {
            return "Agotado";
        }

        if (material.stock < material.stockMinimo) {
            return "Stock bajo";
        }

        return "Disponible";

    };

    // Identificamos los materiales con stock bajo
    const materialesBajos = materiales.filter(
        material => material.stock < material.stockMinimo ||
                    material.stock === 0
    );

    // Contamos los materiales disponibles
    const disponibles = materiales.filter(
        material => obtenerEstado(material) === "Disponible"
    ).length;

    // Información de los indicadores
    const indicadores = [
        {
            titulo: "Total de materiales",
            cantidad: materiales.length,
            icono: Package,
            color: "morado"
        },
        {
            titulo: "Stock suficiente",
            cantidad: disponibles,
            icono: CheckCircle,
            color: "verde"
        },
        {
            titulo: "Requieren reposición",
            cantidad: materialesBajos.length,
            icono: AlertTriangle,
            color: "amarillo"
        }
    ];

    // Filtramos los materiales por búsqueda y estado
    const materialesFiltrados = materiales.filter(material => {

        const texto = busqueda.toLowerCase();

        const coincideBusqueda =
            material.nombre.toLowerCase().includes(texto) ||
            material.id.toLowerCase().includes(texto);

        const coincideEstado =
            filtro === "Todos" ||
            obtenerEstado(material) === filtro;

        return coincideBusqueda && coincideEstado;

    });

    // Mostramos los precios en pesos colombianos
    const formatoPrecio = (valor) => {

        return valor.toLocaleString("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 0
        });

    };

    // Abrimos la ventana de solicitud de reposición
    const abrirSolicitud = (material) => {

        setSeleccionado(material);

        // Sugerimos la cantidad necesaria para alcanzar el mínimo
        setCantidad(
            Math.max(1, material.stockMinimo - material.stock)
        );

    };

    // Cerramos la ventana
    const cerrarSolicitud = () => {

        setSeleccionado(null);
        setCantidad("");

    };

    // Registramos una solicitud de reposición
    const solicitarReposicion = (e) => {

        e.preventDefault();

        // Validamos la cantidad ingresada
        if (
            Number(cantidad) <= 0 ||
            !Number.isFinite(Number(cantidad))
        ) {

            alert("Ingresa una cantidad válida.");
            return;

        }

        // Verificamos si ya existe una solicitud pendiente
        const existe = solicitudes.some(
            solicitud => solicitud.materialId === seleccionado.id
        );

        if (existe) {

            alert("Este material ya tiene una solicitud pendiente.");
            return;

        }

        // Creamos la solicitud
        const nuevaSolicitud = {
            id: Date.now(),
            materialId: seleccionado.id,
            material: seleccionado.nombre,
            cantidad: Number(cantidad),
            fecha: new Date().toLocaleDateString("es-CO"),
            estado: "Pendiente"
        };

        // Agregamos la solicitud a la lista
        setSolicitudes(anterior => [
            ...anterior,
            nuevaSolicitud
        ]);

        cerrarSolicitud();

        alert("Solicitud de reposición registrada correctamente.");

    };

    return (

        <div className="materiales-contenedor">

            {/* Encabezado del módulo */}
            <div className="materiales-encabezado">

                <h1 className="page-title">
                    Gestión de materiales
                </h1>

                <p className="page-subtitle">
                    Consulta la disponibilidad y existencias
                    de los materiales de impresión 3D.
                </p>

            </div>

            {/* Indicadores del inventario */}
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

            {/* Inventario de materiales */}
            <section className="dashboard-card materiales-card">

                <div className="card-header">

                    <div className="card-title-group">

                        <Package />

                        <h2 className="card-title">
                            Inventario de materiales
                        </h2>

                    </div>

                </div>

                {/* Buscador y filtro */}
                <div className="materiales-filtros">

                    <div className="materiales-buscador">

                        <Search />

                        <input
                            type="text"
                            placeholder="Buscar material..."
                            value={busqueda}
                            onChange={e => setBusqueda(e.target.value)}
                        />

                    </div>

                    <select
                        value={filtro}
                        onChange={e => setFiltro(e.target.value)}
                    >

                        <option value="Todos">
                            Todos los estados
                        </option>

                        <option value="Disponible">
                            Disponible
                        </option>

                        <option value="Stock bajo">
                            Stock bajo
                        </option>

                        <option value="Agotado">
                            Agotado
                        </option>

                    </select>

                </div>

                <p className="materiales-cantidad">
                    {materialesFiltrados.length} materiales encontrados
                </p>

                {/* Tabla de inventario */}
                <div className="tabla-contenedor">

                    <table className="tabla-trabajos">

                        <thead>

                            <tr>
                                <th>Código</th>
                                <th>Material</th>
                                <th>Stock actual</th>
                                <th>Stock mínimo</th>
                                <th>Precio/kg</th>
                                <th>Estado</th>
                            </tr>

                        </thead>

                        <tbody>

                            {materialesFiltrados.map(material => (

                                <tr key={material.id}>

                                    <td>{material.id}</td>

                                    <td>{material.nombre}</td>

                                    <td>{material.stock} g</td>

                                    <td>{material.stockMinimo} g</td>

                                    <td>
                                        {formatoPrecio(material.precioKg)}
                                    </td>

                                    <td>

                                        <span className={
                                            obtenerEstado(material) === "Disponible"
                                                ? "material-estado disponible"
                                                : obtenerEstado(material) === "Agotado"
                                                    ? "material-estado agotado"
                                                    : "material-estado bajo"
                                        }>

                                            {obtenerEstado(material)}

                                        </span>

                                    </td>

                                </tr>

                            ))}

                            {/* Mensaje cuando no hay resultados */}
                            {materialesFiltrados.length === 0 && (

                                <tr>

                                    <td
                                        colSpan="6"
                                        className="materiales-sin-resultados"
                                    >
                                        No se encontraron materiales.
                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* Alertas de inventario */}
            <section className="dashboard-card materiales-card">

                <div className="card-header">

                    <div className="card-title-group">

                        <AlertTriangle />

                        <h2 className="card-title">
                            Alertas de inventario
                        </h2>

                    </div>

                    <span className="critical-badge">
                        {materialesBajos.length} alertas
                    </span>

                </div>

                <div className="materiales-alertas">

                    {materialesBajos.map(material => {

                        // Comprobamos si ya se solicitó reposición
                        const solicitada = solicitudes.some(
                            solicitud => solicitud.materialId === material.id
                        );

                        return (

                            <div
                                className="materiales-alerta"
                                key={material.id}
                            >

                                <div className="materiales-alerta-info">

                                    <div className="materiales-alerta-icono">

                                        <AlertTriangle />

                                    </div>

                                    <div>

                                        <h3>{material.nombre}</h3>

                                        <p>
                                            Stock actual: {material.stock} g
                                            {" · "}
                                            Mínimo: {material.stockMinimo} g
                                        </p>

                                    </div>

                                </div>

                                <button
                                    className="materiales-btn-reposicion"
                                    onClick={() => abrirSolicitud(material)}
                                    disabled={solicitada}
                                >

                                    {solicitada
                                        ? "Reposición solicitada"
                                        : "Solicitar reposición"
                                    }

                                </button>

                            </div>

                        );

                    })}

                    {materialesBajos.length === 0 && (

                        <p className="materiales-sin-resultados">
                            No existen alertas de inventario.
                        </p>

                    )}

                </div>

            </section>

            {/* Historial de solicitudes */}
            <section className="dashboard-card materiales-card">

                <div className="card-header">

                    <div className="card-title-group">

                        <Package />

                        <h2 className="card-title">
                            Solicitudes de reposición
                        </h2>

                    </div>

                </div>

                <div className="tabla-contenedor">

                    <table className="tabla-trabajos">

                        <thead>

                            <tr>
                                <th>Material</th>
                                <th>Cantidad solicitada</th>
                                <th>Fecha</th>
                                <th>Estado</th>
                            </tr>

                        </thead>

                        <tbody>

                            {solicitudes.map(solicitud => (

                                <tr key={solicitud.id}>

                                    <td>{solicitud.material}</td>

                                    <td>{solicitud.cantidad} g</td>

                                    <td>{solicitud.fecha}</td>

                                    <td>

                                        <span className="estado pendiente">
                                            {solicitud.estado}
                                        </span>

                                    </td>

                                </tr>

                            ))}

                            {solicitudes.length === 0 && (

                                <tr>

                                    <td
                                        colSpan="4"
                                        className="materiales-sin-resultados"
                                    >
                                        No hay solicitudes de reposición registradas.
                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* Ventana de solicitud de reposición */}
            {seleccionado && (

                <div className="materiales-modal-fondo">

                    <div className="materiales-modal">

                        <div className="materiales-modal-header">

                            <h2>Solicitar reposición</h2>

                            <button
                                className="materiales-btn-cerrar"
                                onClick={cerrarSolicitud}
                                aria-label="Cerrar ventana"
                            >

                                <X />

                            </button>

                        </div>

                        {/* Información del material */}
                        <div className="materiales-modal-info">

                            <p>
                                <strong>Material:</strong> {seleccionado.nombre}
                            </p>

                            <p>
                                <strong>Stock actual:</strong> {seleccionado.stock} g
                            </p>

                            <p>
                                <strong>Stock mínimo:</strong> {seleccionado.stockMinimo} g
                            </p>

                        </div>

                        {/* Formulario de solicitud */}
                        <form
                            className="materiales-formulario"
                            onSubmit={solicitarReposicion}
                        >

                            <label htmlFor="cantidad-reposicion">
                                Cantidad solicitada (g)
                            </label>

                            <input
                                id="cantidad-reposicion"
                                type="number"
                                min="1"
                                step="1"
                                value={cantidad}
                                onChange={e => setCantidad(e.target.value)}
                                required
                            />

                            <div className="materiales-modal-botones">

                                <button
                                    type="submit"
                                    className="primary-btn"
                                >
                                    Enviar solicitud
                                </button>

                                <button
                                    type="button"
                                    className="materiales-btn-cancelar"
                                    onClick={cerrarSolicitud}
                                >
                                    Cancelar
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );

}

export default Materiales;
