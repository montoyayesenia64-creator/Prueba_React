/* GUIA DE UBICACION
 * Módulo: Operario; precio de venta.
 * Este archivo: Suma material, energía, mano de obra y gastos; aplica un recargo de ganancia.
 * Se abre desde: Se monta desde src/pages/calculos/Calculos.jsx.
 * Cambiar aquí: formulario; valores; costoMaterial; costoEnergia; costoProduccion; ganancia; precioVenta; calcular.
 * Revisar también: src/pages/calculos/CalculadoraCostos.css; src/pages/calculos/Calculos.jsx; src/pages/Calculator.jsx.
 * Datos e impacto: Estimación temporal con entradas manuales; distinta del cotizador STL administrativo en Calculator.jsx.
 * Índice: src/UBICACION_DEL_CODIGO.md.
 * Alcance de esta guía: orientación; preservar la lógica y el aislamiento del módulo.
 * FIN GUIA DE UBICACION */
import { useState } from "react";
import {
  Calculator,
  RotateCcw,
  DollarSign,
  TrendingUp,
  Package,
} from "lucide-react";
import "./CalculadoraCostos.css";

function CalculadoraCostos() {
  const [formulario, setFormulario] = useState({
    nombre: "",
    peso: "",
    precioKg: "",
    tiempo: "",
    consumo: "150",
    precioKwh: "",
    manoObra: "",
    otrosGastos: "",
    ganancia: "30",
  });

  const [resultado, setResultado] = useState(false);

  const actualizar = (e) => {
    const { name, value } = e.target;
    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));
    setResultado(false);
  };

  const valores = {
    peso: Number(formulario.peso),
    precioKg: Number(formulario.precioKg),
    tiempo: Number(formulario.tiempo),
    consumo: Number(formulario.consumo),
    precioKwh: Number(formulario.precioKwh),
    manoObra: Number(formulario.manoObra),
    otrosGastos: Number(formulario.otrosGastos),
    ganancia: Number(formulario.ganancia),
  };

  const costoMaterial = (valores.peso * valores.precioKg) / 1000;
  const costoEnergia =
    (valores.consumo * valores.tiempo * valores.precioKwh) / 1000;
  const costoProduccion =
    costoMaterial + costoEnergia + valores.manoObra + valores.otrosGastos;

  const ganancia = costoProduccion * (valores.ganancia / 100);
  const precioVenta = costoProduccion + ganancia;

  const moneda = (valor) =>
    valor.toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });

  const calcular = (e) => {
    e.preventDefault();

    if (
      formulario.nombre.trim() === "" ||
      formulario.peso === "" ||
      formulario.precioKg === "" ||
      formulario.tiempo === "" ||
      formulario.precioKwh === "" ||
      formulario.manoObra === "" ||
      formulario.otrosGastos === "" ||
      valores.peso <= 0 ||
      valores.precioKg <= 0 ||
      valores.tiempo <= 0 ||
      valores.consumo <= 0 ||
      valores.precioKwh < 0 ||
      valores.manoObra < 0 ||
      valores.otrosGastos < 0 ||
      valores.ganancia < 0
    ) {
      alert("Completa todos los campos con valores válidos.");
      return;
    }

    setResultado(true);
  };

  const limpiar = () => {
    setFormulario({
      nombre: "",
      peso: "",
      precioKg: "",
      tiempo: "",
      consumo: "150",
      precioKwh: "",
      manoObra: "",
      otrosGastos: "",
      ganancia: "30",
    });
    setResultado(false);
  };

  return (
    <div className="calculadora-costos">
      <div className="calculadora-costos-header">
        <div className="calculadora-costos-icon">
          <Calculator size={25} />
        </div>
        <div>
          <h2>Calculadora de costos</h2>
          <p>
            Calcula el costo de producción y el precio de venta de tus
            impresiones 3D.
          </p>
        </div>
      </div>

      <form onSubmit={calcular}>
        <div className="costos-section">
          <h3>
            <Package size={19} />
            Información de la impresión
          </h3>

          <div className="costos-grid">
            <div className="costos-field costos-full">
              <label>Nombre de la impresión</label>
              <input
                type="text"
                name="nombre"
                placeholder="Ej. Llaveros personalizados"
                value={formulario.nombre}
                onChange={actualizar}
              />
            </div>

            <div className="costos-field">
              <label>Peso del material (gramos)</label>
              <input
                type="number"
                name="peso"
                min="0.01"
                step="0.01"
                placeholder="Ej. 100"
                value={formulario.peso}
                onChange={actualizar}
              />
            </div>
            <div className="costos-field">
              <label>Precio del material por kg (COP)</label>
              <input
                type="number"
                name="precioKg"
                min="0.01"
                step="any"
                placeholder="Ej. 80000"
                value={formulario.precioKg}
                onChange={actualizar}
              />
            </div>
          </div>
        </div>

        <div className="costos-section">
          <h3>
            <DollarSign size={19} />
            Costos de producción
          </h3>

          <div className="costos-grid">
            <div className="costos-field">
              <label>Tiempo de impresión (horas)</label>
              <input
                type="number"
                name="tiempo"
                min="0.01"
                step="0.01"
                placeholder="Ej. 4"
                value={formulario.tiempo}
                onChange={actualizar}
              />
            </div>

            <div className="costos-field">
              <label>Consumo de impresora (vatios)</label>
              <input
                type="number"
                name="consumo"
                min="1"
                value={formulario.consumo}
                onChange={actualizar}
              />
            </div>

            <div className="costos-field">
              <label>Precio del kWh (COP)</label>
              <input
                type="number"
                name="precioKwh"
                min="0"
                placeholder="Ej. 900"
                value={formulario.precioKwh}
                onChange={actualizar}
              />
            </div>

            <div className="costos-field">
              <label>Mano de obra (COP)</label>
              <input
                type="number"
                name="manoObra"
                min="0"
                placeholder="Ej. 5000"
                value={formulario.manoObra}
                onChange={actualizar}
              />
            </div>

            <div className="costos-field costos-full">
              <label>Otros gastos (COP)</label>
              <input
                type="number"
                name="otrosGastos"
                min="0"
                placeholder="Ej. 2000"
                value={formulario.otrosGastos}
                onChange={actualizar}
              />
            </div>
          </div>
        </div>

        <div className="costos-section">
          <h3>
            <TrendingUp size={19} />
            Margen de ganancia
          </h3>

          <div className="costos-field">
            <label>Porcentaje de ganancia (%)</label>
            <input
              type="number"
              name="ganancia"
              min="0"
              step="0.1"
              value={formulario.ganancia}
              onChange={actualizar}
            />
          </div>
        </div>

        <div className="costos-actions">
          <button type="submit" className="costos-btn-calcular">
            <Calculator size={18} />
            Calcular precio
          </button>

          <button
            type="button"
            className="costos-btn-limpiar"
            onClick={limpiar}
          >
            <RotateCcw size={17} />
            Limpiar
          </button>
        </div>
      </form>

      {resultado && (
        <div className="costos-resultados">
          <h3>Resumen de costos: {formulario.nombre}</h3>

          <div className="costos-resultados-grid">
            <div className="costos-result-card">
              <span>Costo del material</span>
              <strong>{moneda(costoMaterial)}</strong>
            </div>

            <div className="costos-result-card">
              <span>Costo de energía</span>
              <strong>{moneda(costoEnergia)}</strong>
            </div>

            <div className="costos-result-card">
              <span>Mano de obra y otros gastos</span>
              <strong>{moneda(valores.manoObra + valores.otrosGastos)}</strong>
            </div>

            <div className="costos-result-card">
              <span>Costo total de producción</span>
              <strong>{moneda(costoProduccion)}</strong>
            </div>

            <div className="costos-result-card">
              <span>Ganancia estimada</span>
              <strong className="ganancia-valor">{moneda(ganancia)}</strong>
            </div>
          </div>

          <div className="precio-venta-final">
            <span>PRECIO DE VENTA RECOMENDADO</span>
            <strong>{moneda(precioVenta)}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

export default CalculadoraCostos;
