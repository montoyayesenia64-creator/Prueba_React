/* GUIA DE UBICACION
 * Módulo: administrador; estimación de mano de obra por lote en COP.
 * Este archivo: separa preparación, acabado por pieza y supervisión activa.
 * Cambiar aquí: DEFAULT_LABOR_RATE_COP y los coeficientes ilustrativos de estimateLabor.
 * Revisar también: src/utils/calculator.js; src/pages/Calculator.jsx; tests/admin-labor.test.js.
 * Alcance: minutos estimados para cotizar; no son tiempos medidos ni tarifas de mercado.
 * Índice del proyecto: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION
 */
import { roundCOP } from "./adminPricing.js";

export const DEFAULT_LABOR_RATE_COP = 12000;
const materialFactors = {
  PLA: 1,
  PETG: 1.1,
  ABS: 1.2,
  TPU: 1.3,
  Resina: 1.5,
  Onyx: 1.25,
  Nylon: 1.2,
};

/**
 * Estima trabajo manual; la máquina puede funcionar sin atención continua.
 * Una preparación de 8 minutos se comparte entre todas las piezas del lote.
 * El peso aproxima el tamaño; material y precisión ajustan el acabado por pieza.
 * La supervisión representa el 2 % del tiempo total de máquina.
 */
export function estimateLabor({
  gramsPerUnit,
  quantity = 1,
  layer = 0.1,
  materialType = "PLA",
  printHoursPerUnit,
  laborRate = DEFAULT_LABOR_RATE_COP,
}) {
  if (!Number.isFinite(gramsPerUnit) || gramsPerUnit <= 0)
    throw new Error("El peso por pieza debe ser positivo y finito.");
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000)
    throw new Error("La cantidad debe ser un entero entre 1 y 1000.");
  if (!Number.isFinite(layer) || layer <= 0)
    throw new Error("La altura de capa debe ser positiva y finita.");
  if (!Number.isFinite(printHoursPerUnit) || printHoursPerUnit < 0)
    throw new Error("El tiempo de impresión debe ser finito y no negativo.");
  if (!Number.isFinite(laborRate) || laborRate < 0)
    throw new Error("La tarifa de mano de obra debe ser finita y no negativa.");

  const materialFactor = Object.hasOwn(materialFactors, materialType)
    ? materialFactors[materialType]
    : 1;
  const layerFactor = Math.min(1.5, Math.max(1, Math.sqrt(0.2 / layer)));
  const setupMinutes = 8;
  const finishingMinutes =
    quantity * (3 + Math.sqrt(gramsPerUnit) * 0.5) * materialFactor * layerFactor;
  const supervisionMinutes = printHoursPerUnit * quantity * 60 * 0.02;
  const totalMinutes = setupMinutes + finishingMinutes + supervisionMinutes;
  const hours = totalMinutes / 60;
  return {
    setupMinutes,
    finishingMinutes,
    supervisionMinutes,
    totalMinutes,
    hours,
    rate: laborRate,
    cost: roundCOP(hours * laborRate),
    materialFactor,
    layerFactor,
  };
}
