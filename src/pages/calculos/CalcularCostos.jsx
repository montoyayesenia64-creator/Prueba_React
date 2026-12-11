/* GUIA DE UBICACION
 * Módulo: Operario; cálculo de material.
 * Este archivo: Consumo por cantidad, costo según precio por kilogramo y stock restante estimado.
 * Se abre desde: Se monta desde src/pages/calculos/Calculos.jsx.
 * Cambiar aquí: pesoTotal; costoTotal; stockRestante; calcular; limpiar; formatoMoneda.
 * Revisar también: src/pages/calculos/CalcularCostos.css; src/pages/calculos/Calculos.jsx; src/pages/materiales/Materiales.jsx.
 * Datos e impacto: Datos ingresados manualmente y estado temporal; no lee ni modifica existencias del inventario.
 * Índice: src/UBICACION_DEL_CODIGO.md.
 * Alcance de esta guía: orientación; preservar la lógica y el aislamiento del módulo.
 * FIN GUIA DE UBICACION */
import { useState } from "react";
import { Package, Calculator, RotateCcw } from "lucide-react";
import "./CalcularCostos.css";

function CalcularCostos() {
  const [material, setMaterial] = useState("PLA");
  const [peso, setPeso] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [precioKg, setPrecioKg] = useState("");
  const [stock, setStock] = useState("");
  const [resultado, setResultado] = useState(false);

  const pesoTotal = Number(peso) * Number(cantidad);
  const costoTotal = (pesoTotal * Number(precioKg)) / 1000;
  const stockRestante = Number(stock) - pesoTotal;

  const calcular = (e) => {
    e.preventDefault();

    if (
      peso === "" ||
      cantidad === "" ||
      precioKg === "" ||
      stock === "" ||
      Number(peso) <= 0 ||
      Number(cantidad) <= 0 ||
      Number(precioKg) <= 0 ||
      Number(stock) < 0
    ) {
      alert("Por favor, ingresa valores válidos en todos los campos.");
      return;
    }

    setResultado(true);
  };

  const limpiar = () => {
    setMaterial("PLA");
    setPeso("");
    setCantidad("");
    setPrecioKg("");
    setStock("");
    setResultado(false);
  };

  const formatoMoneda = (valor) =>
    valor.toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });

  return (
    <div className="calculo-material">
      <div className="calculo-material-header">
        <div className="calculo-material-icon">
          <Package size={25} />
        </div>
        <div>
          <h2>Cálculo de material</h2>
          <p>Calcula el consumo y costo de material para tus impresiones 3D.</p>
        </div>
      </div>

      <form onSubmit={calcular}>
        <div className="material-form-grid">
          <div className="material-field">
            <label>Tipo de material</label>
            <select
              value={material}
              onChange={(e) => {
                setMaterial(e.target.value);
                setResultado(false);
              }}
            >
              <option value="PLA">PLA</option>
              <option value="PETG">PETG</option>
              <option value="ABS">ABS</option>
              <option value="TPU">TPU</option>
            </select>
          </div>

          <div className="material-field">
            <label>Peso por pieza (gramos)</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Ej. 50"
              value={peso}
              onChange={(e) => {
                setPeso(e.target.value);
                setResultado(false);
              }}
            />
          </div>

          <div className="material-field">
            <label>Cantidad de piezas</label>
            <input
              type="number"
              min="1"
              step="1"
              placeholder="Ej. 5"
              value={cantidad}
              onChange={(e) => {
                setCantidad(e.target.value);
                setResultado(false);
              }}
            />
          </div>

          <div className="material-field">
            <label>Precio del material por kilogramo (COP)</label>
            <input
              type="number"
              min="1"
              placeholder="Ej. 80000"
              value={precioKg}
              onChange={(e) => {
                setPrecioKg(e.target.value);
                setResultado(false);
              }}
            />
          </div>

          <div className="material-field material-field-full">
            <label>Stock disponible (gramos)</label>
            <input
              type="number"
              min="0"
              placeholder="Ej. 1000"
              value={stock}
              onChange={(e) => {
                setStock(e.target.value);
                setResultado(false);
              }}
            />
          </div>
        </div>

        <div className="material-actions">
          <button type="submit" className="material-btn-calculate">
            <Calculator size={18} />
            Calcular material
          </button>

          <button
            type="button"
            className="material-btn-reset"
            onClick={limpiar}
          >
            <RotateCcw size={17} />
            Limpiar
          </button>
        </div>
      </form>

      {resultado && (
        <div className="material-results">
          <h3>Resultado del cálculo</h3>

          <div className="material-results-grid">
            <div className="material-result-card">
              <span>Material seleccionado</span>
              <strong>{material}</strong>
            </div>

            <div className="material-result-card">
              <span>Consumo total</span>
              <strong>{pesoTotal.toFixed(2)} g</strong>
            </div>

            <div className="material-result-card">
              <span>Costo del material</span>
              <strong>{formatoMoneda(costoTotal)}</strong>
            </div>

            <div className="material-result-card">
              <span>Stock restante estimado</span>
              <strong className={stockRestante < 0 ? "stock-insuficiente" : ""}>
                {stockRestante.toFixed(2)} g
              </strong>
            </div>
          </div>

          <div
            className={`material-stock-message ${
              stockRestante < 0 ? "stock-error" : "stock-success"
            }`}
          >
            {stockRestante < 0
              ? `Stock insuficiente. Faltan ${Math.abs(stockRestante).toFixed(2)} gramos de material.`
              : "Tienes material suficiente para realizar la impresión."}
          </div>
        </div>
      )}
    </div>
  );
}

export default CalcularCostos;
