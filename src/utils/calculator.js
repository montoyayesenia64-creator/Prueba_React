/* GUIA DE UBICACION
 * Módulo: Administrador: geometría STL y cotización.
 * Este archivo: Contiene funciones numéricas independientes de React para volumen y precio estimado.
 * Cambiar aquí: Formato y volumen del modelo: parseSTL. Tarifas, horas, costos y recargo: calculateQuote.
 * También: adminLabor.js estima minutos activos del lote; Calculator.jsx recoge cantidad y tarifa COP/h.
 * Revisar también: src/pages/Calculator.jsx; src/components/NewJobForm.jsx; tests/business.test.js.
 * Alcance: No cambia las fórmulas independientes del cliente o del operario.
 * Índice del proyecto: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION
 */
import {
  convertUSDToCOP,
  materialListPricePerKg,
  roundCOP,
} from "./adminPricing.js";
import { DEFAULT_LABOR_RATE_COP, estimateLabor } from "./adminLabor.js";

/**
 * @file Funciones de geometría y costos sin dependencias de React ni del DOM.
 * Sus resultados alimentan Calculator.jsx y se verifican con business.test.js.
 */
/**
 * Lee una malla STL ASCII o binaria y suma volúmenes de tetraedros con signo.
 * Se asumen coordenadas en milímetros y una malla cerrada con caras orientadas
 * consistentemente. Las comprobaciones básicas no certifican su integridad.
 * @param {ArrayBuffer} buffer Contenido completo del archivo seleccionado.
 * @returns {{volumeCm3: number, triangles: number}} Volumen en cm³ y caras leídas.
 * @throws {Error} Si el formato, las coordenadas o el volumen no son válidos.
 */
export function parseSTL(buffer) {
  if (buffer.byteLength < 15)
    throw new Error("El archivo STL está vacío o incompleto.");
  const view = new DataView(buffer);
  // STL binario: cabecera de 80 bytes, contador uint32 y 50 bytes por triángulo.
  const triangles = buffer.byteLength >= 84 ? view.getUint32(80, true) : 0;
  let volume = 0;
  let count = 0;
  // El producto triple a·(b×c)/6 aporta el volumen firmado de cada cara.
  const addTriangle = (a, b, c) => {
    if (![...a, ...b, ...c].every(Number.isFinite))
      throw new Error("El STL contiene coordenadas inválidas.");
    volume +=
      (a[0] * (b[1] * c[2] - b[2] * c[1]) +
        a[1] * (b[2] * c[0] - b[0] * c[2]) +
        a[2] * (b[0] * c[1] - b[1] * c[0])) /
      6;
    count++;
  };
  if (triangles > 0 && 84 + triangles * 50 === buffer.byteLength) {
    for (let i = 0; i < triangles; i++) {
      // Omite los 12 bytes de la normal; cada vértice ocupa tres float32.
      const offset = 84 + i * 50 + 12;
      const vertex = (n) =>
        [0, 4, 8].map((axis) => view.getFloat32(offset + n * 12 + axis, true));
      addTriangle(vertex(0), vertex(1), vertex(2));
    }
  } else {
    const source = new TextDecoder().decode(buffer);
    if (!/^\s*solid\b/i.test(source) || !/endsolid/i.test(source))
      throw new Error("El archivo no contiene un STL ASCII o binario válido.");
    // En ASCII se agrupan de tres en tres los vértices declarados en el texto.
    const vertices = [
      ...source.matchAll(
        /vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g,
      ),
    ].map((match) => match.slice(1).map(Number));
    if (!vertices.length || vertices.length % 3 !== 0)
      throw new Error("La malla STL está incompleta.");
    for (let i = 0; i < vertices.length; i += 3)
      addTriangle(vertices[i], vertices[i + 1], vertices[i + 2]);
  }
  // 1 cm³ = 1000 mm³; el valor absoluto elimina el signo de orientación global.
  const volumeCm3 = Math.abs(volume) / 1000;
  if (!count || !Number.isFinite(volumeCm3) || volumeCm3 <= 0)
    throw new Error(
      "La malla no tiene volumen calculable. Usa una malla cerrada en milímetros.",
    );
  return { volumeCm3, triangles: count };
}
/**
 * Estima el lote en COP: tarifas de máquina/energía convertidas y trabajo manual local.
 * Una capa mayor reduce las horas estimadas. El porcentaje es recargo sobre
 * costo, no margen sobre ventas; no incluye impuestos, soportes ni transporte.
 * La interfaz debe validar rangos y finitud antes de generar pedidos o PDF.
 * @param {object} options Parámetros técnicos y económicos.
 * @param {number} [options.grams=124.5] Peso estimado POR PIEZA en gramos.
 * @param {number} [options.price] Precio por kilogramo en COP; por defecto, referencia COP de Onyx.
 * @param {number} [options.layer=0.1] Altura de capa positiva en milímetros.
 * @param {number} [options.quantity=1] Cantidad entera de piezas del lote (1 a 1000).
 * @param {string} [options.materialType="Onyx"] Tipo de material para estimar acabado.
 * @param {number} [options.laborRate=12000] Tarifa de trabajo manual en COP/h.
 * @param {number} [options.margin=25] Recargo porcentual aplicado al subtotal.
 * @returns {{grams: number, printHours: number, material: number, machine: number,
 * electricity: number, labor: number, laborHours: number, laborRate: number,
 * quantity: number, gramsPerUnit: number, printHoursPerUnit: number,
 * subtotal: number, markup: number, total: number, unitTotal: number}} Importes en COP;
 * grams, printHours y total representan el lote completo.
 */
export function calculateQuote({
  grams = 124.5,
  price = materialListPricePerKg("Onyx Fibra de Carbono"),
  layer = 0.1,
  quantity = 1,
  materialType = "Onyx",
  laborRate = DEFAULT_LABOR_RATE_COP,
  margin = 25,
}) {
  // Referencia: 124.5 g, capa 0.1 mm y duración de 14 h 22 min.
  const printHoursPerUnit = (grams / 124.5) * (14 + 22 / 60) * (0.1 / layer);
  const laborDetails = estimateLabor({
    gramsPerUnit: grams,
    quantity,
    layer,
    materialType,
    printHoursPerUnit,
    laborRate,
  });
  const totalGrams = grams * quantity;
  const printHours = printHoursPerUnit * quantity;
  // Material, máquina y electricidad son totales del lote; la preparación manual se cobra una vez.
  const material = roundCOP((totalGrams / 1000) * price);
  const machine = convertUSDToCOP(printHours * (18.5 / (14 + 22 / 60)));
  const electricity = convertUSDToCOP(printHours * (3.12 / (14 + 22 / 60)));
  const labor = laborDetails.cost;
  const subtotal = roundCOP(material + machine + electricity + labor);
  const markup = roundCOP((subtotal * margin) / 100);
  return {
    quantity,
    grams: totalGrams,
    gramsPerUnit: grams,
    printHours,
    printHoursPerUnit,
    material,
    machine,
    electricity,
    labor,
    laborHours: laborDetails.hours,
    laborRate: laborDetails.rate,
    laborDetails,
    subtotal,
    markup,
    total: roundCOP(subtotal + markup),
    unitTotal: roundCOP((subtotal + markup) / quantity),
  };
}
