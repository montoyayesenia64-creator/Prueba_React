
import { useState } from "react";

import {
    Calculator,
    CheckCircle,
    AlertTriangle,
    X
} from "lucide-react";

import "./Calculos.css";

function Calculos({ cerrar }) {

    // Materiales de ejemplo con su precio y stock
    const materiales = [
        {
            id: "MAT001",
            nombre: "PLA clásico",
            precioKg: 80000,
            stock: 1500
        },
        {
            id: "MAT002",
            nombre: "PETG",
            precioKg: 95000,
            stock: 1200
        },
        {
            id: "MAT003",
            nombre: "PLA duprint camaleón",
            precioKg: 120000,
            stock: 800
        }
    ];

    // Guardamos los datos ingresados
    const [materialId, setMaterialId] = useState("");
    const [peso, setPeso] = useState("");
    const [cantidad, setCantidad] = useState("");

    // Guardamos los resultados del cálculo
    const [resultado, setResultado] = useState(null);

    // Buscamos el material seleccionado
    const materialSeleccionado = materiales.find(
        material => material.id === materialId
    );

    // Función para realizar los cálculos
    const calcular = (e) => {

        // Evitamos que se recargue la página
        e.preventDefault();

        // Validamos los campos
        if (
            !materialSeleccionado ||
            Number(peso) <= 0 ||
            Number(cantidad) <= 0 ||
            !Number.isInteger(Number(cantidad))
        ) {

            alert("Completa los campos con valores válidos.");
            return;

        }

        // Calculamos el consumo total en gramos
        const consumoTotal = Number(peso) * Number(cantidad);

        // Convertimos los gramos a kilogramos
        const consumoKg = consumoTotal / 1000;

        // Calculamos el costo del material
        const costoTotal =
            consumoKg * materialSeleccionado.precioKg;

        // Calculamos cuánto material quedaría
        const stockRestante =
            materialSeleccionado.stock - consumoTotal;

        // Verificamos si existe suficiente material
        const suficiente =
            consumoTotal <= materialSeleccionado.stock;

        // Guardamos los resultados
        setResultado({
            consumoTotal,
            costoTotal,
            stockRestante,
            suficiente
        });

    };

    // Limpiamos los campos del formulario
    const limpiar = () => {

        setMaterialId("");
        setPeso("");
        setCantidad("");
        setResultado(null);

    };

    // Mostramos los precios en pesos colombianos
    const formatoPrecio = (valor) => {

        return valor.toLocaleString("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 2
        });

    };

    return (

        <div className="calculos-fondo">

            <div className="calculos-modal">

                {/* Encabezado de la calculadora */}
                <div className="calculos-encabezado">

                    <div className="calculos-titulo">

                        <Calculator />

                        <h2>Cálculo de material</h2>

                    </div>

                    <button
                        className="calculos-btn-cerrar"
                        onClick={cerrar}
                        aria-label="Cerrar cálculos"
                    >

                        <X />

                    </button>

                </div>

                <p className="calculos-descripcion">
                    Calcula el consumo y costo estimado
                    de una impresión 3D.
                </p>

                {/* Formulario de cálculos */}
                <form onSubmit={calcular}>

                    <div className="calculos-campo">

                        <label>Seleccionar material</label>

                        <select
                            value={materialId}
                            onChange={e => {
                                setMaterialId(e.target.value);
                                setResultado(null);
                            }}
                            required
                        >

                            <option value="">
                                Selecciona un material
                            </option>

                            {materiales.map(material => (

                                <option
                                    key={material.id}
                                    value={material.id}
                                >

                                    {material.nombre}

                                </option>

                            ))}

                        </select>

                    </div>

                    <div className="calculos-grid">

                        {/* Peso de una pieza */}
                        <div className="calculos-campo">

                            <label>Peso por pieza (g)</label>

                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="Ejemplo: 50"
                                value={peso}
                                onChange={e => {
                                    setPeso(e.target.value);
                                    setResultado(null);
                                }}
                                required
                            />

                        </div>

                        {/* Cantidad de piezas */}
                        <div className="calculos-campo">

                            <label>Cantidad de piezas</label>

                            <input
                                type="number"
                                min="1"
                                step="1"
                                placeholder="Ejemplo: 3"
                                value={cantidad}
                                onChange={e => {
                                    setCantidad(e.target.value);
                                    setResultado(null);
                                }}
                                required
                            />

                        </div>

                        {/* Precio automático del material */}
                        <div className="calculos-campo">

                            <label>Precio por kilogramo</label>

                            <input
                                type="text"
                                value={
                                    materialSeleccionado
                                        ? formatoPrecio(
                                            materialSeleccionado.precioKg
                                        )
                                        : ""
                                }
                                readOnly
                            />

                        </div>

                        {/* Stock disponible */}
                        <div className="calculos-campo">

                            <label>Stock disponible</label>

                            <input
                                type="text"
                                value={
                                    materialSeleccionado
                                        ? `${materialSeleccionado.stock} g`
                                        : ""
                                }
                                readOnly
                            />

                        </div>

                    </div>

                    {/* Botones del formulario */}
                    <div className="calculos-botones">

                        <button
                            type="submit"
                            className="primary-btn"
                        >

                            Calcular

                        </button>

                        <button
                            type="button"
                            className="calculos-btn-limpiar"
                            onClick={limpiar}
                        >

                            Limpiar

                        </button>

                    </div>

                </form>

                {/* Mostramos los resultados */}
                {resultado && (

                    <div className="calculos-resultados">

                        <h3>Resultados del cálculo</h3>

                        <div className="calculos-grid">

                            <div className="calculos-tarjeta">

                                <p>Consumo total</p>

                                <h2>
                                    {Number(
                                        resultado.consumoTotal.toFixed(2)
                                    )} g
                                </h2>

                            </div>

                            <div className="calculos-tarjeta">

                                <p>Costo estimado</p>

                                <h2>
                                    {formatoPrecio(resultado.costoTotal)}
                                </h2>

                            </div>

                        </div>

                        <div className="calculos-stock">

                            <p>Stock restante estimado</p>

                            <h3>
                                {Number(
                                    resultado.stockRestante.toFixed(2)
                                )} g
                            </h3>

                        </div>

                        {/* Verificamos la disponibilidad */}
                        <div className={
                            resultado.suficiente
                                ? "calculos-alerta suficiente"
                                : "calculos-alerta insuficiente"
                        }>

                            {resultado.suficiente
                                ? <CheckCircle />
                                : <AlertTriangle />
                            }

                            <p>

                                {resultado.suficiente
                                    ? "Material suficiente para realizar la impresión."
                                    : "Material insuficiente para realizar la impresión."
                                }

                            </p>

                        </div>

                    </div>

                )}

            </div>

        </div>

    );

}

export default Calculos;
