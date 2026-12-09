
import React, { useState } from "react";
import { Calculator, Package } from "lucide-react";

import CalcularCostos from "./CalcularCostos";
import CalculadoraCostos from "./CalculadoraCostos";

import "./Calculos.css";

function Calculos() {
  const [pestana, setPestana] = useState("material");

  return (
    <div className="calculos-container">

      <div className="calculos-header">
        <h1>Cálculos</h1>
        <p>
          Herramientas para calcular materiales y costos
          de las impresiones 3D.
        </p>
      </div>

      {/* SELECTOR DE CALCULADORAS */}
      <div className="calculos-tabs">

        <button
          type="button"
          className={`calculos-tab ${pestana === "material" ? "active" : ""}`}
          onClick={() => setPestana("material")}
        >
          <div className="calculos-tab-icon">
            <Package size={22} />
          </div>

          <div className="calculos-tab-info">
            <strong>Cálculo de material</strong>
            <span>Consumo de gramos y stock disponible</span>
          </div>

          <div className="calculos-tab-indicator"></div>
        </button>

        <button
          type="button"
          className={`calculos-tab ${pestana === "costos" ? "active" : ""}`}
          onClick={() => setPestana("costos")}
        >
          <div className="calculos-tab-icon">
            <Calculator size={22} />
          </div>

          <div className="calculos-tab-info">
            <strong>Calculadora de costos</strong>
            <span>Costos de producción y precio de venta</span>
          </div>

          <div className="calculos-tab-indicator"></div>
        </button>

      </div>

      {/* CONTENIDO */}
      <div className="calculos-content">
        {pestana === "material" && <CalcularCostos />}

        {pestana === "costos" && <CalculadoraCostos />}
      </div>

    </div>
  );
}

export default Calculos;
